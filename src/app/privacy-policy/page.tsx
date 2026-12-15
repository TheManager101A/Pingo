import type { Metadata } from "next";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "سياسة الخصوصية | Pingo" };

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "سياسة الخصوصية" }]}>سياسة الخصوصية</PageTitle>
      <section className="mx-auto max-w-3xl px-4 py-10 text-lg leading-8 text-muted md:px-8">
        <p>نص سياسة الخصوصية قيد الإعداد وبينشر قريباً.</p>
      </section>
    </StoreShell>
  );
}
