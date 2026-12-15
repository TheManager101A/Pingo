import type { Metadata } from "next";
import { CartDrawer } from "@/components/store/cart";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pingo | Your Mood.. Your Shirt",
  description:
    "تيشيرتات، قمصان نسخة اللاعبين وأطقم التدريبات. اطلب أونلاين وادفع عند الاستلام.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
