"use client";
import {Tr,useLanguage} from "@/components/site/Language";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

import {LanguageSwitch} from "@/components/site/Language";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/skincare", label: "Skincare" },
  { to: "/haircare", label: "Haircare" },
  { to: "/makeup", label: "Makeup" },
  { to: "/perfumes", label: "Perfumes" },
  { to: "/consultation", label: "Consultation" },
] as const;

export function SiteHeader({announcement="Free worldwide shipping over ₪50",categories=[]}:{announcement?:string;categories?:import("@/data/catalog").Category[]} = {}) {
 const {t}=useLanguage();

  const pathname = usePathname();
  const previousPath = useRef(pathname);
  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="bg-ink text-white">
        <p className="container-page py-2 text-center text-[11px] tracking-[0.2em] uppercase">
          <Tr value={announcement}/>
          <span className="hidden sm:inline"> <Tr value={"· 30-day free returns · Cruelty-free"}/></span>
        </p>
      </div>
      <div className="container-page grid h-18 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 sm:gap-4">
        <Link scroll={false} href="/" className="flex min-w-0 items-center text-ink" aria-label="MAI BEAUTY home">
          <Logo />
        </Link>

        <nav className="hidden justify-center gap-7 lg:flex" aria-label="Main">
          {navItems.map((item) => (
            <Link scroll={false}
              key={item.to}
              href={item.to}
              data-status={pathname === item.to ? "active" : undefined} aria-current={pathname === item.to ? "page" : undefined}
              className="relative py-2 text-[13px] font-medium uppercase tracking-[0.14em] text-foreground/75 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:text-ink hover:after:scale-x-100 data-[status=active]:text-ink data-[status=active]:after:scale-x-100"
            >
              <Tr value={categories.find(c=>"/"+c.slug===item.to)?.name || item.label}/>
            </Link>
          ))}
        </nav>

        <div className="col-start-3 flex items-center gap-0 sm:gap-1 [&>button]:max-sm:size-8 [&>a]:max-sm:size-8">
          <LanguageSwitch />
          <Button
            variant="icon"
            size="iconLg"
            aria-label={t("Search")}
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="size-[18px]" />
          </Button>
          <Button asChild variant="icon" size="iconLg" className={pathname === "/login" || pathname === "/signup" ? "bg-blush text-primary-deep" : ""}>
            <Link scroll={false} href="/account" aria-label={t("My account")} onClick={() => { setMenuOpen(false); setSearchOpen(false); }}>
              <UserRound className="size-[18px]" />
            </Link>
          </Button>
          <Button variant="icon" size="iconLg" aria-label={t("Wishlist")} className="relative">
            <Heart className="size-[18px]" />
          </Button>
          <Button variant="icon" size="iconLg" aria-label={t("Cart")} className="relative">
            <ShoppingBag className="size-[18px]" />
            <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
              0
            </span>
          </Button>
          <Button
            variant="icon"
            size="iconLg"
            className="lg:hidden"
            aria-label={t(menuOpen ? "Close menu" : "Open menu")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-border/70 bg-background">
          <form className="container-page py-3" role="search" onSubmit={(e) => e.preventDefault()}>
            <label className="flex items-center gap-3 rounded-full border border-border bg-card px-5 py-2.5 shadow-soft">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                autoFocus
                type="search"
                placeholder={t("Search serums, lip tints, perfumes…")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </label>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav className="border-t border-border/70 bg-background lg:hidden" aria-label="Mobile">
          <ul className="container-page flex flex-col py-3">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link scroll={false}
                  href={item.to}
                  data-status={pathname === item.to ? "active" : undefined} aria-current={pathname === item.to ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base text-foreground/85 hover:bg-blush data-[status=active]:text-primary"
                >
                  <Tr value={categories.find(c=>"/"+c.slug===item.to)?.name || item.label}/>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
