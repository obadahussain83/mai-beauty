export type CategorySlug = "skincare" | "haircare" | "makeup" | "perfumes";

export type Swatch = "swatch-1" | "swatch-2" | "swatch-3" | "swatch-4" | "swatch-5" | "swatch-6";

export interface Category {
  slug: CategorySlug;
  name: string;
  blurb: string;
  swatch: Swatch;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategorySlug;
  type: string;
  price: number;
  swatch: Swatch;
  badge?: string;
  stock?: number;
  sku?: string;
  description?: string;
  image?: string;
  salePrice?: number | null;
  active?: boolean;
  featured?: boolean;
}

export const categories: Category[] = [
  { slug: "skincare", name: "Skincare", blurb: "Serums, creams & cleansers", swatch: "swatch-1" },
  { slug: "haircare", name: "Haircare", blurb: "Oils, masks & shampoos", swatch: "swatch-4" },
  { slug: "makeup", name: "Makeup", blurb: "Lips, cheeks & eyes", swatch: "swatch-2" },
  { slug: "perfumes", name: "Perfumes", blurb: "Soft florals & musks", swatch: "swatch-5" },
];

export const featuredProducts: Product[] = [
  { id: "p1", name: "Rose Glow Serum", brand: "MAI", category: "skincare", type: "Serum", price: 42, swatch: "swatch-1", badge: "Bestseller" },
  { id: "p2", name: "Silk Repair Hair Oil", brand: "MAI", category: "haircare", type: "Hair oil", price: 28, swatch: "swatch-4" },
  { id: "p3", name: "Petal Tint Lip Balm", brand: "MAI", category: "makeup", type: "Lip", price: 18, swatch: "swatch-2", badge: "New" },
  { id: "p4", name: "Blush Bloom Eau de Parfum", brand: "MAI", category: "perfumes", type: "Eau de parfum", price: 68, swatch: "swatch-5" },
  { id: "p5", name: "Cloud Cream Moisturizer", brand: "MAI", category: "skincare", type: "Moisturizer", price: 36, swatch: "swatch-3" },
  { id: "p6", name: "Velvet Cheek Blush", brand: "MAI", category: "makeup", type: "Cheek", price: 24, swatch: "swatch-6" },
  { id: "p7", name: "Soft Curl Hair Mask", brand: "MAI", category: "haircare", type: "Hair mask", price: 32, swatch: "swatch-2" },
  { id: "p8", name: "Peony Musk Body Mist", brand: "MAI", category: "perfumes", type: "Body mist", price: 26, swatch: "swatch-1", badge: "Limited" },
];

export const swatchClass: Record<Swatch, string> = {
  "swatch-1": "bg-swatch-1",
  "swatch-2": "bg-swatch-2",
  "swatch-3": "bg-swatch-3",
  "swatch-4": "bg-swatch-4",
  "swatch-5": "bg-swatch-5",
  "swatch-6": "bg-swatch-6",
};

export function formatPrice(value: number) {
  return `₪${value.toFixed(2)}`;
}
