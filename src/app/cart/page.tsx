import type { Metadata } from "next";
import { CartPageContent } from "@/components/store/cart-page";
import { PageTitle, StoreShell } from "@/components/store/shell";

export const metadata: Metadata = { title: "السلة | Pingo" };

export default function CartPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "السلة" }]}>سلة التسوق</PageTitle>
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <CartPageContent />
      </section>
    </StoreShell>
  );
}
