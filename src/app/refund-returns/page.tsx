import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "سياسة الإرجاع والاستبدال | Pingo" };

async function Body() {
  const s = await getStoreSettings();
  const text = s.refund.trim();
  if (!text) return <p>النص قيد الإعداد وبينشر قريباً.</p>;
  return <div className="flex flex-col gap-4 whitespace-pre-line text-ink">{text}</div>;
}

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "سياسة الإرجاع والاستبدال" }]}>سياسة الإرجاع والاستبدال</PageTitle>
      <section className="mx-auto max-w-3xl px-4 py-10 text-lg leading-8 text-muted md:px-8">
        <Suspense fallback={<div className="h-40" />}><Body /></Suspense>
      </section>
    </StoreShell>
  );
}
