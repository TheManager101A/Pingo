"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getStaff, type Role } from "@/lib/auth";
import { localToISO } from "@/lib/tz";
import { imageError, storeImage } from "@/lib/upload";
import { parseVariantRows } from "@/lib/variant-rows";
import { createServerSupabase } from "@/lib/supabase/server";

export type FS = { error?: string; ok?: string };
const MANAGERS: Role[] = ["owner", "accountant"];

async function guard(roles: Role[]) {
  const s = await getStaff();
  if (!s || s.mustChangePassword || !roles.includes(s.role)) throw new Error("forbidden");
  return s;
}
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => Number(str(fd, k));
/** Free-text number box: empty means 0; accepts Arabic-Indic digits and a decimal comma. NaN when invalid. */
const amount = (fd: FormData, k: string) => {
  const t = str(fd, k).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(",", ".");
  return t === "" ? 0 : Number(t);
};
function fail(e: { message?: string } | null | undefined, map: Record<string, string> = {}): FS {
  const m = e?.message ?? "";
  const hit = Object.keys(map).find((k) => m.includes(k));
  return { error: hit ? map[hit] : "ما قدرت أنفّذ العملية، جرّب مرة ثانية" };
}

/* ---------- variant search for managers (purchases) ---------- */
export type VariantHit = { variantId: string; name: string; size: string | null; color: string | null; stock: number; cost: number };
export async function findVariants(q: string): Promise<VariantHit[]> {
  await guard(MANAGERS);
  const term = q.trim().replace(/[%_]/g, "").slice(0, 60);
  if (!term) return [];
  const db = await createServerSupabase();
  const cols = "id, size, color, stock, cost_avg, products!inner(name_ar)";
  const a = await db.from("product_variants").select(cols).eq("barcode", term).limit(5);
  const b = a.data?.length ? a : await db.from("product_variants").select(cols).ilike("products.name_ar", `%${term}%`).limit(30);
  return ((b.data ?? []) as unknown as { id: string; size: string | null; color: string | null; stock: number; cost_avg: number; products: { name_ar: string } }[]).map((v) => ({
    variantId: v.id, name: v.products.name_ar, size: v.size, color: v.color, stock: v.stock, cost: Number(v.cost_avg),
  }));
}

/* ---------- suppliers & purchases ---------- */
export async function addSupplier(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  if (!str(fd, "name")) return { error: "اكتب اسم المورد" };
  const db = await createServerSupabase();
  const { error } = await db.from("suppliers").insert({ name: str(fd, "name"), phone: str(fd, "phone") || null, notes: str(fd, "notes") || null });
  if (error) return fail(error);
  revalidatePath("/admin/suppliers");
  return { ok: "تمت إضافة المورد" };
}

export type NewGoodsLine = { variantId: string; name: string; size: string | null; color: string | null; stock: number; cost: number; qty: number };
/** Brand-new goods on a purchase invoice: creates the product (draft) with its sizes at stock 0; the stock is added when the invoice is received. */
export async function createGoodsForPurchase(fd: FormData): Promise<FS & { lines?: NewGoodsLine[] }> {
  await guard(["owner"]);
  const name = str(fd, "name");
  const price = num(fd, "price"), cost = num(fd, "cost") || 0;
  if (!name) return { error: "اكتب اسم البضاعة" };
  if (!(price > 0)) return { error: "اكتب سعر البيع" };
  if (!(cost >= 0)) return { error: "التكلفة غير صحيحة" };
  const parsed = parseVariantRows(fd);
  if (parsed.error) return { error: parsed.error };
  if (parsed.rows.some((r) => r.qty < 1)) return { error: "اكتب كمية أكبر من صفر لكل مقاس، أو احذف السطر" };
  const db = await createServerSupabase();
  const { data: product, error } = await db.from("products")
    .insert({ name_ar: name, slug: `p-${randomUUID().slice(0, 8)}`, category_id: str(fd, "category_id") || null, status: "draft", is_new: true })
    .select("id").single();
  if (error || !product) return fail(error);
  const { data: made, error: vErr } = await db.from("product_variants").insert(
    parsed.rows.map((r) => ({ product_id: product.id, size: r.size, color: r.color, barcode: r.barcode, price, cost_avg: cost, stock: 0 })),
  ).select("id, size, color");
  if (vErr || !made) {
    await db.from("products").delete().eq("id", product.id);
    return fail(vErr, { product_variants_barcode_key: "أحد الباركودات مستخدم لصنف ثاني" });
  }
  const img = fd.get("image");
  if (img instanceof File && img.size > 0 && !imageError(img)) {
    const up = await storeImage(db, img, product.id);
    if (up.url) await db.from("product_images").insert({ product_id: product.id, url: up.url, sort: 0 });
  }
  const qtyBy = new Map(parsed.rows.map((r) => [`${r.size}|${r.color ?? ""}`, r.qty]));
  revalidatePath("/admin/products");
  return {
    ok: "انضافت البضاعة للفاتورة. المنتج محفوظ كمسودة، انشره من المنتجات بعد ما تضيف الصور.",
    lines: made.map((v) => ({ variantId: v.id, name, size: v.size, color: v.color, stock: 0, cost, qty: qtyBy.get(`${v.size}|${v.color ?? ""}`) ?? 1 })),
  };
}

export async function receivePurchase(supplier: string | null, note: string, items: { variantId: string; qty: number; cost: number }[]): Promise<FS & { number?: number }> {
  await guard(MANAGERS);
  if (!items.length) return { error: "أضف صنف واحد على الأقل" };
  const db = await createServerSupabase();
  const { data, error } = await db.rpc("receive_purchase", {
    p_supplier: supplier || null, p_note: note,
    p_items: items.map((i) => ({ variant_id: i.variantId, qty: i.qty, unit_cost: i.cost })),
  });
  if (error) return fail(error, { invalid_item: "الكمية أو التكلفة غير صحيحة" });
  revalidatePath("/admin/purchases");
  revalidatePath("/admin/products");
  return { ok: "تم استلام البضاعة وتحديث المخزون وتكلفة الصنف", number: Number(data) };
}

/* ---------- stock count ---------- */
export async function startCount(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  const { data, error } = await db.rpc("start_stock_count", { p_note: str(fd, "note"), p_category: str(fd, "category") || null });
  if (error) return fail(error, { count_already_open: "في جرد مفتوح، أغلقه أولاً" });
  revalidatePath("/admin/stock-count");
  return { ok: String(data) };
}
export async function saveCountLine(fd: FormData) {
  await guard(MANAGERS);
  const v = str(fd, "counted");
  const db = await createServerSupabase();
  await db.rpc("save_count_line", { p_count: str(fd, "count"), p_variant: str(fd, "variant"), p_counted: v === "" ? null : Math.floor(Number(v)) });
  revalidatePath(`/admin/stock-count/${str(fd, "count")}`);
}
export async function closeCount(fd: FormData) {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  await db.rpc("close_stock_count", { p_count: str(fd, "count") });
  revalidatePath("/admin/stock-count");
  revalidatePath(`/admin/stock-count/${str(fd, "count")}`);
  revalidatePath("/admin/products");
}

/* ---------- cash register ---------- */
export async function openRegister(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner", "cashier"]);
  const db = await createServerSupabase();
  const { error } = await db.rpc("open_cash_session", { p_opening: num(fd, "opening") || 0 });
  if (error) return fail(error, { one_open_session: "الصندوق مفتوح أصلاً" });
  revalidatePath("/admin/pos");
  return { ok: "تم فتح الصندوق" };
}
export async function closeRegister(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner", "cashier"]);
  if (str(fd, "counted") === "") return { error: "اكتب المبلغ الفعلي اللي بالصندوق" };
  const db = await createServerSupabase();
  const { data, error } = await db.rpc("close_cash_session", { p_counted: num(fd, "counted"), p_note: str(fd, "note") });
  if (error) return fail(error, { no_open_session: "ما في صندوق مفتوح" });
  const r = data?.[0];
  revalidatePath("/admin/pos");
  revalidatePath("/admin/cash");
  return { ok: `المتوقع ₪ ${r.expected} · الفعلي ₪ ${r.counted} · الفرق ₪ ${r.diff}` };
}
export async function cashStatus() {
  await guard(["owner", "cashier"]);
  const db = await createServerSupabase();
  const { data } = await db.rpc("my_cash_status");
  const r = data?.[0];
  return r ? { opening: Number(r.opening_cash), sales: Number(r.cash_sales), since: String(r.opened_at) } : null;
}

/* ---------- employees, shifts, attendance ---------- */
export async function addEmployee(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  if (!str(fd, "name")) return { error: "اكتب اسم الموظف" };
  const db = await createServerSupabase();
  const { error } = await db.from("employees").insert({
    full_name: str(fd, "name"), phone: str(fd, "phone") || null, job_title: str(fd, "title") || null,
    hourly_rate: num(fd, "hourly") || 0, monthly_salary: num(fd, "salary") || 0,
  });
  if (error) return fail(error);
  revalidatePath("/admin/employees");
  return { ok: "تمت إضافة الموظف" };
}
export async function toggleEmployee(fd: FormData) {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  await db.from("employees").update({ active: str(fd, "active") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/admin/employees");
}
export async function checkIn(fd: FormData) {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  const id = str(fd, "id");
  const { data } = await db.from("attendance").select("id").eq("employee_id", id).is("check_out", null).limit(1);
  if (!data?.length) await db.from("attendance").insert({ employee_id: id });
  revalidatePath("/admin/attendance");
}
export async function checkOut(fd: FormData) {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  await db.from("attendance").update({ check_out: new Date().toISOString() }).eq("employee_id", str(fd, "id")).is("check_out", null);
  revalidatePath("/admin/attendance");
}
export async function updateEmployee(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  if (!str(fd, "name")) return { error: "اكتب اسم الموظف" };
  const hourly = num(fd, "hourly"), salary = num(fd, "salary");
  if (!(hourly >= 0) || !(salary >= 0)) return { error: "الأجر والراتب لازم يكونوا أرقام صحيحة" };
  const db = await createServerSupabase();
  const { error } = await db.from("employees").update({
    full_name: str(fd, "name"), phone: str(fd, "phone") || null, job_title: str(fd, "title") || null,
    hourly_rate: hourly, monthly_salary: salary, active: str(fd, "active") === "true",
  }).eq("id", str(fd, "id"));
  if (error) return fail(error);
  revalidatePath("/admin/employees", "layout");
  return { ok: "تم حفظ بيانات الموظف" };
}
function parseTimes(fd: FormData): { in?: string; out?: string | null; error?: string } {
  const i = localToISO(str(fd, "check_in"));
  if (!i) return { error: "اكتب وقت الحضور" };
  const outRaw = str(fd, "check_out");
  const o = outRaw ? localToISO(outRaw) : null;
  if (outRaw && !o) return { error: "وقت الخروج غير صحيح" };
  if (o && +new Date(o) <= +new Date(i)) return { error: "وقت الخروج لازم يكون بعد الحضور" };
  if (o && +new Date(o) - +new Date(i) > 24 * 36e5) return { error: "الدوام الواحد ما بزيد عن 24 ساعة" };
  return { in: i, out: o };
}
export async function addAttendance(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  const t = parseTimes(fd);
  if (t.error) return { error: t.error };
  const db = await createServerSupabase();
  const { error } = await db.from("attendance").insert({ employee_id: str(fd, "employee"), check_in: t.in, check_out: t.out, note: str(fd, "note") || null });
  if (error) return fail(error);
  revalidatePath("/admin/employees", "layout");
  return { ok: "تمت إضافة الدوام" };
}
export async function updateAttendance(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  const t = parseTimes(fd);
  if (t.error) return { error: t.error };
  const db = await createServerSupabase();
  const { error } = await db.from("attendance").update({ check_in: t.in, check_out: t.out, note: str(fd, "note") || null }).eq("id", str(fd, "id"));
  if (error) return fail(error);
  revalidatePath("/admin/employees", "layout");
  return { ok: "تم تعديل الدوام" };
}
export async function deleteAttendance(fd: FormData) {
  await guard(MANAGERS);
  const db = await createServerSupabase();
  await db.from("attendance").delete().eq("id", str(fd, "id"));
  revalidatePath("/admin/employees", "layout");
}
export async function updateSupplier(_p: FS, fd: FormData): Promise<FS> {
  await guard(MANAGERS);
  if (!str(fd, "name")) return { error: "اكتب اسم المورد" };
  const db = await createServerSupabase();
  const { error } = await db.from("suppliers").update({
    name: str(fd, "name"), phone: str(fd, "phone") || null, notes: str(fd, "notes") || null, active: str(fd, "active") === "true",
  }).eq("id", str(fd, "id"));
  if (error) return fail(error);
  revalidatePath("/admin/suppliers", "layout");
  return { ok: "تم حفظ بيانات المورد" };
}

/* ---------- settings, categories, banners (owner) ---------- */
export async function saveSettings(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const link = (k: string) => {
    const v = str(fd, k);
    return v === "" || /^https:\/\//i.test(v) ? v : null;
  };
  const fb = link("facebook"), ig = link("instagram"), tt = link("tiktok");
  if (fb === null || ig === null || tt === null) return { error: "روابط التواصل لازم تبدأ بـ https://" };
  const wa = str(fd, "whatsapp");
  if (wa && !/^https:\/\//i.test(wa) && !/^[0-9+ ()-]{7,20}$/.test(wa)) return { error: "واتساب: اكتب رابط https:// أو رقم مع رمز الدولة" };
  const rows = [
    { key: "facebook", value: fb }, { key: "instagram", value: ig }, { key: "tiktok", value: tt },
    { key: "whatsapp", value: wa },
    { key: "store_phone", value: str(fd, "store_phone") },
    { key: "privacy_policy", value: String(fd.get("privacy_policy") ?? "") },
    { key: "refund_policy", value: String(fd.get("refund_policy") ?? "") },
  ];
  const { error } = await db.from("settings").upsert(rows);
  if (error) return fail(error);
  revalidatePath("/", "layout");
  return { ok: "تم حفظ الإعدادات" };
}

export async function saveDelivery(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const { data: zones } = await db.from("delivery_zones").select("id, key");
  for (const z of zones ?? []) {
    const fee = amount(fd, `fee_${z.key}`);
    if (!Number.isFinite(fee) || fee < 0) return { error: "رسوم التوصيل لازم تكون رقم صحيح" };
    const { error } = await db.from("delivery_zones").update({ fee, active: str(fd, `active_${z.key}`) === "on" }).eq("id", z.id);
    if (error) return fail(error);
  }
  const free = amount(fd, "free_delivery_over");
  if (!Number.isFinite(free) || free < 0) return { error: "حد التوصيل المجاني لازم يكون رقم صحيح" };
  const { error } = await db.from("settings").upsert([{ key: "free_delivery_over", value: free }]);
  if (error) return fail(error);
  revalidatePath("/", "layout");
  return { ok: "تم حفظ رسوم التوصيل" };
}

export async function saveQtyDiscount(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const min = amount(fd, "qty_discount_min"), pct = amount(fd, "qty_discount_percent");
  if (!Number.isFinite(min) || !Number.isFinite(pct) || min < 0 || pct < 0 || pct > 90) return { error: "اكتب أرقام صحيحة (النسبة من 0 إلى 90)" };
  const ends = str(fd, "offer_ends");
  const iso = localToISO(ends);
  if (ends && !iso) return { error: "تاريخ الانتهاء غير صحيح" };
  const { error } = await db.from("settings").upsert([
    { key: "qty_discount_min", value: Math.floor(min) }, { key: "qty_discount_percent", value: pct }, { key: "offer_ends", value: iso ?? "" },
  ]);
  if (error) return fail(error);
  revalidatePath("/", "layout");
  return { ok: "تم حفظ خصم الكمية" };
}

export async function saveOffer(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const id = str(fd, "id");
  const name = str(fd, "name");
  const percent = amount(fd, "percent");
  const scope = str(fd, "scope");
  if (name.length < 2) return { error: "اكتب اسم العرض" };
  if (!Number.isFinite(percent) || percent <= 0 || percent > 90) return { error: "نسبة الخصم لازم تكون من 1 إلى 90" };
  if (!["all", "category", "products"].includes(scope)) return { error: "اختر على شو بينطبق العرض" };
  const category = str(fd, "category_id");
  const productIds = fd.getAll("product_ids").map(String).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  if (scope === "category" && !category) return { error: "اختر القسم" };
  if (scope === "products" && !productIds.length) return { error: "اختر منتج واحد على الأقل" };
  const starts = localToISO(str(fd, "starts_at")), ends = localToISO(str(fd, "ends_at"));
  if (str(fd, "starts_at") && !starts) return { error: "تاريخ البداية غير صحيح" };
  if (str(fd, "ends_at") && !ends) return { error: "تاريخ النهاية غير صحيح" };
  if (starts && ends && ends <= starts) return { error: "تاريخ النهاية لازم يكون بعد البداية" };
  const row = { name, percent, scope, category_id: scope === "category" ? category : null, starts_at: starts, ends_at: ends, active: str(fd, "active") === "on" };
  let offerId = id;
  if (id) {
    const { error } = await db.from("offers").update(row).eq("id", id);
    if (error) return fail(error);
  } else {
    const { data, error } = await db.from("offers").insert(row).select("id").single();
    if (error || !data) return fail(error);
    offerId = data.id;
  }
  await db.from("offer_products").delete().eq("offer_id", offerId);
  if (scope === "products") {
    const { error } = await db.from("offer_products").insert(productIds.map((product_id) => ({ offer_id: offerId, product_id })));
    if (error) return fail(error);
  }
  revalidatePath("/admin/offers");
  revalidatePath("/", "layout");
  return { ok: id ? "تم حفظ العرض" : "تم إنشاء العرض. إذا بدك بانر للعرض، ارفع صورته من «حملات الصفحة الرئيسية»." };
}

export async function deleteOffer(fd: FormData) {
  await guard(["owner"]);
  const db = await createServerSupabase();
  await db.from("offers").delete().eq("id", str(fd, "id"));
  revalidatePath("/admin/offers");
  revalidatePath("/", "layout");
}
export async function saveCategory(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const slug = str(fd, "slug").toLowerCase();
  if (!str(fd, "name") || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "اكتب الاسم والرابط (إنجليزي وشرطات)" };
  const db = await createServerSupabase();
  const { error } = await db.from("categories").insert({ name_ar: str(fd, "name"), slug, sort: Math.floor(num(fd, "sort")) || 0 });
  if (error) return fail(error, { duplicate: "الرابط مستخدم" });
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  return { ok: "تمت إضافة القسم" };
}
export async function toggleCategory(fd: FormData) {
  await guard(["owner"]);
  const db = await createServerSupabase();
  await db.from("categories").update({ active: str(fd, "active") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
}
export async function saveBanner(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const file = fd.get("file");
  const bad = imageError(file);
  if (bad) return { error: bad };
  const db = await createServerSupabase();
  const up = await storeImage(db, file as File, "banners");
  if (!up.url) return { error: up.error };
  const { error } = await db.from("banners").insert({ placement: str(fd, "placement") === "promo" ? "promo" : "hero", title_ar: str(fd, "title") || null, link_url: str(fd, "link") || null, image_url: up.url, sort: Math.floor(num(fd, "sort")) || 0 });
  if (error) return fail(error);
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: "تمت إضافة البانر" };
}
export async function toggleBanner(fd: FormData) {
  await guard(["owner"]);
  const db = await createServerSupabase();
  if (str(fd, "delete") === "1") {
    const { data: b } = await db.from("banners").select("image_url").eq("id", str(fd, "id")).maybeSingle();
    const marker = "/object/public/products/";
    if (b?.image_url?.includes(marker)) await db.storage.from("products").remove([decodeURIComponent(b.image_url.split(marker)[1])]);
    await db.from("banners").delete().eq("id", str(fd, "id"));
  }
  else await db.from("banners").update({ active: str(fd, "active") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

/* ---------- product edit & images ---------- */
export async function updateProduct(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  if (!str(fd, "name")) return { error: "اكتب اسم المنتج" };
  const db = await createServerSupabase();
  const { error } = await db.from("products").update({
    name_ar: str(fd, "name"), description_ar: str(fd, "description") || null, category_id: str(fd, "category") || null,
    is_new: fd.get("is_new") === "on", updated_at: new Date().toISOString(),
  }).eq("id", str(fd, "id"));
  if (error) return fail(error);
  revalidatePath(`/admin/products/${str(fd, "id")}`);
  revalidatePath("/", "layout");
  return { ok: "تم الحفظ" };
}
export async function uploadImage(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const id = str(fd, "id");
  const file = fd.get("file");
  const bad = imageError(file);
  if (bad) return { error: bad };
  const db = await createServerSupabase();
  const up = await storeImage(db, file as File, id);
  if (!up.url) return { error: up.error };
  const { count } = await db.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", id);
  const { error } = await db.from("product_images").insert({ product_id: id, url: up.url, sort: count ?? 0, color: str(fd, "color") || null });
  if (error) return fail(error);
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/", "layout");
  return { ok: "تم رفع الصورة" };
}
export async function deleteImage(fd: FormData) {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const url = str(fd, "url");
  const marker = "/object/public/products/";
  if (url.includes(marker)) await db.storage.from("products").remove([decodeURIComponent(url.split(marker)[1])]);
  await db.from("product_images").delete().eq("id", str(fd, "id"));
  revalidatePath(`/admin/products/${str(fd, "product")}`);
  revalidatePath("/", "layout");
}
export async function addVariants(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const price = num(fd, "price");
  if (!(price > 0)) return { error: "اكتب السعر" };
  const parsed = parseVariantRows(fd);
  if (parsed.error) return { error: parsed.error };
  const db = await createServerSupabase();
  const { error } = await db.from("product_variants").insert(parsed.rows.map((r) => ({
    product_id: str(fd, "id"), size: r.size, color: r.color, barcode: r.barcode, price,
    sale_price: str(fd, "sale") ? num(fd, "sale") : null, stock: r.qty,
  })));
  if (error) return fail(error, { product_variants_barcode_key: "أحد الباركودات مستخدم لصنف ثاني", duplicate: "هذا المقاس/اللون مضاف مسبقاً" });
  revalidatePath(`/admin/products/${str(fd, "id")}`);
  return { ok: "تمت إضافة المقاسات والكميات" };
}

/* ---------- staff accounts (owner) ---------- */
const STAFF_ERR = { email_exists: "الإيميل مستخدم", invalid_email: "الإيميل غير صحيح", weak_password: "كلمة السر 8 أحرف على الأقل" };
export async function createStaff(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const role = str(fd, "role");
  if (!["owner", "accountant", "cashier"].includes(role) || !str(fd, "name")) return { error: "عبّي الاسم والدور" };
  const db = await createServerSupabase();
  const { error } = await db.rpc("create_staff", { p_email: str(fd, "email"), p_name: str(fd, "name"), p_role: role, p_password: str(fd, "password") });
  if (error) return fail(error, STAFF_ERR);
  revalidatePath("/admin/staff");
  return { ok: "تم إنشاء الحساب. بيغيّر كلمة السر عند أول دخول." };
}
export async function resetStaffPassword(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const { error } = await db.rpc("reset_staff_password", { p_staff: str(fd, "id"), p_password: str(fd, "password") });
  if (error) return fail(error, STAFF_ERR);
  revalidatePath("/admin/staff");
  return { ok: "تم تعيين كلمة سر مؤقتة" };
}
export async function changeStaffEmail(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const { error } = await db.rpc("update_staff_email", { p_staff: str(fd, "id"), p_email: str(fd, "email") });
  if (error) return fail(error, STAFF_ERR);
  revalidatePath("/admin/staff");
  return { ok: "تم تغيير الإيميل" };
}
export async function toggleStaff(fd: FormData) {
  const me = await guard(["owner"]);
  if (str(fd, "id") === me.id) return;
  const db = await createServerSupabase();
  await db.from("staff").update({ active: str(fd, "active") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/admin/staff");
}

export async function markStockAlertNotified(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner", "accountant"]);
  const id = str(fd, "id");
  const db = await createServerSupabase();
  const { error } = await db.from("stock_alerts").update({ notified_at: new Date().toISOString() }).eq("id", id);
  if (error) return fail(error);
  revalidatePath("/admin/stock-alerts");
  return { ok: "تم" };
}

/* ---------- hero campaigns (owner) ---------- */
const safeUrl = (v: string) => (v === "" || v.startsWith("/") && !v.startsWith("//") || /^https:\/\//.test(v) ? v : null);

export async function saveHero(_p: FS, fd: FormData): Promise<FS> {
  await guard(["owner"]);
  const id = str(fd, "id");
  const db = await createServerSupabase();
  const row: Record<string, unknown> = {
    title_ar: str(fd, "title_ar") || null, title_en: str(fd, "title_en") || null,
    subtitle_ar: str(fd, "subtitle_ar") || null, subtitle_en: str(fd, "subtitle_en") || null,
    description_ar: str(fd, "description_ar") || null, description_en: str(fd, "description_en") || null,
    cta1_text_ar: str(fd, "cta1_text_ar") || null, cta1_text_en: str(fd, "cta1_text_en") || null,
    cta2_text_ar: str(fd, "cta2_text_ar") || null, cta2_text_en: str(fd, "cta2_text_en") || null,
    active: str(fd, "active") === "on",
    sort: Math.floor(num(fd, "sort")) || 0,
  };
  for (const [k, f] of [["cta1_url", "cta1_url"], ["cta2_url", "cta2_url"]] as const) {
    const u = safeUrl(str(fd, f));
    if (u === null) return { error: "الرابط لازم يبدأ بـ / أو https://" };
    row[k] = u || null;
  }
  if ((row.cta1_text_ar || row.cta1_text_en) && !row.cta1_url) return { error: "اكتب رابط الزر الأول" };
  if ((row.cta2_text_ar || row.cta2_text_en) && !row.cta2_url) return { error: "اكتب رابط الزر الثاني" };
  const starts = localToISO(str(fd, "starts_at")), ends = localToISO(str(fd, "ends_at"));
  if (str(fd, "starts_at") && !starts) return { error: "تاريخ البداية غير صحيح" };
  if (str(fd, "ends_at") && !ends) return { error: "تاريخ النهاية غير صحيح" };
  if (starts && ends && ends <= starts) return { error: "تاريخ النهاية لازم يكون بعد البداية" };
  row.starts_at = starts; row.ends_at = ends;

  for (const [field, col, required] of [["file", "image_url", !id], ["file_mobile", "image_mobile_url", false]] as const) {
    const f = fd.get(field);
    if (f instanceof File && f.size > 0) {
      const bad = imageError(f);
      if (bad) return { error: bad };
      const up = await storeImage(db, f, "hero");
      if (!up.url) return { error: up.error };
      row[col] = up.url;
    } else if (required) return { error: "اختر صورة الحملة الرئيسية" };
  }
  if (id && str(fd, "remove_mobile") === "on") row.image_mobile_url = null;
  const { error } = id ? await db.from("hero_campaigns").update(row).eq("id", id) : await db.from("hero_campaigns").insert(row);
  if (error) return fail(error);
  revalidatePath("/admin/hero");
  revalidatePath("/", "layout");
  return { ok: id ? "تم حفظ الحملة" : "تمت إضافة الحملة" };
}

export async function deleteHero(fd: FormData) {
  await guard(["owner"]);
  const db = await createServerSupabase();
  const { data: h } = await db.from("hero_campaigns").select("image_url, image_mobile_url").eq("id", str(fd, "id")).maybeSingle();
  const marker = "/object/public/products/";
  const paths = [h?.image_url, h?.image_mobile_url].filter((u): u is string => !!u && u.includes(marker)).map((u) => decodeURIComponent(u.split(marker)[1]));
  if (paths.length) await db.storage.from("products").remove(paths);
  await db.from("hero_campaigns").delete().eq("id", str(fd, "id"));
  revalidatePath("/admin/hero");
  revalidatePath("/", "layout");
}
