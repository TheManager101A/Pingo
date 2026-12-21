import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Public product cards for a list of ids (used by "recently viewed"). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter((x) => UUID.test(x)).slice(0, 12);
  if (!ids.length) return NextResponse.json([]);
  const found = await getProductsByIds(ids);
  const order = new Map(ids.map((id, i) => [id, i]));
  return NextResponse.json(found.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)));
}
