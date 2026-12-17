import type { Metadata } from "next";
import { LangSync } from "@/lib/i18n";
import { CartDrawer } from "@/components/store/cart";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://pingo-web-the-manager-101-a.vercel.app"),
  title: "Pingo | Your Mood.. Your Shirt",
  applicationName: "Pingo",
  openGraph: { siteName: "Pingo", type: "website", locale: "ar_PS", title: "Pingo | Your Mood.. Your Shirt" },
  twitter: { card: "summary_large_image" },
  description:
    "تيشيرتات، قمصان نسخة اللاعبين وأطقم التدريبات. اطلب أونلاين وادفع عند الاستلام.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <LangSync />
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
