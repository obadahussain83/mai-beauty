import {cookies} from "next/headers";
import {LanguageProvider} from "@/components/site/Language";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { StoreShell } from "@/components/site/StoreShell";
import { publicStore } from "@/lib/store-db";
export const dynamic = "force-dynamic";
import "../styles.css";

export const metadata: Metadata = {
  title: "MAI BEAUTY ? Made To Make You Glow",
  description: "Skincare, haircare, makeup and perfumes by MAI BEAUTY.",
  authors: [{ name: "MAI BEAUTY" }],
  icons: { icon: "/favicon.svg" },
  openGraph: { type: "website" },
  twitter: { card: "summary_large_image" },
};
export default async function RootLayout({ children }: { children: ReactNode }) {
  const language=(await cookies()).get("mai_language")?.value==="ar"?"ar":"en";
  const {settings,categories}=await publicStore();
  return (
    <html lang={language} dir={language==="ar"?"rtl":"ltr"}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&amp;family=Jost:wght@300;400;500&amp;family=Inter+Tight:wght@400;500&amp;family=Pinyon+Script&amp;display=swap" />
      </head>
      <body><LanguageProvider language={language}><StoreShell announcement={settings.announcement} categories={categories}>{children}</StoreShell></LanguageProvider></body>
    </html>
  );
}
