import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Skincare — MAI BEAUTY",
  "description": "Serums, moisturizers and cleansers from MAI BEAUTY.",
  "openGraph": {
    "title": "Skincare — MAI BEAUTY",
    "description": "Serums, moisturizers and cleansers from MAI BEAUTY.",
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
  return <CategoryPage slug="skincare" category={data.categories.find(c=>c.slug==="skincare")!} products={data.products.filter(p=>p.category==="skincare")} />;
}
