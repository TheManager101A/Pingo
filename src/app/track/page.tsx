import type { Metadata } from "next";
import { TrackForm } from "@/components/store/account-forms";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "تتبّع الطلب | Pingo" };

export default function TrackPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "تتبّع الطلب" }]}>تتبّع طلبيتك</PageTitle>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8"><TrackForm /></section>
    </StoreShell>
  );
}
