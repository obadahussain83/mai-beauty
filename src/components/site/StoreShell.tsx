"use client";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
import {SiteHeader} from "./SiteHeader";
import {SiteFooter} from "./SiteFooter";
import type {Category} from "@/data/catalog";
export function StoreShell({children,announcement,categories,customerAccount=false}:{children:ReactNode;announcement:string;categories:Category[];customerAccount?:boolean}){
 const pathname=usePathname();
 if(!customerAccount&&(pathname==="/account"||pathname==="/admin"||pathname.startsWith("/admin/")))return <>{children}</>;
 return <div className="flex min-h-screen flex-col"><SiteHeader announcement={announcement} categories={categories}/><main className="flex-1">{children}</main><SiteFooter/></div>;
}
