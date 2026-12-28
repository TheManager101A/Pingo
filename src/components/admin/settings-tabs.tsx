import Link from "next/link";

const TABS = [
  { href: "/admin/settings", label: "عام" },
  { href: "/admin/settings/delivery", label: "رسوم التوصيل" },
  { href: "/admin/offers", label: "العروضات والخصومات" },
  { href: "/admin/hero", label: "حملات الصفحة الرئيسية" },
];

export function SettingsTabs({ current }: { current: string }) {
  return (
    <nav aria-label="أقسام الإعدادات" className="flex flex-wrap gap-2">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined} className={`rounded-full px-5 py-2 font-bold ${t.href === current ? "bg-brand text-white" : "bg-mist text-navy hover:bg-sky"}`}>{t.label}</Link>
      ))}
    </nav>
  );
}
