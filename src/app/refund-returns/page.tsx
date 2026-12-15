import type { Metadata } from "next";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "سياسة التبديل والإرجاع | Pingo" };

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "سياسة التبديل والإرجاع" }]}>سياسة التبديل والإرجاع</PageTitle>
      <section className="mx-auto max-w-3xl px-4 py-10 text-lg leading-8 text-muted md:px-8">
        <p>نص سياسة التبديل والإرجاع قيد الإعداد وبينشر قريباً.</p>
      </section>
    </StoreShell>
  );
}
