"use client";
import {Tr,useLanguage} from "@/components/site/Language";
import {arabicStory} from "@/data/arabic-story";


import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0→1 as p moves from a to b */
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Scroll position (0..1) → CSS variables driving every layer of the story. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function storyVars(p: number) {
  const skinIn = seg(p, 0.2, 0.3);
  const dive = seg(p, 0.6, 0.76);
  const pool = easeOut(seg(p, 0.43, 0.56));
  // bottle opening: camera eases onto the collar, cap unscrews (2 turns), then lifts the dropper out
  const approach = easeInOut(seg(p, 0.03, 0.15));
  const twist = seg(p, 0.08, 0.19);
  const lift = easeInOut(seg(p, 0.18, 0.28));
  return {
    bScale: 1 + 1.5 * approach + 3 * seg(p, 0.2, 0.3) ** 2,
    bShift: 18 * approach, // svh: brings the collar to mid-screen while the camera moves in
    bOp: 1 - seg(p, 0.25, 0.31),
    spin: twist * 2,
    capTilt: Math.sin(twist * Math.PI * 4) * 1.2 * (1 - lift),
    capY: -(twist * 4 + lift * 190),
    t1: 1 - seg(p, 0.05, 0.14),
    skinOp: skinIn * (1 - dive),
    skinScale: (1.12 - 0.12 * skinIn) * (1 + dive * 1.8),
    dropperY: -110 + 110 * easeOut(seg(p, 0.25, 0.36)) - 120 * seg(p, 0.54, 0.62),
    dropY: 22 * seg(p, 0.35, 0.44) ** 2,
    dropOp: seg(p, 0.315, 0.325) * (1 - seg(p, 0.435, 0.445)),
    dropScale: 0.25 + 0.75 * easeOut(seg(p, 0.32, 0.35)),
    pool,
    poolOp: Math.min(1, pool * 4),
    t2: seg(p, 0.38, 0.46) * (1 - seg(p, 0.57, 0.63)),
    cellsOp: seg(p, 0.62, 0.74),
    cellsScale: 1.5 - 0.5 * easeOut(seg(p, 0.62, 0.82)),
    t3: seg(p, 0.72, 0.82),
  };
}

const initialVars = Object.fromEntries(
  Object.entries(storyVars(0)).map(([k, v]) => [`--${k}`, v]),
) as CSSProperties;

const chapters = ["The essence", "The contact", "Below the surface"];

export function ScrollStory() {
  const root = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
      for (const [k, v] of Object.entries(storyVars(p)))
        el.style.setProperty(`--${k}`, v.toFixed(4));
      setChapter(p < 0.33 ? 0 : p < 0.64 ? 1 : 2);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={root}
      aria-label="The MAI ritual"
      // -mt = sticky header height (announcement bar + h-18 row), so the stage fills the screen from the top
      dir="ltr" className="relative -mt-[6.6rem] h-[420svh] bg-nude"
      style={initialVars}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Scene 1 — the bottle; scroll zooms into the dropper */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_55%_45%,oklch(0.985_0.008_40),transparent_70%)]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-end justify-center pb-20 md:items-center md:pb-0 md:pl-[18%] md:pt-28"
          style={{ opacity: "var(--bOp)" }}
        >
          {/* origin sits on the gold collar, so the camera moves in on the cap as it unscrews */}
          <div
            className="will-change-transform"
            style={{
              transform: "translateY(calc(var(--bShift) * 1svh)) scale(var(--bScale))",
              transformOrigin: "50% 30%",
            }}
          >
            <OpeningBottle className="h-[36svh] max-h-[34rem] md:h-[62svh]" />
          </div>
        </div>
        <StoryText
          v="--t1"
          className="left-0 top-28 md:top-1/2 md:-translate-y-1/3"
          eyebrow="One drop. A new perspective."
          lines={["Beauty,", "beneath", "the surface."]}
          text="A closer look at your everyday ritual."
          as="h1"
        />

        {/* Scene 2 — skin, dropper, falling drop, pool */}
        <div
          aria-hidden="true"
          className="absolute inset-0 will-change-transform"
          style={{ opacity: "var(--skinOp)", transform: "scale(var(--skinScale))" }}
        >
          <Skin />
          <div
            className="absolute left-1/2 top-0 h-[40%] w-10 md:w-12"
            style={{ transform: "translate(-50%, calc(var(--dropperY) * 1%))" }}
          >
            <GlassPipette />
          </div>
          {/* drop swells at the pipette tip, then falls into the pool */}
          <div
            className="absolute left-1/2 top-[39.2%] h-10 w-7 origin-top md:h-12 md:w-9"
            style={{
              opacity: "var(--dropOp)",
              transform: "translate(-50%, calc(var(--dropY) * 1svh)) scale(var(--dropScale))",
            }}
          >
            <Drop />
          </div>
          <div
            className="absolute left-1/2 top-[60%] w-[70vw] max-w-2xl"
            style={{
              opacity: "var(--poolOp)",
              transform: "translate(-50%, -50%) scale(var(--pool))",
            }}
          >
            <Pool />
          </div>
        </div>
        <StoryText
          v="--t2"
          align="right"
          className="bottom-20 right-0 md:bottom-auto md:top-1/2 md:-translate-y-1/3"
          eyebrow="02 / The contact"
          lines={["A single", "drop.", "A closer view."]}
          text="The moment the serum meets the surface."
        />

        {/* Scene 3 — dive below the surface into the cells */}
        <div
          aria-hidden="true"
          className="absolute inset-0 will-change-transform"
          style={{ opacity: "var(--cellsOp)", transform: "scale(var(--cellsScale))" }}
        >
          <Cells className="absolute inset-0 size-full" />
        </div>
        <StoryText
          v="--t3"
          align="right"
          className="bottom-20 right-0 md:bottom-auto md:top-1/2 md:-translate-y-1/4"
          eyebrow="03 / Below the surface"
          lines={["Beneath", "the beauty."]}
          text="A visual journey into the outer skin layer."
        />

        {/* HUD */}
        <div
          className="pointer-events-none absolute inset-x-0 top-32 hidden transition-opacity duration-500 md:block"
          style={{ opacity: chapter === 0 ? 1 : 0 }}
        >
          <p className="container-page text-[11px] uppercase tracking-[0.3em] text-cocoa/60">
            0{chapter + 1} / <Tr value={chapters[chapter]}/>
          </p>
        </div>
        <div
          aria-hidden="true"
          className="absolute left-5 top-1/2 hidden -translate-y-1/2 items-center gap-3 transition-opacity duration-500 md:flex"
          style={{ opacity: chapter === 0 ? 0 : 1 }}
        >
          <span className="text-[10px] uppercase tracking-[0.35em] text-cocoa/70 [writing-mode:vertical-rl]">
            <Tr value={"Below the surface"}/>
          </span>
        </div>
        {/* scroll hint only on the opening scene */}
        <div
          className="absolute inset-x-0 bottom-0 transition-opacity duration-500"
          style={{ opacity: chapter === 0 ? 1 : 0 }}
          aria-hidden={chapter !== 0}
        >
          <div className="container-page flex items-center justify-between py-6 text-[11px] uppercase tracking-[0.3em] text-cocoa/70">
            <span className="flex items-center gap-3">
              <Tr value={"Scroll to discover"}/>
            </span>
            <span className="tabular-nums">
              {chapter + 1} / {chapters.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StoryText({
  v,
  eyebrow,
  lines,
  text,
  className,
  align = "left",
  as: Tag = "h2",
}: {
  v: string;
  eyebrow: string;
  lines: string[];
  text: string;
  className?: string;
  align?: "left" | "right";
  as?: "h1" | "h2";
}) {
  const {language}=useLanguage();
  const localizedLines=language==="ar"?arabicStory[eyebrow]??lines:lines;
  return (
    <div
      className={cn("absolute w-full", className)}
      style={{ opacity: `var(${v})`, translate: `0 calc((1 - var(${v})) * 24px)` }}
    >
      <div className={cn("container-page", align === "right" && "flex md:justify-end")}>
        <div className="story-copy relative isolate max-w-xs md:max-w-sm">
          {/* soft light wash so the text stays readable over the skin and cell scenes */}
          {align === "right" && (
            <div
              aria-hidden="true"
              className="absolute -inset-x-14 -inset-y-10 -z-10 rounded-[50%] bg-[#f7e8e1]/80 blur-3xl"
            />
          )}
          <p className="story-kicker text-[11px] uppercase tracking-[0.3em] text-cocoa/70"><Tr value={eyebrow}/></p>
          <Tag className="mt-5 story-title text-[2.75rem] md:text-6xl xl:text-7xl">
            {localizedLines.map((l, i) => (
              <span key={l} className={cn("block", (language==="ar"||align === "left") && i > 0 && "text-taupe")}>
                {language==="ar"&&arabicStory[eyebrow]?l:<Tr value={l}/>}
              </span>
            ))}
          </Tag>
          <p className="story-description mt-5 max-w-[14rem] text-sm leading-relaxed text-cocoa/75"><Tr value={text}/></p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Visuals (bottle is a product photo; skin, drop and cells are CSS/SVG) ---------- */

/** Product photo (transparent WebP). Size it with a height class; width follows the image. */
export function SerumBottle({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="absolute -bottom-2 left-1/2 h-[4%] w-[95%] -translate-x-1/2 rounded-[100%] bg-[#7a4a3c]/30 blur-md" />
      <img
        src="/images/rose-glow-serum.webp"
        alt=""
        width={623}
        height={1573}
        decoding="async"
        className="relative h-full w-auto drop-shadow-[0_30px_30px_rgba(120,70,60,0.18)]"
      />
    </div>
  );
}

/*
 * Hero bottle split in two photos (cap = rows 0–614 of the 623×1573 original, body = the rest),
 * so scroll can unscrew the cap and draw the glass dropper out. Driven by --spin, --capTilt, --capY.
 * Percentages below come from that split: cap 39.03% of the height, collar 20.2%→79.8% wide.
 */
function OpeningBottle({ className }: { className?: string }) {
  const capLayer: CSSProperties = {
    transform: "translateY(calc(var(--capY) * 1%)) rotate(calc(var(--capTilt) * 1deg))",
    transformOrigin: "50% 80%",
  };
  return (
    <div className={cn("relative aspect-[623/1573]", className)}>
      <div className="absolute -bottom-2 left-1/2 h-[4%] w-[60%] -translate-x-1/2 rounded-[100%] bg-[#7a4a3c]/30 blur-md" />
      {/* glass dropper: hidden inside the bottle until the cap lifts it out */}
      <div className="absolute inset-x-0 top-0 h-[39.03%]" style={capLayer}>
        <div className="absolute left-1/2 top-[96%] h-[150%] w-[12%] -translate-x-1/2">
          <GlassPipette />
        </div>
      </div>
      <img
        src="/images/serum-body.webp"
        alt=""
        width={623}
        height={958}
        decoding="async"
        className="absolute inset-x-0 bottom-0 h-[60.9%] w-full drop-shadow-[0_30px_30px_rgba(120,70,60,0.18)]"
      />
      <div className="absolute inset-x-0 top-0 h-[39.03%]" style={capLayer}>
        <img
          src="/images/serum-cap.webp"
          alt=""
          width={623}
          height={614}
          decoding="async"
          className="size-full"
        />
        {/* moving reflection across the metal collar = the cap turning */}
        <div
          className="absolute left-[20.2%] top-[56.2%] h-[43.6%] w-[59.6%] rounded-[3px] opacity-70 mix-blend-soft-light"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.95) 8%, transparent 18%, rgba(0,0,0,0.55) 30%, transparent 42%, rgba(255,255,255,0.7) 55%, transparent 66%)",
            backgroundSize: "200% 100%",
            backgroundPositionX: "calc(var(--spin) * -200%)",
          }}
        />
      </div>
    </div>
  );
}

function Skin() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#f0cbbb,#dfa894_70%,#cf9480)]">
      <div className="bg-skin absolute inset-0 opacity-40 mix-blend-multiply" />
    </div>
  );
}

/** Glass pipette (fills its box): defined edges, highlights, serum column, tapered tip. Same piece in the bottle and over the skin. */
function GlassPipette() {
  return (
    <div className="relative size-full drop-shadow-[0_6px_10px_rgba(120,70,60,0.25)]">
      <div className="relative size-full overflow-hidden bg-[linear-gradient(90deg,rgba(140,95,85,0.55)_0%,rgba(255,255,255,0.85)_9%,rgba(255,255,255,0.25)_22%,rgba(255,240,234,0.12)_50%,rgba(255,255,255,0.55)_72%,rgba(255,255,255,0.15)_84%,rgba(140,95,85,0.5)_100%)] [clip-path:polygon(0_0,100%_0,100%_84%,60%_99%,40%_99%,0_84%)]">
        {/* serum inside the glass, with a soft meniscus at the top */}
        <div className="absolute inset-x-[7%] bottom-0 top-[30%] rounded-t-[40%] bg-[linear-gradient(90deg,rgba(214,140,118,0.85),rgba(247,206,190,0.7)_40%,rgba(226,160,138,0.85))]" />
        <div className="absolute inset-y-0 left-[16%] w-[10%] bg-white/70 blur-[1px]" />
      </div>
    </div>
  );
}

/** Translucent serum teardrop: refracted rim, warm core, specular glint. */
function Drop() {
  const id = useId();
  return (
    <svg viewBox="0 0 20 28" className="size-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-b`} cx="0.42" cy="0.62" r="0.62">
          <stop offset="0" stopColor="#fbe3d8" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#e7ab95" stopOpacity="0.8" />
          <stop offset="1" stopColor="#c27f69" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <ellipse cx="10" cy="29" rx="6" ry="1.4" fill="#7a4a3c" opacity="0.18" />
      <path
        d="M10 0C10 0 1.5 11.5 1.5 18.5a8.5 8.5 0 0 0 17 0C18.5 11.5 10 0 10 0Z"
        fill={`url(#${id}-b)`}
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="0.6"
      />
      <ellipse cx="6.8" cy="17" rx="1.6" ry="3.4" fill="#fff" opacity="0.85" />
      <ellipse cx="13" cy="23" rx="1.4" ry="0.8" fill="#fff" opacity="0.45" />
    </svg>
  );
}

function Pool() {
  return (
    // Translucent liquid: see-through centre, warm refracted rim, soft contact shadow, specular glints.
    <div className="relative aspect-[3/1] w-full rounded-[50%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,244,236,0.18)_0%,rgba(255,232,218,0.22)_45%,rgba(236,176,146,0.55)_74%,rgba(205,135,105,0.7)_86%,rgba(205,135,105,0)_100%)] shadow-[inset_0_10px_18px_rgba(255,255,255,0.45),inset_0_-10px_18px_rgba(160,85,60,0.3),0_14px_26px_-14px_rgba(120,60,40,0.55)]">
      <span className="absolute left-[18%] top-[18%] h-[22%] w-[38%] rounded-[50%] bg-white/70 blur-[3px]" />
      <span className="absolute bottom-[20%] right-[22%] h-[10%] w-[16%] rounded-[50%] bg-white/50 blur-[2px]" />
    </div>
  );
}

const cellRows = [
  { y: 70, h: 30, n: 8, off: 0.3 },
  { y: 108, h: 42, n: 6.5, off: 0 },
  { y: 158, h: 56, n: 5.2, off: 0.45 },
  { y: 224, h: 76, n: 4.3, off: 0.1 },
  { y: 312, h: 104, n: 3.5, off: 0.55 },
  { y: 428, h: 130, n: 2.9, off: 0.2 },
];

export function Cells({ className }: { className?: string }) {
  const cells: ReactNode[] = [];
  cellRows.forEach((row, r) => {
    const w = 1000 / row.n;
    const gap = row.h * 0.09;
    for (let x = -row.off * w, i = 0; x < 1000; x += w, i++) {
      const cw = w - gap * 2;
      const cx = x + gap;
      cells.push(
        <g key={`${r}-${i}`}>
          <rect
            x={cx}
            y={row.y}
            width={cw}
            height={row.h}
            rx={row.h / 2.2}
            fill="url(#cell)"
            filter="url(#soft)"
          />
          {row.h > 50 && (
            <ellipse
              cx={cx + cw / 2}
              cy={row.y + row.h / 2}
              rx={row.h * 0.2}
              ry={row.h * 0.13}
              fill="url(#nucleus)"
            />
          )}
        </g>,
      );
    }
  });
  return (
    <svg
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cells-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe3de" />
          <stop offset="0.16" stopColor="#ead1c6" />
          <stop offset="1" stopColor="#d9a693" />
        </linearGradient>
        <radialGradient id="cell" cx="0.45" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fbe8de" />
          <stop offset="0.65" stopColor="#efc2b0" />
          <stop offset="1" stopColor="#d89a84" />
        </radialGradient>
        <radialGradient id="nucleus" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#e4a790" />
          <stop offset="1" stopColor="#c98670" />
        </radialGradient>
        <filter id="soft" x="-10%" y="-20%" width="120%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#9b5a4a" floodOpacity="0.35" />
        </filter>
      </defs>
      <rect width="1000" height="560" fill="url(#cells-bg)" />
      {cells}
    </svg>
  );
}

/* ---------- "Slide into the details" ---------- */

const details = [
  { title: "The essence", text: "The serum, before the first drop.", visual: "bottle" },
  { title: "The contact", text: "The moment the serum meets the skin.", visual: "skin" },
  { title: "The barrier", text: "A closer view of the outer layer.", visual: "cells" },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll progress (0..1) → card position (0..last) that dwells on each card before moving on. */
function cardPosition(p: number, last: number) {
  const t = p * last;
  const k = Math.min(last - 1, Math.floor(t));
  return k + smooth(clamp01((t - k - 0.2) / 0.6));
}

/** Pinned while you scroll: the scroll widens one chapter after another, like the reference. */
export function DetailsSlider() {
  const root = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      setP(clamp01(-r.top / Math.max(1, r.height - window.innerHeight)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const last = details.length - 1;
  const pos = cardPosition(p, last);
  const active = Math.round(pos);
  const pct = `${((pos + 1) / details.length) * 100}%`;

  /** Scroll the page to where card i is fully open. */
  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const target = Math.min(last, Math.max(0, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (target / last) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section
      ref={root}
      className="relative h-[320svh] bg-nude"
      aria-roledescription="carousel"
      aria-label="The details"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center pt-28">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-cocoa/70">
                <Tr value={"Three perspectives / One ritual"}/>
              </p>
              <h2 className="mt-4 story-title text-5xl md:text-6xl xl:text-7xl">
                <Tr value={"Slide into"}/>
                <span className="block text-taupe"><Tr value={"the details."}/></span>
              </h2>
            </div>
            <p className="max-w-[14rem] text-sm leading-relaxed text-cocoa/75">
              <Tr value={"Choose a chapter. Make room for a closer look."}/>
            </p>
          </div>

          <div className="mt-8 flex h-[42svh] gap-3 md:h-[46svh] md:gap-4">
            {details.map((d, i) => {
              const near = Math.max(0, 1 - Math.abs(pos - i)); // 1 = this card is open
              const label = Math.max(0, 1 - Math.abs(pos - i) * 2.5);
              return (
                <button
                  key={d.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active}
                  aria-label={d.title}
                  className="relative min-w-0 basis-0 overflow-hidden rounded-sm text-left text-white shadow-lift transition-[flex-grow] duration-150 ease-out"
                  style={{ flexGrow: 1 + 5 * near }}
                >
                  <div
                    className="absolute inset-0 transition-transform duration-150 ease-out"
                    style={{ transform: `scale(${1.12 - 0.12 * near})` }}
                  >
                    <DetailVisual kind={d.visual} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  <span
                    className="absolute bottom-5 left-4 rotate-180 font-grotesk text-2xl tracking-tight [writing-mode:vertical-rl]"
                    style={{ opacity: 1 - label }}
                  >
                    <Tr value={d.title}/>
                  </span>
                  <span
                    className="absolute inset-x-6 bottom-6"
                    style={{ opacity: label, transform: `translateY(${(1 - label) * 16}px)` }}
                  >
                    <span className="block text-[11px] tracking-[0.3em]">0{i + 1}</span>
                    <span className="mt-2 block font-grotesk text-3xl tracking-tight md:text-4xl">
                      <Tr value={d.title}/>
                    </span>
                    <span className="mt-1 block text-xs text-white/85"><Tr value={d.text}/></span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-5 text-xs tracking-[0.2em] text-cocoa/80">
            <span className="tabular-nums">
              0{active + 1} / 0{details.length}
            </span>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label="Previous"
              className="grid size-8 place-items-center rounded-full hover:bg-cocoa/5"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="relative h-0.5 flex-1 rounded-full bg-cocoa/15">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-cocoa"
                style={{ width: pct }}
              />
              <div
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cocoa"
                style={{ left: pct }}
              />
            </div>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label="Next"
              className="grid size-8 place-items-center rounded-full hover:bg-cocoa/5"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function DetailVisual({ kind }: { kind: string }) {
  if (kind === "bottle")
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#f7efec,#dccdc8)]">
        <SerumBottle className="h-[72%]" />
      </div>
    );
  if (kind === "skin")
    return (
      <div className="absolute inset-0">
        <Skin />
        <div className="absolute left-1/2 top-1/2 w-[140%] -translate-x-1/2 -translate-y-1/2">
          <Pool />
        </div>
      </div>
    );
  return <Cells className="absolute inset-0 size-full" />;
}

/* ---------- "Beauty above. A world beneath." ---------- */

export function StoryOutro() {
  return (
    <section className="bg-blush/40 py-20 md:py-28">
      <div className="container-page grid items-end gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-cocoa/70"><Tr value={"Inside the atelier"}/></p>
          <h2 className="mt-5 story-title text-5xl md:text-8xl">
            <Tr value={"Beauty above."}/>
            <span className="block text-taupe"><Tr value={"A world beneath."}/></span>
          </h2>
        </div>
        <div className="max-w-xs">
          <p className="text-sm leading-relaxed text-cocoa/75">
            <Tr value={"From a single drop to the skin's outer layer — formulas made to work where it matters."}/>
          </p>
          <Link scroll={false}
            href="/skincare"
            className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-cocoa hover:text-primary"
          >
            <Tr value={"Shop the ritual"}/> <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
