import { cn } from "@/lib/utils";

/**
 * MAI BEAUTY signature logo: "Mai" in a handwritten script, BEAUTY spaced beneath.
 * The script uses currentColor; pass `invert` on dark backgrounds so BEAUTY stays legible.
 */
export function Logo({ className, invert = false }: { className?: string; invert?: boolean }) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none", className)}>
      <span className="font-script text-[2.6rem] leading-[0.9]">Mai</span>
      <span
        className={cn(
          "-mt-0.5 pl-[0.6em] font-grotesk text-[0.55rem] font-medium tracking-[0.6em]",
          invert ? "text-rose" : "text-primary-deep",
        )}
      >
        BEAUTY
      </span>
    </span>
  );
}
