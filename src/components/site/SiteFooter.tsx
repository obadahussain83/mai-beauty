"use client";
import {Tr,useLanguage} from "@/components/site/Language";


import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Logo } from "@/components/site/Logo";

const shop = [
  { to: "/skincare", label: "Skincare" },
  { to: "/haircare", label: "Haircare" },
  { to: "/makeup", label: "Makeup" },
  { to: "/perfumes", label: "Perfumes" },
] as const;

export function SiteFooter() {
 const {t}=useLanguage();

  return (
    <footer className="mt-28 bg-ink text-white/80">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="min-w-0">
          <Link scroll={false} href="/" aria-label="MAI BEAUTY home" className="text-white">
            <Logo invert />
          </Link>
          <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-white">
            <Tr value={"Join the glow list — new launches, rituals and members-only offers."}/>
          </p>
          {/* shortcut: no backend yet, form only prevents reload; wire to an email provider later */}
          <form
            className="mt-5 flex max-w-sm items-center rounded-full border border-white/20 bg-white/5 p-1.5 focus-within:border-white/50"
            onSubmit={(e) => e.preventDefault()}
          >
            <label htmlFor="footer-email" className="sr-only">
              <Tr value={"Email address"}/>
            </label>
            <input
              id="footer-email"
              type="email"
              required
              placeholder={t("Your email")}
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/50"
            />
            <button
              type="submit"
              aria-label={t("Subscribe")}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-rose"
            >
              <ArrowRight className="size-4" />
            </button>
          </form>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-rose"><Tr value={"Shop"}/></p>
          <ul className="mt-5 space-y-3 text-sm">
            {shop.map((s) => (
              <li key={s.to}>
                <Link scroll={false} href={s.to} className="transition-colors hover:text-white">
                  <Tr value={s.label}/>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-rose"><Tr value={"Care"}/></p>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link scroll={false} href="/consultation" className="transition-colors hover:text-white">
                <Tr value={"Beauty consultation"}/>
              </Link>
            </li>
            <li><Link scroll={false} href="/login" className="transition-colors hover:text-white"><Tr value={"My account"}/></Link></li>
            <li className="text-white/50"><Tr value={"Shipping & returns"}/></li>
            <li className="text-white/50"><Tr value={"Contact us"}/></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-6 text-xs tracking-wide text-white/50">
          <p>© {new Date().getFullYear()} <Tr value={"MAI BEAUTY. All rights reserved."}/></p>
          <p><Tr value={"Cruelty-free · Secure checkout · Ships worldwide"}/></p>
        </div>
      </div>
    </footer>
  );
}
