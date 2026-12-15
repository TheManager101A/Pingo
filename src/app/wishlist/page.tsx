import type { Metadata } from "next";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "قائمة الأمنيات | Pingo" };

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "قائمة الأمنيات" }]}>قائمة الأمنيات</PageTitle>
      <section className="mx-auto max-w-3xl px-4 py-10 text-lg leading-8 text-muted md:px-8">
        <p>قائمة الأمنيات جاية قريباً.</p>
      </section>
    </StoreShell>
  );
}
