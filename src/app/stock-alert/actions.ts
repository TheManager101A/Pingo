"use server";

import { createServerSupabase } from "@/lib/supabase/server";

export async function requestStockAlert(variantId: string, name: string, phone: string): Promise<{ ok?: true; error?: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(variantId)) return { error: "invalid" };
  const db = await createServerSupabase();
  const { error } = await db.rpc("request_stock_alert", { p_variant: variantId, p_name: name.slice(0, 80), p_phone: phone.trim() });
  if (!error) return { ok: true };
  if (error.message.includes("invalid_phone")) return { error: "phone" };
  if (error.message.includes("already_in_stock")) return { error: "instock" };
  return { error: "failed" };
}
