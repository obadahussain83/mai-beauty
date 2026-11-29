"use client";
import {createContext,useContext,type ReactNode} from "react";
import {Globe2} from "lucide-react";
import {translate,type Language} from "@/data/translations";
const LanguageContext=createContext<Language>("en");
export function LanguageProvider({language,children}:{language:Language;children:ReactNode}){
 return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}
export function useLanguage(){const language=useContext(LanguageContext);return {language,t:(value:string)=>translate(value,language)};}
export function Tr({value}:{value:string|null|undefined}){const {t}=useLanguage();return <>{value==null?"":t(value)}</>;}
export function LanguageSwitch(){
 const {language}=useLanguage();
 function choose(next:Language){if(next===language)return;document.cookie="mai_language="+next+"; path=/; max-age=31536000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");location.reload();}
 return <div dir="ltr" role="group" aria-label={language==="ar"?"اختيار اللغة":"Choose language"} className="inline-flex h-9 w-fit shrink-0 items-center gap-0.5 rounded-full border border-[#e9d1da] bg-[#fcf5f7] p-0.5 shadow-[0_2px_8px_rgba(105,55,75,0.06)]">
   <Globe2 aria-hidden="true" className="ms-1.5 me-0.5 hidden size-3.5 text-primary sm:block"/>
   {(["en","ar"] as const).map(option=><button key={option} type="button" onClick={()=>choose(option)} aria-pressed={language===option} lang={option} className={"flex h-7 min-w-8 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary "+(option==="ar"?"mai-language-ar ":"")+(language===option?"bg-[#a5657d] text-white shadow-sm":"text-[#87576b] hover:bg-[#f3e3e9]")}>{option==="ar"?"عربي":"EN"}</button>)}
 </div>;
}
