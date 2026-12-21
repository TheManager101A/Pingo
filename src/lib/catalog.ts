// Shared catalog types and helpers (safe to import from client components).

export type Category = { id: string; slug: string; name: string; nameEn: string | null };

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  nameEn: string | null;
  price: number | null;
  salePrice: number | null;
  isNew: boolean;
  image: string | null;
  /** All product images in display order (first is the main one). */
  images: string[];
  brand: string | null;
  createdAt: string | null;
  variants: Variant[];
};

export type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  nameEn: string | null;
  description: string | null;
  descriptionEn: string | null;
  isNew: boolean;
  category: Category | null;
  images: { url: string; color: string | null }[];
  variants: Variant[];
};

/** Menu and category tiles carried over from the current store (pingoo.ps). */
export const MENU: { label: string; en: string; href: string }[] = [
  { label: "آخر المنتجات", en: "Latest products", href: "/shop" },
  { label: "تيشيرتات قطن", en: "Cotton T-shirts", href: "/c/cotton-tshirts" },
  { label: "Trendy", en: "Trendy", href: "/c/trendy" },
  { label: "تيشيرتات 2026/27", en: "T-shirts 2026/27", href: "/c/tshirts-2026-27" },
  { label: "تيشيرتات فورميلا", en: "Formula T-shirts", href: "/c/formula-tshirts" },
  { label: "قمصان نسخة اللاعبين", en: "Player version shirts", href: "/c/player-version" },
  { label: "أطقم التدريبات", en: "Training kits", href: "/c/training-kits" },
];

export const CATEGORY_TILES: { label: string; en: string; href: string }[] = [
  MENU[1],
  MENU[2],
  MENU[4],
  MENU[5],
  MENU[6],
];

export function formatPrice(value: number | null) {
  if (value === null) return "—";
  return `₪ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}`;
}
