"use client";
import {Tr,useLanguage} from "@/components/site/Language";


import { Heart } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice, swatchClass, type Product } from "@/data/catalog";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
 const {t}=useLanguage();

  const [liked, setLiked] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-soft transition-shadow hover:shadow-lift">
      <div
        className={cn("relative grid aspect-[4/5] place-items-center", swatchClass[product.swatch])}
      >
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" className="absolute inset-0 size-full object-contain p-4" /> : <span className="font-display text-lg italic text-foreground/50"><Tr value={product.type}/></span>}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-card px-3 py-1 text-[11px] tracking-wide text-primary">
            <Tr value={product.badge}/>
          </span>
        )}
        <button
          type="button"
          aria-label={t(liked ? "Remove from wishlist" : "Add to wishlist")}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-card/90 text-primary transition-colors hover:bg-card"
        >
          <Heart className={cn("size-4", liked && "fill-current")} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {product.brand}
        </p>
        <h3 className="font-display text-xl leading-tight"><Tr value={product.name}/></h3>
        {product.description && <p className="line-clamp-2 text-xs text-muted-foreground"><Tr value={product.description}/></p>}
        {product.stock !== undefined && <p className="text-xs text-muted-foreground">{product.stock===0?"Out of stock":product.stock<=5?"Only "+product.stock+" left":"In stock"}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-medium">{product.salePrice!=null && product.salePrice<product.price ? <><span className="mr-1 text-xs text-muted-foreground line-through">{formatPrice(product.price)}</span><span className="text-primary-deep">{formatPrice(product.salePrice)}</span></> : formatPrice(product.price)}</span>
          <Button variant="soft" size="sm" className="h-8 px-4" disabled={product.stock===0}>
            <Tr value={product.stock===0?"Sold out":"Add to bag"}/>
          </Button>
        </div>
      </div>
    </article>
  );
}
