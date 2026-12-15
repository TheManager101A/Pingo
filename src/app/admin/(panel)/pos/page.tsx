import { Pos } from "@/components/admin/pos";
import { requireStaff } from "@/lib/auth";

export default async function PosPage() {
  await requireStaff(["owner", "cashier"]);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy print:hidden">نقطة البيع</h1>
      <Pos />
    </div>
  );
}
