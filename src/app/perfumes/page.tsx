import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Perfumes — MAI BEAUTY",
  "description": "Soft floral and musk perfumes from MAI BEAUTY.",
  "openGraph": {
    "title": "Perfumes — MAI BEAUTY",
    "description": "Soft floral and musk perfumes from MAI BEAUTY.",
    "type": "website"
  },
  "twitter": {
    "card": "summary_large_image"
  }
};


import { publicStore } from "@/lib/store-db";
import { CategoryPage } from "@/components/site/CategoryStory";

export default async function Page() {
  const data=await publicStore();
  return <CategoryPage slug="perfumes" category={data.categories.find(c=>c.slug==="perfumes")!} products={data.products.filter(p=>p.category==="perfumes")} />;
}
