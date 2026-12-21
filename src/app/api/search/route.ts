import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/store";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json([]);
  const products = await searchProducts(q);
  return NextResponse.json(
    products.slice(0, 6).map((p) => ({ slug: p.slug, name: p.name, nameEn: p.nameEn, price: p.price, image: p.image })),
  );
}
