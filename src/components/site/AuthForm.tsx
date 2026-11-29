"use client";
import {Tr,useLanguage} from "@/components/site/Language";


import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
 const {t}=useLanguage();

  const signup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const [busy,setBusy]=useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (signup && data.get("password") !== data.get("confirmPassword")) {
      setError(true);
      setMessage("Passwords do not match. Please try again.");
      return;
    }
    setError(false);setMessage("");setBusy(true);
    try {
      const response=await fetch("/api/auth/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode,email:data.get("email"),password:data.get("password"),name:signup?data.get("name"):undefined})});
      const result=await response.json();
      if(!response.ok)throw Error(result.error);
      if(result.next){location.assign(result.next);return;}
      setMessage(result.message||"Check your email to confirm your account.");
    }catch(e){setError(true);setMessage(e instanceof Error?e.message:"Unable to sign in.");}finally{setBusy(false);}
  }

  const inputClass = "h-12 w-full rounded-xl border border-border bg-background/60 px-11 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-rose/30 placeholder:text-muted-foreground/70";

  return (
    <section className="container-page py-8 sm:py-14 lg:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-lift lg:grid-cols-[0.92fr_1fr]">
        <div className="relative isolate flex min-h-64 flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_70%_25%,#fdf2ec_0%,#f1cbd6_54%,#dba5b8_100%)] p-8 sm:p-12 lg:min-h-[650px]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-8 size-80 rounded-full border border-white/55" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-16 size-80 rounded-full border border-white/45" />
          <Logo className="relative self-start text-ink" />
          <div className="relative z-10 mt-8 max-w-xs">
            <p className="eyebrow text-primary-deep"><Tr value={"Your everyday ritual"}/></p>
            <p className="mt-3 font-display text-5xl leading-[0.95] text-ink sm:text-6xl"><Tr value={"Beauty begins"}/><br /><span className="italic"><Tr value={"with you."}/></span></p>
            <p className="mt-4 max-w-56 text-sm leading-relaxed text-foreground/85"><Tr value={"A little moment for yourself. Discover care made to make you glow."}/></p>
          </div>
          <img src="/images/rose-glow-serum.webp" alt="" width={623} height={1573} className="pointer-events-none absolute bottom-[-3%] right-[7%] -z-0 hidden h-[53%] w-auto rotate-12 object-contain opacity-90 drop-shadow-xl sm:block lg:h-[45%]" />
          <p className="relative z-10 mt-8 text-[10px] uppercase tracking-[0.22em] text-foreground/70"><Tr value={"MAI BEAUTY / Made to make you glow"}/></p>
        </div>
        <div className="flex items-center justify-center px-6 py-9 sm:px-12 sm:py-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 grid grid-cols-2 rounded-full bg-muted p-1 text-sm">
              <Link scroll={false} href="/login" aria-current={!signup ? "page" : undefined} className={(!signup ? "bg-card text-ink shadow-soft " : "text-muted-foreground ")+"rounded-full px-4 py-2.5 text-center transition"}><Tr value={"Sign in"}/></Link>
              <Link scroll={false} href="/signup" aria-current={signup ? "page" : undefined} className={(signup ? "bg-card text-ink shadow-soft " : "text-muted-foreground ")+"rounded-full px-4 py-2.5 text-center transition"}><Tr value={"Sign up"}/></Link>
            </div>
            <p className="eyebrow"><Tr value={signup ? "Join the glow" : "Your beauty account"}/></p>
            <h1 className="mt-2 text-5xl leading-none text-ink"><Tr value={signup ? "Create account" : "Welcome back"}/></h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><Tr value={signup ? "Begin your personal MAI BEAUTY journey." : "Sign in to continue your beauty journey."}/></p>
            <form className="mt-7 space-y-4" onSubmit={submit} onChange={() => { if (message) setMessage(""); }}>
              {signup && <label className="block space-y-1.5 text-sm font-medium"><Tr value={"Full name"}/><span className="relative block"><UserRound className="pointer-events-none absolute left-4 top-4 size-4 text-primary" /><input name="name" autoComplete="name" required minLength={2} placeholder={t("Your full name")} className={inputClass} /></span></label>}
              <label className="block space-y-1.5 text-sm font-medium"><Tr value={"Email address"}/><span className="relative block"><Mail className="pointer-events-none absolute left-4 top-4 size-4 text-primary" /><input type="email" name="email" autoComplete="email" required placeholder="you@example.com" className={inputClass} /></span></label>
              <label className="block space-y-1.5 text-sm font-medium"><Tr value={"Password"}/><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-4 top-4 size-4 text-primary" /><input name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 8 : undefined} placeholder={t(signup ? "At least 8 characters" : "Enter your password")} className={inputClass} /><button type="button" aria-label={t(showPassword ? "Hide password" : "Show password")} aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-2.5 grid size-7 place-items-center rounded-full text-muted-foreground hover:text-primary-deep">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label>
              {signup && <label className="block space-y-1.5 text-sm font-medium"><Tr value={"Confirm password"}/><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-4 top-4 size-4 text-primary" /><input name="confirmPassword" type={showConfirm ? "text" : "password"} autoComplete="new-password" required minLength={8} placeholder={t("Repeat your password")} className={inputClass} /><button type="button" aria-label={t(showConfirm ? "Hide confirmation password" : "Show confirmation password")} aria-pressed={showConfirm} onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-2.5 grid size-7 place-items-center rounded-full text-muted-foreground hover:text-primary-deep">{showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></span></label>}
              {message && <p role={error ? "alert" : "status"} className={(error ? "border-destructive/30 text-destructive " : "border-border text-muted-foreground ")+"rounded-xl border bg-background p-3 text-sm"}><Tr value={message}/></p>}
              <Button disabled={busy} type="submit" variant="ink" size="xl" className="mt-2 w-full"><Tr value={signup ? "Create my account" : "Sign in"}/><ArrowRight /></Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground"><Tr value={signup ? "Already have an account?" : "New to MAI BEAUTY?"}/>{" "}<Link scroll={false} href={signup ? "/login" : "/signup"} className="font-medium text-primary-deep underline-offset-4 hover:underline"><Tr value={signup ? "Sign in" : "Create an account"}/></Link></p>
            <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground"><Tr value={"Your account is secured with Supabase Authentication."}/></p>
          </div>
        </div>
      </div>
    </section>
  );
}
