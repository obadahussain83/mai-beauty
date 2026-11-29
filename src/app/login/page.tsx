import type { Metadata } from "next";
import { AuthForm } from "@/components/site/AuthForm";

export const metadata: Metadata = {
  title: "Sign in | MAI BEAUTY",
  description: "Sign in to your MAI BEAUTY account.",
  robots: { index: false, follow: true },
};

export default function Page() {
  return <AuthForm key="login" mode="login" />;
}
