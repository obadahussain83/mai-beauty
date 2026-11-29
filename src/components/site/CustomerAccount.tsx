"use client";
import {Tr} from "@/components/site/Language";

import Link from "next/link";

export function CustomerAccount({email}:{email:string}){
 async function logout(){
  const response=await fetch("/api/auth/session",{method:"DELETE"});
  if(!response.ok){alert("Unable to sign out. Please try again.");return;}
  location.assign("/login");
 }
 return <section className="container-page py-16"><div className="mx-auto max-w-lg rounded-3xl border bg-card p-8 shadow-soft"><p className="eyebrow"><Tr value={"Your account"}/></p><h1 className="mt-3 text-4xl"><Tr value={"Welcome back"}/></h1><p className="mt-4">{email}</p><div className="mt-6 flex gap-3"><Link href="/" className="rounded-full bg-ink px-5 py-3 text-white"><Tr value={"Continue shopping"}/></Link><button onClick={logout} className="rounded-full border px-5 py-3"><Tr value={"Sign out"}/></button></div></div></section>;
}
