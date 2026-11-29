import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Haircare — MAI BEAUTY",
  "description": "Hair oils, masks and shampoos from MAI BEAUTY.",
  "openGraph": {
    "title": "Haircare — MAI BEAUTY",
    "description": "Hair oils, masks and shampoos from MAI BEAUTY.",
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
  return <CategoryPage slug="haircare" category={data.categories.find(c=>c.slug==="haircare")!} products={data.products.filter(p=>p.category==="haircare")} />;
}
