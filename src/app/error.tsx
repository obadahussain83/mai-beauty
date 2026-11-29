"use client";
import {Tr} from "@/components/site/Language";

import Link from "next/link";
import { useEffect } from "react";
import { reportLovableError } from "@/lib/lovable-error-reporting";
export default function ErrorPage({error,reset}:{error:Error & {digest?:string};reset:()=>void}) {
useEffect(()=>{reportLovableError(error,{boundary:"next_app_error"});},[error]);
return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="max-w-md text-center"><h1 className="text-xl font-semibold"><Tr value={"This page didn't load"}/></h1><p className="mt-2 text-sm text-muted-foreground"><Tr value={"Something went wrong. Try again or head back home."}/></p><div className="mt-6 flex justify-center gap-2"><button onClick={reset} className="rounded-md bg-primary px-4 py-2 text-primary-foreground"><Tr value={"Try again"}/></button><Link scroll={false} href="/" className="rounded-md border px-4 py-2"><Tr value={"Go home"}/></Link></div></div></div>;
}
