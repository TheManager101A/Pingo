import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "إتمام الطلب | Pingo" };

export default function CheckoutPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "إتمام الطلب" }]}>إتمام الطلب</PageTitle>
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <CheckoutForm />
      </section>
    </StoreShell>
  );
}
