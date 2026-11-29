import {Tr} from "@/components/site/Language";
import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "MAI BEAUTY — Your Glow Starts Here",
  "description": "Shop gentle skincare, haircare, makeup and perfumes from MAI BEAUTY, plus free beauty consultation.",
  "openGraph": {
    "title": "MAI BEAUTY — Your Glow Starts Here",
    "description": "Gentle skincare, haircare, makeup and perfumes. Made To Make You Glow.",
    "type": "website"
  },
  "twitter": {
    "card": "summary_large_image"
  }
};
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  MessageCircleHeart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import type { ReactNode } from "react";

import { CategoryCard } from "@/components/site/CategoryCard";
import { DetailsSlider, ScrollStory, StoryOutro } from "@/components/site/ScrollStory";
import { ProductCard } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import type { Category, Product } from "@/data/catalog";
import { publicStore } from "@/lib/store-db";
import type { StoreSettings } from "@/data/store-types";

export default async function Home() {
  const {products,categories,settings}=await publicStore();
  return (
    <>
      <ScrollStory />
      <DetailsSlider />
      <StoryOutro />
      <Perks />
      <Categories categories={categories} />
      <Featured products={products.filter(p=>p.featured!==false)} settings={settings} />
      <ConsultationBanner settings={settings} />
    </>
  );
}

const perks = [
  { icon: Truck, title: "Free worldwide shipping", text: "On orders over ₪50" },
  { icon: RotateCcw, title: "30-day returns", text: "Free and easy" },
  { icon: ShieldCheck, title: "Secure checkout", text: "Encrypted payments" },
  { icon: Leaf, title: "Clean & cruelty-free", text: "Never tested on animals" },
];

function Perks() {
  return (
    <section className="border-y border-border bg-card">
      <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-6 py-8 lg:grid-cols-4">
        {perks.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-primary">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink"><Tr value={title}/></span>
              <span className="block text-xs text-muted-foreground"><Tr value={text}/></span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="eyebrow"><Tr value={eyebrow}/></p>
        <h2 className="mt-2 text-4xl text-ink md:text-5xl"><Tr value={title}/></h2>
      </div>
      {action}
    </div>
  );
}

function Categories({categories}:{categories:Category[]}) {
  return (
    <section className="container-page pt-20">
      <SectionHeading eyebrow="Explore" title="Shop by category" />
      <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {categories.map((c) => (
          <CategoryCard key={c.slug} category={c} />
        ))}
      </div>
    </section>
  );
}

function Featured({products,settings}:{products:Product[];settings:StoreSettings}) {
  return (
    <section className="container-page pt-20">
      <SectionHeading
        eyebrow={settings.featuredEyebrow}
        title={settings.featuredTitle}
        action={
          <Link scroll={false}
            href="/skincare"
            className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.14em] text-ink hover:text-primary"
          >
            <Tr value={"Shop all"}/> <ArrowRight className="size-4" />
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

function ConsultationBanner({settings}:{settings:StoreSettings}) {
  return (
    <section className="container-page pt-20">
      <div className="relative overflow-hidden rounded-3xl bg-petal px-6 py-12 md:px-14 md:py-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2">
              <Sparkles className="size-3.5" /> <Tr value={"Free beauty advice"}/>
            </p>
            <h2 className="mt-3 text-4xl md:text-5xl"><Tr value={settings.consultationTitle}/></h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              <Tr value={settings.consultationText}/>
            </p>
          </div>
          <Button
            asChild
            variant="brand"
            size="xl"
            className="justify-self-start md:justify-self-end"
          >
            <Link scroll={false} href="/consultation">
              <MessageCircleHeart /> <Tr value={"Start a consultation"}/>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
