import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions";
import { Logo } from "@/components/store/brand";
import { ROLE_LABEL, requireStaff, type Role } from "@/lib/auth";

const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/admin", label: "لوحة التحكم", roles: ["owner", "accountant"] },
  { href: "/admin/orders", label: "الطلبات", roles: ["owner", "accountant"] },
  { href: "/admin/products", label: "المنتجات والمخزون", roles: ["owner", "accountant"] },
  { href: "/admin/invoices", label: "الفواتير", roles: ["owner", "accountant"] },
  { href: "/admin/pos", label: "نقطة البيع", roles: ["owner", "cashier"] },
  { href: "/admin/cash", label: "الصندوق", roles: ["owner", "cashier"] },
  { href: "/admin/purchases", label: "المشتريات", roles: ["owner", "accountant"] },
  { href: "/admin/suppliers", label: "الموردون", roles: ["owner", "accountant"] },
  { href: "/admin/stock-count", label: "الجرد", roles: ["owner", "accountant"] },
  { href: "/admin/employees", label: "الموظفون والدوام", roles: ["owner", "accountant"] },
  { href: "/admin/shifts", label: "الشيفتات", roles: ["owner", "accountant"] },
  { href: "/admin/reports", label: "التقارير", roles: ["owner", "accountant"] },
  { href: "/admin/categories", label: "الأقسام", roles: ["owner"] },
  { href: "/admin/banners", label: "البانرات", roles: ["owner"] },
  { href: "/admin/settings", label: "الإعدادات", roles: ["owner"] },
  { href: "/admin/staff", label: "حسابات الدخول", roles: ["owner"] },
];

async function Shell({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="flex min-h-screen flex-col bg-mist md:flex-row">
      <aside className="print:hidden flex flex-col gap-6 bg-navy p-5 text-white md:w-64 md:min-h-screen">
        <Logo rounded />
        <nav className="flex flex-row flex-wrap gap-1 md:flex-col" aria-label="قائمة الإدارة">
          {NAV.filter((n) => n.roles.includes(staff.role)).map((n) => (
            <Link key={n.href} href={n.href} className="rounded-xl px-4 py-2.5 font-semibold hover:bg-white/10">{n.label}</Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-white/20 pt-4 text-sm">
          <span className="font-bold">{staff.fullName} · {ROLE_LABEL[staff.role]}</span>
          <span dir="ltr" className="text-start text-white/70">{staff.email}</span>
          <form action={signOut}><button className="rounded-full border border-white/40 px-4 py-1.5 font-bold hover:bg-white/10">خروج</button></form>
          <Link href="/" className="text-white/70 underline">عرض المتجر</Link>
        </div>
      </aside>
      <div className="flex-1 p-4 md:p-8">{children}</div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-mist" />}><Shell>{children}</Shell></Suspense>;
}
