import type { Metadata } from "next";
import { AuthForm } from "@/components/site/AuthForm";

export const metadata: Metadata = {
  title: "Create account | MAI BEAUTY",
  description: "Create your MAI BEAUTY account.",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <AuthForm key="signup" mode="signup" />;
}
