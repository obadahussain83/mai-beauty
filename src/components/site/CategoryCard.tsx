import {Tr} from "@/components/site/Language";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { swatchClass, type Category } from "@/data/catalog";
import { cn } from "@/lib/utils";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link scroll={false}
      href={`/${category.slug}` as const}
      className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className={cn("grid aspect-square place-items-center", swatchClass[category.swatch])}>
        <span className="font-display text-3xl italic text-foreground/60 md:text-4xl">
          <Tr value={category.name}/>
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="font-display text-xl"><Tr value={category.name}/></h3>
          <p className="truncate text-xs text-muted-foreground"><Tr value={category.blurb}/></p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
