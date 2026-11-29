"use client";
import {Tr} from "@/components/site/Language";


import { useLayoutEffect, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { ProductCard } from "@/components/site/ProductCard";
import { Product3D, type ProductKind } from "@/components/site/Product3D";
import { StoryText } from "@/components/site/ScrollStory";
import { type Category, type Product as CatalogProduct, type CategorySlug } from "@/data/catalog";
import { cn } from "@/lib/utils";

/*
 * Category pages open with a pinned, scroll-driven story like the home hero.
 * The engine splits scroll progress into equal scene windows and exposes, per scene i:
 *   --s{i}  local progress 0..1 (visuals animate from it)
 *   --o{i}  visual opacity (cross-fades between scenes)
 *   --t{i}  text opacity
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

type Scene = {
  eyebrow: string;
  lines: string[];
  text: string;
  visual: ReactNode;
  /** text side; the visual sits on the other side. "full" visuals fill the stage */
  align: "left" | "right";
  full?: boolean;
};

function sceneVars(p: number, n: number) {
  const vars: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const fadeIn = i === 0 ? 1 : seg(p, a - 0.03, a + 0.05);
    const fadeOut = i === n - 1 ? 1 : 1 - seg(p, b - 0.05, b + 0.03);
    vars["--p"] = p;
    vars[`--s${i}`] = seg(p, a, b);
    vars[`--o${i}`] = fadeIn * fadeOut;
    vars[`--t${i}`] =
      (i === 0 ? 1 : seg(p, a + 0.04, a + 0.1)) * (i === n - 1 ? 1 : 1 - seg(p, b - 0.1, b - 0.04));
  }
  return vars;
}

type Product = {
  kind: ProductKind;
  fallback: ReactNode;
  /** scenes it stays visible in */ scenes: number[];
};

function CategoryStory({
  label,
  scenes,
  bg,
  product,
}: {
  label: string;
  scenes: Scene[];
  bg: string;
  product?: Product;
}) {
  const root = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  const n = scenes.length;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
      for (const [k, v] of Object.entries(sceneVars(p, n))) el.style.setProperty(k, v.toFixed(4));
      setChapter(Math.min(n - 1, Math.floor(p * n)));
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
  }, [n]);

  return (
    <section
      ref={root}
      aria-label={label}
      // -mt = sticky header height, so the stage fills the screen from the top (same as the home hero)
      dir="ltr" className="relative -mt-[6.6rem] h-[380svh]"
      style={{ background: bg, ...(sceneVars(0, n) as CSSProperties) }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_55%_45%,rgba(255,255,255,0.55),transparent_70%)]" />
        {product && (
          <div
            className="absolute inset-0"
            style={{
              opacity:
                product.scenes.length > 1
                  ? `max(${product.scenes.map((i) => `var(--o${i})`).join(", ")})`
                  : `var(--o${product.scenes[0]})`,
            }}
          >
            <Product3D kind={product.kind} fallback={product.fallback} />
          </div>
        )}
        {scenes.map((s, i) => (
          <div key={s.eyebrow}>
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0 will-change-transform",
                !s.full && "flex items-end justify-center pb-24 md:items-center md:pb-0 md:pt-24",
                !s.full && (s.align === "left" ? "md:pl-[38%]" : "md:pr-[38%]"),
              )}
              style={{
                opacity: `var(--o${i})`,
                transform: `scale(calc(1.06 - var(--s${i}) * 0.06))`,
              }}
            >
              {s.visual}
            </div>
            <StoryText
              v={`--t${i}`}
              align={s.align}
              as={i === 0 ? "h1" : "h2"}
              className={
                s.align === "left"
                  ? "left-0 top-28 md:top-1/2 md:-translate-y-1/2"
                  : "right-0 top-28 md:top-1/2 md:-translate-y-1/3"
              }
              eyebrow={s.eyebrow}
              lines={s.lines}
              text={s.text}
            />
          </div>
        ))}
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
              {chapter + 1} / {n}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= Perfumes ================= */

function Flacon({ atomizer = false, className }: { atomizer?: boolean; className?: string }) {
  return (
    <div className={cn("relative flex flex-col items-center", className)}>
      {atomizer ? (
        <div className="relative z-10 flex flex-col items-center">
          <div className="h-7 w-12 rounded-t-md bg-[linear-gradient(90deg,#b98d6a,#fff3e6_40%,#c99d78_70%,#e7c7a7)]" />
          <span className="absolute right-0 top-2.5 size-1.5 rounded-full bg-[#5a3a2a]" />
        </div>
      ) : (
        <div
          className="relative z-10 h-20 w-24 rounded-xl bg-[linear-gradient(90deg,#2f2328,#6a5260_45%,#2f2328)] shadow-lift"
          style={{ transform: "translateY(calc(var(--s0) * -34px))" }}
        >
          <span className="absolute inset-y-2 left-4 w-1.5 rounded-full bg-white/30" />
        </div>
      )}
      <div className="h-4 w-16 bg-[linear-gradient(90deg,#b98d6a,#f3dcc4_40%,#c99d78_70%,#e7c7a7)]" />
      <div className="relative h-72 w-64 overflow-hidden rounded-[2.2rem] border border-white/60 bg-[linear-gradient(135deg,rgba(255,255,255,0.7),rgba(236,200,214,0.55)_40%,rgba(210,160,185,0.65))] shadow-[inset_0_2px_0_rgba(255,255,255,0.7),0_40px_60px_-30px_rgba(110,60,80,0.45)]">
        <div className="absolute inset-3 rounded-[1.8rem] border border-white/45" />
        <div className="absolute inset-x-3 bottom-3 top-[36%] rounded-b-[1.8rem] rounded-t-md bg-gradient-to-b from-[#ebbfd0]/70 to-[#c98aa6]/85" />
        <div className="absolute inset-y-6 left-7 w-3 rounded-full bg-white/55 blur-[1px]" />
        <p className="absolute inset-x-0 top-[44%] text-center font-script text-5xl text-[#5a2f45]/85">
          Mai
        </p>
        <p className="absolute inset-x-0 top-[64%] text-center text-[8px] tracking-[0.5em] text-[#5a2f45]/70">
          EAU DE PARFUM
        </p>
      </div>
    </div>
  );
}

// Deterministic mist: a fan of droplets leaving the nozzle to the right
// Fixed pseudo-random (same on server and client) so the spray has no visible pattern
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const mist = Array.from({ length: 110 }, (_, k) => {
  const angle = ((-24 + rnd(k + 1) * 36) * Math.PI) / 180;
  const dist = 30 + Math.sqrt(rnd(k + 500)) * 400;
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, size: 2 + rnd(k + 900) * 8 };
});

/** Mist only: it leaves from the 3D bottle's nozzle (--nx/--ny written by Product3D). */
function Spritz() {
  return (
    <div className="absolute inset-0">
      <div className="absolute" style={{ left: "var(--nx, 30%)", top: "var(--ny, 40%)" }}>
        <div
          className="absolute -top-28 left-0 h-56 w-[26rem] origin-left rounded-[50%] bg-[radial-gradient(ellipse_at_20%_50%,rgba(255,255,255,0.9),rgba(248,220,232,0.5)_45%,transparent_72%)] blur-xl"
          style={{
            transform: "rotate(-8deg) scaleX(calc(0.1 + var(--s1) * 1.1))",
            opacity: "calc(min(1, var(--s1) * 3))",
          }}
        />
        {mist.map((d, k) => (
          <span
            key={k}
            className="absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#f4d3df_60%,rgba(230,170,195,0.4))]"
            style={{
              width: d.size,
              height: d.size,
              transform: `translate(calc(var(--s1) * ${d.x.toFixed(0)}px), calc(var(--s1) * ${d.y.toFixed(0)}px))`,
              opacity: "calc(min(1, var(--s1) * 5) * (1.1 - var(--s1) * 0.55))",
            }}
          />
        ))}
      </div>
    </div>
  );
}

const notes = [
  { note: "Top note", name: "Rose", color: "#f1b8c8" },
  { note: "Heart note", name: "Peony", color: "#e7a0b9" },
  { note: "Base note", name: "White musk", color: "#f4e6df" },
];

function ScentNotes() {
  return (
    <div className="relative size-[18rem] md:size-[24rem]">
      <div className="absolute inset-[12%] rounded-full border border-[#b98a72]/50" />
      <p className="absolute inset-0 grid place-items-center font-script text-6xl text-[#5a2f45]/80">
        Mai
      </p>
      <div className="absolute inset-0" style={{ transform: "rotate(calc(var(--s2) * 100deg))" }}>
        {notes.map((n, k) => {
          // sit each note exactly on the ring (radius 38% of the box), 120° apart
          const a = ((-90 + k * 120) * Math.PI) / 180;
          return (
            <div
              key={n.name}
              className="absolute"
              style={{
                left: `${50 + 38 * Math.cos(a)}%`,
                top: `${50 + 38 * Math.sin(a)}%`,
                transform: "translate(-50%, -50%) rotate(calc(var(--s2) * -100deg))",
              }}
            >
              <div
                className="grid size-20 place-items-center rounded-full text-center shadow-[0_20px_40px_-20px_rgba(110,60,80,0.5)] md:size-24"
                style={{
                  background: `radial-gradient(circle at 35% 30%, #fff, ${n.color} 70%)`,
                  scale: `clamp(0, calc(var(--s2) * 4 - ${k * 0.6}), 1)`,
                }}
              >
                <span>
                  <span className="block text-[9px] uppercase tracking-[0.25em] text-cocoa/60">
                    {n.note}
                  </span>
                  <span className="mt-1 block font-grotesk text-sm text-cocoa md:text-base">
                    {n.name}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= Makeup ================= */

function Lipstick() {
  return (
    <div className="relative flex scale-75 flex-col items-center md:scale-100">
      <div className="relative h-52 w-24 overflow-hidden">
        <div
          className="absolute inset-x-2 bottom-0 h-48 bg-[linear-gradient(90deg,#7e1832,#c8476a_38%,#e57c97_50%,#a62a4a_80%)] [clip-path:polygon(0_24%,100%_0,100%_100%,0_100%)]"
          style={{ transform: "translateY(calc((1 - var(--s0)) * 88%))" }}
        />
      </div>
      <div className="h-5 w-24 bg-[linear-gradient(90deg,#b98d6a,#fff3e6_40%,#c99d78_70%,#e7c7a7)]" />
      <div className="relative h-36 w-28 overflow-hidden bg-[linear-gradient(90deg,#a87c5c,#f3dcc4_35%,#fff3e6_45%,#c99d78_70%,#e7c7a7)]">
        <div
          className="absolute inset-0 opacity-70 mix-blend-soft-light"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.95) 8%, transparent 18%, rgba(0,0,0,0.5) 30%, transparent 42%)",
            backgroundSize: "200% 100%",
            backgroundPositionX: "calc(var(--s0) * -300%)",
          }}
        />
      </div>
      <div className="relative grid h-28 w-28 place-items-center rounded-b-md bg-[linear-gradient(90deg,#1f171b,#4a3540_45%,#1f171b)] shadow-lift">
        <span className="font-script text-4xl text-[#e3c3a6]">Mai</span>
      </div>
    </div>
  );
}

/** One drawn lipstick stroke (main colour + glossy highlight), revealed by --s1. */
function Stroke({
  viewBox,
  d,
  highlight,
  width,
  className,
}: {
  viewBox: string;
  d: string;
  highlight: string;
  width: number;
  className: string;
}) {
  const id = useId();
  const draw = { strokeDashoffset: "calc((1 - var(--s1)) * 1000)" };
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <linearGradient id={`${id}-l`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#9e2443" />
          <stop offset="0.5" stopColor="#c8476a" />
          <stop offset="1" stopColor="#d9637f" />
        </linearGradient>
      </defs>
      <path
        d={d}
        pathLength={1000}
        fill="none"
        stroke={`url(#${id}-l)`}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={1000}
        style={draw}
      />
      <path
        d={highlight}
        pathLength={1000}
        fill="none"
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={width / 9}
        strokeLinecap="round"
        strokeDasharray={1000}
        style={draw}
      />
    </svg>
  );
}

function Swatch() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_50%,#f8e4df,#efd2cb_75%)]">
      {/* desktop: sweeps across the left, beside the text */}
      <Stroke
        className="hidden size-full md:block"
        viewBox="0 0 1000 600"
        d="M-20 400 C 160 260, 380 460, 620 290"
        highlight="M0 375 C 170 245, 380 440, 610 268"
        width={96}
      />
      {/* phone: centred in the space below the text */}
      <Stroke
        className="size-full md:hidden"
        viewBox="0 0 400 800"
        d="M50 600 C 130 500, 250 680, 350 540"
        highlight="M62 582 C 138 488, 250 660, 342 524"
        width={64}
      />
    </div>
  );
}

const shades = ["#f3c4c6", "#e89ca8", "#cf6f82", "#b5526a", "#f0b9a2", "#d98b79"];

function Palette() {
  return (
    <div className="w-72 rounded-[1.6rem] bg-[linear-gradient(135deg,#2f2328,#4a3540)] p-5 shadow-[0_40px_60px_-30px_rgba(60,30,40,0.6)] md:w-80">
      <p className="mb-4 text-center font-script text-3xl text-[#e3c3a6]">Mai</p>
      <div className="grid grid-cols-3 gap-4">
        {shades.map((c, k) => (
          <span
            key={c}
            className="aspect-square rounded-full shadow-[inset_0_-6px_10px_rgba(0,0,0,0.18)]"
            style={{
              background: `radial-gradient(circle at 35% 30%, #fff8, ${c} 55%)`,
              scale: `clamp(0, calc(var(--s2) * 5 - ${(k * 0.45).toFixed(2)}), 1)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ================= Haircare ================= */

function OilBottle() {
  return (
    <div className="flex scale-75 flex-col items-center md:scale-100">
      <div
        className="flex flex-col items-center"
        style={{ transform: "translateY(calc(var(--s0) * 10px))" }}
      >
        <div className="relative h-6 w-24 rounded-md bg-[linear-gradient(90deg,#b98d6a,#fff3e6_40%,#c99d78_70%,#e7c7a7)]">
          <span className="absolute -right-6 top-1.5 h-2.5 w-7 rounded-r-full bg-[linear-gradient(180deg,#e7c7a7,#b98d6a)]" />
        </div>
        <div className="h-10 w-4 bg-[linear-gradient(90deg,#b98d6a,#fff3e6_45%,#c99d78)]" />
      </div>
      <div className="h-8 w-16 rounded-t-md bg-[linear-gradient(90deg,#b98d6a,#f3dcc4_40%,#c99d78_70%,#e7c7a7)]" />
      <div className="relative h-80 w-32 overflow-hidden rounded-[1.4rem] bg-[linear-gradient(90deg,#8a4b18,#d8954a_32%,#f6c98a_48%,#c27a33_78%,#8a4b18)] shadow-[0_40px_60px_-30px_rgba(110,60,20,0.55)]">
        <div className="absolute inset-y-6 left-5 w-2.5 rounded-full bg-white/45 blur-[1px]" />
        <div className="absolute inset-x-0 top-[38%] bg-[#fbf3ea]/90 py-4 text-center">
          <p className="font-script text-3xl text-cocoa">Mai</p>
          <p className="mt-1 text-[7px] tracking-[0.35em] text-cocoa/70">SILK REPAIR OIL</p>
        </div>
      </div>
    </div>
  );
}

const strand = (y: number, amp: number) =>
  `M-60 ${y} C 140 ${y - amp}, 300 ${y + amp}, 500 ${y} S 860 ${y - amp}, 1060 ${y}`;

function OilOnStrand() {
  const id = useId();
  const ys = [140, 185, 230, 270, 315, 360, 405, 450];
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_45%,#f6ecdf,#e7d3bb_80%)]">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="size-full">
        <defs>
          <linearGradient id={`${id}-h`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c99a62" />
            <stop offset="0.45" stopColor="#f3d6a8" />
            <stop offset="1" stopColor="#8e6438" />
          </linearGradient>
          <radialGradient id={`${id}-d`} cx="0.35" cy="0.3" r="0.7">
            <stop offset="0" stopColor="#fff6e0" />
            <stop offset="0.5" stopColor="#f2b75a" />
            <stop offset="1" stopColor="#b9731f" />
          </radialGradient>
        </defs>
        <g style={{ transform: "translateX(calc(var(--s1) * -40px))" }}>
          {ys.map((y, k) => (
            <path
              key={y}
              d={strand(y, 50 + (k % 3) * 12)}
              fill="none"
              stroke={`url(#${id}-h)`}
              strokeWidth={9 + (k % 3) * 3}
              strokeLinecap="round"
              opacity={0.85}
            />
          ))}
          <circle
            r={16}
            fill={`url(#${id}-d)`}
            style={{
              offsetPath: `path("${strand(270, 62)}")`,
              offsetDistance: "calc(15% + var(--s1) * 50%)",
            }}
          />
        </g>
      </svg>
    </div>
  );
}

const frizz = (y: number) => {
  let d = `M-40 ${y}`;
  for (let x = -40; x <= 1040; x += 20) d += ` L ${x} ${y + ((x / 20) % 2 === 0 ? -1 : 1) * 18}`;
  return d;
};

function FrizzToSmooth() {
  const ys = [150, 190, 230, 270, 310, 350, 390, 430, 470];
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_40%_45%,#f4e9db,#e2ccb1_80%)]">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="size-full">
        {ys.map((y, k) => (
          <g
            key={y}
            style={{
              transformOrigin: `500px ${y}px`,
              transform: `scaleY(calc(1 - var(--s2) * ${(0.92 - (k % 3) * 0.02).toFixed(2)}))`,
            }}
          >
            <path
              d={frizz(y)}
              fill="none"
              stroke="#9a6c42"
              strokeWidth={6}
              strokeLinejoin="round"
              opacity={0.75}
            />
          </g>
        ))}
        <rect
          x={0}
          y={260}
          width={1000}
          height={30}
          fill="#fff"
          style={{ opacity: "calc(var(--s2) * 0.45)" }}
        />
      </svg>
    </div>
  );
}

/* ================= Skincare ================= */

function CreamJar() {
  return (
    <div className="flex scale-75 flex-col items-center md:scale-100">
      <div
        className="relative h-16 w-[17rem] overflow-hidden rounded-t-2xl rounded-b-sm border-b-4 border-[#c99d78] bg-[repeating-linear-gradient(90deg,rgba(185,141,106,0.18)_0_1px,transparent_1px_5px),linear-gradient(90deg,#d8b48f,#f6e2cc_35%,#fff6ec_48%,#e2c19f_75%,#cfa47c)] shadow-lift"
        style={{
          transform: "translateY(calc(var(--s0) * -60px)) rotate(calc(var(--s0) * -4deg))",
        }}
      >
        <div
          className="absolute inset-0 opacity-70 mix-blend-soft-light"
          style={{
            backgroundImage:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.95) 8%, transparent 18%, rgba(0,0,0,0.5) 30%, transparent 42%)",
            backgroundSize: "200% 100%",
            backgroundPositionX: "calc(var(--s0) * -300%)",
          }}
        />
      </div>
      <div className="relative h-44 w-72 overflow-hidden rounded-b-[2.2rem] rounded-t-md bg-[linear-gradient(90deg,#e8c5bb,#f8e7e0_30%,#fdf1ec_45%,#efd0c6_75%,#dfb3a6)] shadow-[0_40px_60px_-30px_rgba(110,60,50,0.45)]">
        <div className="absolute inset-y-5 left-8 w-3 rounded-full bg-white/50 blur-[1px]" />
        <p className="absolute inset-x-0 top-[30%] text-center font-script text-5xl text-cocoa/85">
          Mai
        </p>
        <p className="absolute inset-x-0 top-[62%] text-center text-[8px] tracking-[0.5em] text-cocoa/70">
          CLOUD CREAM
        </p>
      </div>
    </div>
  );
}

// Archimedean spiral for the cream swirl (top view)
const swirl = (() => {
  let d = "";
  for (let t = 0; t <= 6 * Math.PI; t += 0.15) {
    const r = 6 + t * 7.5;
    d += `${d ? " L" : "M"} ${(150 + r * Math.cos(t)).toFixed(1)} ${(150 + r * Math.sin(t)).toFixed(1)}`;
  }
  return d;
})();

function CreamSwirl() {
  return (
    <div className="relative size-[20rem] rounded-full bg-[linear-gradient(135deg,#f6e2cc,#c99d78)] p-3 shadow-[0_40px_60px_-30px_rgba(110,60,50,0.5)] md:size-[26rem]">
      <div className="size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_40%_35%,#fffdfb,#f6e8e2_70%,#ead2c8)]">
        <svg
          viewBox="0 0 300 300"
          className="size-full"
          style={{ transform: "rotate(calc(var(--s1) * 60deg))" }}
        >
          <path
            d={swirl}
            pathLength={1000}
            fill="none"
            stroke="#e8cbbf"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={1000}
            style={{ strokeDashoffset: "calc((1 - var(--s1)) * 1000)" }}
          />
          <path
            d={swirl}
            pathLength={1000}
            fill="none"
            stroke="#fff"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={1000}
            transform="translate(-2 -2)"
            style={{ strokeDashoffset: "calc((1 - var(--s1)) * 1000)" }}
          />
        </svg>
      </div>
    </div>
  );
}

const dew = Array.from({ length: 28 }, (_, k) => ({
  left: (k * 37) % 100,
  top: 12 + ((k * 53) % 76),
  size: 10 + (k % 5) * 7,
}));

function DewySkin() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#f0cbbb,#dfa894_70%,#cf9480)]">
      <div className="bg-skin absolute inset-0 opacity-40 mix-blend-multiply" />
      {dew.map((d, k) => (
        <span
          key={k}
          className="absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,rgba(255,240,234,0.55)_45%,rgba(214,150,128,0.55)_80%)] shadow-[0_4px_6px_-2px_rgba(120,60,40,0.4)]"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            scale: `clamp(0, calc(var(--s2) * 4 - ${((k % 9) * 0.25).toFixed(2)}), 1)`,
          }}
        />
      ))}
    </div>
  );
}

/* ================= Stories per category ================= */

const stories: Record<CategorySlug, { bg: string; scenes: Scene[]; product: Product }> = {
  perfumes: {
    product: {
      kind: "perfume",
      fallback: <Flacon className="scale-75 md:scale-100" />,
      scenes: [0, 1],
    },
    bg: "linear-gradient(180deg,#f3e6ec,#ecdbe3)",
    scenes: [
      {
        eyebrow: "01 / The flacon",
        lines: ["A scent,", "worn like", "silk."],
        text: "Soft florals and musks, made to stay close to your skin.",
        visual: null,
        align: "left",
      },
      {
        eyebrow: "02 / The spritz",
        lines: ["One spritz.", "A soft bloom."],
        text: "A fine mist that settles like a whisper.",
        visual: <Spritz />,
        align: "right",
        full: true,
      },
      {
        eyebrow: "03 / The notes",
        lines: ["Rose,", "peony,", "white musk."],
        text: "Top, heart and base, unfolding through the day.",
        visual: <ScentNotes />,
        align: "right",
      },
    ],
  },
  makeup: {
    product: { kind: "lipstick", fallback: <Lipstick />, scenes: [0] },
    bg: "linear-gradient(180deg,#f6e6e4,#efd6d3)",
    scenes: [
      {
        eyebrow: "01 / The bullet",
        lines: ["Color,", "made to", "stay."],
        text: "Velvet lips, petal cheeks and soft-focus eyes.",
        visual: null,
        align: "left",
      },
      {
        eyebrow: "02 / The swipe",
        lines: ["One swipe.", "Pure pigment."],
        text: "Rich color that glides on in a single pass.",
        visual: <Swatch />,
        align: "right",
        full: true,
      },
      {
        eyebrow: "03 / The palette",
        lines: ["Shades", "for every", "you."],
        text: "Blush to berry, built to mix and match.",
        visual: <Palette />,
        align: "right",
      },
    ],
  },
  haircare: {
    product: { kind: "oil", fallback: <OilBottle />, scenes: [0] },
    bg: "linear-gradient(180deg,#f5ece0,#ecdfcd)",
    scenes: [
      {
        eyebrow: "01 / The oil",
        lines: ["Silk", "in every", "strand."],
        text: "Lightweight oils, masks and shampoos for soft, glossy hair.",
        visual: null,
        align: "left",
      },
      {
        eyebrow: "02 / The glide",
        lines: ["Weightless", "shine."],
        text: "A single drop travels from root to tip.",
        visual: <OilOnStrand />,
        align: "right",
        full: true,
      },
      {
        eyebrow: "03 / The finish",
        lines: ["From frizz", "to flow."],
        text: "Smooth, sealed and easy to style.",
        visual: <FrizzToSmooth />,
        align: "right",
        full: true,
      },
    ],
  },
  skincare: {
    product: { kind: "jar", fallback: <CreamJar />, scenes: [0] },
    bg: "linear-gradient(180deg,#f4e8e3,#efdfd8)",
    scenes: [
      {
        eyebrow: "01 / The jar",
        lines: ["Moisture,", "sealed", "in."],
        text: "Serums, creams and cleansers for calm, glowing skin.",
        visual: null,
        align: "left",
      },
      {
        eyebrow: "02 / The texture",
        lines: ["A cloud", "of cream."],
        text: "Whipped, weightless and melting on contact.",
        visual: <CreamSwirl />,
        align: "right",
      },
      {
        eyebrow: "03 / The glow",
        lines: ["Hydrated.", "Dewy.", "Yours."],
        text: "Skin that looks rested, plump and lit from within.",
        visual: <DewySkin />,
        align: "right",
        full: true,
      },
    ],
  },
};

/** A category page: scroll story + that category's products. */
export function CategoryPage({ slug, category, products }: { slug: CategorySlug; category: Category; products: CatalogProduct[] }) {
  const story = stories[slug];

  return (
    <>
      <CategoryStory
        label={`${category.name} story`}
        bg={story.bg}
        scenes={story.scenes}
        product={story.product}
      />
      <section className="container-page pt-20">
        <p className="text-[11px] uppercase tracking-[0.3em] text-cocoa/70"><Tr value={"The collection"}/></p>
        <h2 className="story-title mt-4 text-5xl md:text-6xl">
          <Tr value={category.name}/>
          <span className="block text-taupe"><Tr value={category.blurb}/></span>
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
