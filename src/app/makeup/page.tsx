import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Makeup — MAI BEAUTY",
  "description": "Lip, cheek and eye makeup from MAI BEAUTY.",
  "openGraph": {
    "title": "Makeup — MAI BEAUTY",
    "description": "Lip, cheek and eye makeup from MAI BEAUTY.",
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
  return <CategoryPage slug="makeup" category={data.categories.find(c=>c.slug==="makeup")!} products={data.products.filter(p=>p.category==="makeup")} />;
}
