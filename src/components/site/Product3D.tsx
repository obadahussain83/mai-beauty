"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type * as T from "three";

/*
 * Real-time 3D product for the category stories (Three.js, loaded only on these pages).
 * Scroll progress is read from the enclosing story <section>'s inline `--p` (0..1).
 * For the perfume, the atomizer's screen position is written back as --nx/--ny so the
 * CSS mist in the next scene leaves exactly from the nozzle.
 */

export type ProductKind = "perfume" | "lipstick" | "oil" | "jar";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Three = typeof import("three");
type Built = {
  root: T.Group;
  height: number;
  /** widest extent, so wide products (the jar) also fit */
  width: number;
  /** scroll → model pose; returns layout hints */
  update: (p: number) => {
    side: number;
    rotY: number;
    tiltX?: number;
    tiltZ?: number;
    scale?: number;
  };
  nozzle?: T.Object3D;
};

async function labelTexture(
  THREE: Three,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 1024,
  h = 512,
) {
  await document.fonts.load('120px "Pinyon Script"').catch(() => undefined);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  font: string,
  color: string,
  x: number,
  y: number,
  spacing = 0,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx)
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${spacing}px`;
  ctx.fillText(s, x, y);
}

function materials(THREE: Three) {
  return {
    gold: new THREE.MeshPhysicalMaterial({
      color: "#e2b98f",
      metalness: 1,
      roughness: 0.22,
      clearcoat: 0.4,
    }),
    lacquer: new THREE.MeshPhysicalMaterial({
      color: "#1d1518",
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    glass: (color: string, attenuation: string, distance: number, roughness = 0.04) =>
      new THREE.MeshPhysicalMaterial({
        color,
        transmission: 1,
        thickness: 1.1,
        roughness,
        ior: 1.5,
        attenuationColor: new THREE.Color(attenuation),
        attenuationDistance: distance,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
  };
}

/** Curved label patch on the front of a cylinder of radius r. */
function frontPatch(THREE: Three, r: number, h: number, arc: number, map: T.Texture) {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 64, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6 }),
  );
}

async function buildPerfume(THREE: Three): Promise<Built> {
  const { RoundedBoxGeometry } =
    await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
  const m = materials(THREE);
  const root = new THREE.Group();

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(2.2, 2.5, 1.1, 6, 0.3),
    m.glass("#fbe3ec", "#e59ab9", 1.4),
  );
  body.position.y = 1.25;
  const juice = new THREE.Mesh(
    new RoundedBoxGeometry(1.86, 1.5, 0.78, 4, 0.22),
    new THREE.MeshPhysicalMaterial({
      color: "#e8a1bd",
      roughness: 0.2,
      transmission: 0.55,
      thickness: 0.6,
    }),
  );
  juice.position.y = 0.93;

  const tex = await labelTexture(THREE, (ctx, w, h) => {
    text(ctx, "Mai", '230px "Pinyon Script"', "#5a2f45", w / 2, h * 0.42);
    text(ctx, "EAU DE PARFUM", '500 34px "Inter Tight", sans-serif', "#5a2f45", w / 2, h * 0.8, 18);
  });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.85),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
  );
  label.position.set(0, 1.35, 0.556);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 48), m.gold);
  neck.position.y = 2.6;
  const atomizer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 48), m.gold);
  atomizer.position.y = 2.86;
  const nozzle = new THREE.Object3D();
  nozzle.position.set(0.24, 2.9, 0);

  // Cap pivots on the bottle axis so it can unscrew and lift away.
  const cap = new THREE.Group();
  const capMesh = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.95, 1.15, 4, 0.14), m.lacquer);
  capMesh.position.y = 0.475;
  cap.add(capMesh);
  cap.position.y = 2.6;

  root.add(body, juice, label, neck, atomizer, nozzle, cap);
  return {
    root,
    height: 3.6,
    width: 2.3,
    nozzle,
    update: (p) => {
      const twist = seg(p, 0.03, 0.2);
      const lift = easeInOut(seg(p, 0.16, 0.3));
      cap.rotation.y = twist * Math.PI * 2.5;
      cap.position.y = 2.6 + lift * 5;
      cap.visible = lift < 0.999;
      const move = easeInOut(seg(p, 0.28, 0.4)); // scene 2: bottle moves left to spray
      return {
        side: lerp(1, -1, move),
        rotY: -0.45 + p * 0.9,
        tiltZ: -0.06 * move,
        scale: lerp(1, 0.85, move),
      };
    },
  };
}

async function buildLipstick(THREE: Three): Promise<Built> {
  const m = materials(THREE);
  const root = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.3, 64), m.lacquer);
  base.position.y = 0.65;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.575, 0.575, 0.09, 64), m.gold);
  ring.position.y = 1.32;
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.25, 64), m.gold);
  sleeve.position.y = 1.97;

  // Bullet with the classic slanted tip
  const g = new THREE.CylinderGeometry(0.36, 0.36, 1.7, 64, 8);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.84) pos.setY(i, y - 0.3 + pos.getX(i) * 0.42);
  }
  g.computeVertexNormals();
  const bullet = new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({
      // tone mapping lifts colour, so the base is darker than the target berry red
      color: "#7a1029",
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      sheen: 0.25,
      sheenColor: new THREE.Color("#c4405f"),
    }),
  );

  const tex = await labelTexture(THREE, (ctx, w, h) => {
    text(ctx, "Mai", '260px "Pinyon Script"', "#e3c3a6", w / 2, h * 0.5);
  });
  const label = frontPatch(THREE, 0.565, 0.6, 1.3, tex);
  label.position.y = 0.7;

  root.add(base, ring, sleeve, bullet, label);
  return {
    root,
    height: 4,
    width: 1.2,
    update: (p) => {
      const rise = easeInOut(seg(p, 0.04, 0.27));
      bullet.position.y = lerp(1.55, 3.0, rise); // starts hidden inside the sleeve
      bullet.rotation.y = rise * Math.PI * 1.5; // turns as it twists up
      return { side: 1, rotY: -0.5 + p * 1.1, tiltX: 0.06 };
    },
  };
}

async function buildOil(THREE: Three): Promise<Built> {
  const { RoundedBoxGeometry } =
    await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
  const m = materials(THREE);
  const root = new THREE.Group();

  const profile = [
    [0, 0],
    [0.62, 0],
    [0.7, 0.06],
    [0.72, 0.2],
    [0.72, 2.35],
    [0.69, 2.58],
    [0.48, 2.84],
    [0.27, 2.95],
    [0.26, 3.1],
    [0, 3.1],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 96),
    m.glass("#f8cf8f", "#c8762c", 2.4),
  );

  const tex = await labelTexture(THREE, (ctx, w, h) => {
    ctx.fillStyle = "#fbf3ea";
    ctx.fillRect(0, 0, w, h);
    text(ctx, "Mai", '220px "Pinyon Script"', "#3b302c", w / 2, h * 0.4);
    text(
      ctx,
      "SILK REPAIR OIL",
      '500 34px "Inter Tight", sans-serif',
      "#3b302c",
      w / 2,
      h * 0.78,
      14,
    );
  });
  const label = frontPatch(THREE, 0.728, 1.05, 2.1, tex);
  label.position.y = 1.25;

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.36, 48), m.gold);
  collar.position.y = 3.15;
  const pump = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 24), m.gold);
  stem.position.y = 3.5;
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.22, 0.38, 3, 0.07), m.gold);
  head.position.y = 3.8;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 24), m.gold);
  spout.rotation.z = Math.PI / 2;
  spout.position.set(0.5, 3.82, 0);
  pump.add(stem, head, spout);

  root.add(body, label, collar, pump);
  return {
    root,
    height: 4.1,
    width: 1.5,
    update: (p) => {
      pump.position.y = -0.16 * Math.sin(Math.PI * seg(p, 0.14, 0.28)); // one press
      return { side: 1, rotY: -0.7 + seg(p, 0, 0.34) * 1.5, tiltX: 0.04 };
    },
  };
}

async function buildJar(THREE: Three): Promise<Built> {
  const m = materials(THREE);
  const root = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.38, 1.15, 96),
    m.glass("#f8dfd7", "#e6ad9c", 2.2, 0.3),
  );
  body.position.y = 0.575;
  const cream = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.24, 0.92, 96),
    new THREE.MeshStandardMaterial({ color: "#fbf3ee", roughness: 0.55 }),
  );
  cream.position.y = 0.56;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.26, 96, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: "#fdf7f3", roughness: 0.5 }),
  );
  dome.scale.y = 0.16;
  dome.position.y = 1.02;

  const tex = await labelTexture(THREE, (ctx, w, h) => {
    text(ctx, "Mai", '230px "Pinyon Script"', "#3b302c", w / 2, h * 0.42);
    text(ctx, "CLOUD CREAM", '500 34px "Inter Tight", sans-serif', "#3b302c", w / 2, h * 0.8, 18);
  });
  const label = frontPatch(THREE, 1.47, 0.62, 1.5, tex);
  label.position.y = 0.58;

  // Lid: ribbed gold band + champagne top with the script mark
  const lid = new THREE.Group();
  const ribs = await labelTexture(
    THREE,
    (ctx, w, h) => {
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = x % 16 === 0 ? "#f3dcc4" : "#c9a07a";
        ctx.fillRect(x, 0, 8, h);
      }
    },
    1024,
    64,
  );
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.46, 128),
    new THREE.MeshPhysicalMaterial({ map: ribs, metalness: 1, roughness: 0.28, color: "#ffffff" }),
  );
  band.position.y = 0.23;
  const topTex = await labelTexture(
    THREE,
    (ctx, w, h) => {
      ctx.fillStyle = "#f1dcc6";
      ctx.fillRect(0, 0, w, h);
      text(ctx, "Mai", '300px "Pinyon Script"', "#a77d5a", w / 2, h * 0.5);
    },
    1024,
    1024,
  );
  const top = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 96),
    new THREE.MeshPhysicalMaterial({ map: topTex, metalness: 0.85, roughness: 0.3 }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.461;
  lid.add(band, top);
  lid.position.y = 1.15;

  root.add(body, cream, dome, label, lid);
  return {
    root,
    height: 1.9,
    width: 3.1,
    update: (p) => {
      const twist = seg(p, 0.04, 0.18);
      const lift = easeInOut(seg(p, 0.15, 0.3));
      lid.rotation.y = twist * Math.PI * 2.5;
      lid.position.set(lift * 1.6, 1.15 + lift * 1.7, 0);
      lid.rotation.z = -lift * 0.55;
      return {
        side: 1,
        rotY: -0.35 + p * 0.5,
        tiltX: 0.18 + seg(p, 0, 0.34) * 0.32,
      };
    },
  };
}

const builders: Record<ProductKind, (t: Three) => Promise<Built>> = {
  perfume: buildPerfume,
  lipstick: buildLipstick,
  oil: buildOil,
  jar: buildJar,
};

export function Product3D({ kind, fallback }: { kind: ProductKind; fallback: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const section = canvas.closest("section");
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } =
        await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight("#fff4ec", 1.6);
      key.position.set(-3, 6, 5);
      scene.add(key, new THREE.AmbientLight("#ffe9e2", 0.25));

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.set(0, 1.4, 10);
      camera.lookAt(0, 1.4, 0);

      const built = await builders[kind](THREE);
      if (disposed) return;
      const stage = new THREE.Group(); // placement on screen
      const pose = new THREE.Group(); // scroll-driven rotation
      pose.add(built.root);
      stage.add(pose);

      // Soft contact shadow under the product
      const sc = document.createElement("canvas");
      sc.width = sc.height = 256;
      const sctx = sc.getContext("2d")!;
      const grad = sctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, "rgba(90,50,40,0.45)");
      grad.addColorStop(1, "rgba(90,50,40,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 256, 256);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 1.6),
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(sc),
          transparent: true,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.005;
      stage.add(shadow);
      scene.add(stage);

      let w = 0;
      let h = 0;
      let lastP = -1;
      const resize = () => {
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        lastP = -1;
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      const v = new THREE.Vector3();
      let raf = 0;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const p = Number(section?.style.getPropertyValue("--p") || 0);
        if (p === lastP) return; // render only when the scroll position changed
        lastP = p;

        const look = built.update(p);
        const halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
        const halfW = halfH * camera.aspect;
        const wide = camera.aspect > 1.05;
        // Phone: the product lives in the band between the text (top ~46%) and the
        // "Scroll to discover" bar (bottom ~10%); the base sits at 1.4-0.7·halfH so tilted products clear the bar.
        const fit = Math.min(
          ((wide ? 1.25 : 0.72) * halfH) / built.height,
          ((wide ? 0.6 : 1.45) * halfW) / built.width,
        );
        const s = Math.min(1.15, fit) * (look.scale ?? 1);
        stage.scale.setScalar(s);
        // desktop: beside the text; phone: below the text
        stage.position.x = wide ? look.side * halfW * 0.32 : 0;
        stage.position.y = wide ? 1.4 - (built.height * s) / 2 - 0.15 : 1.4 - halfH * 0.7;
        pose.rotation.set(look.tiltX ?? 0, look.rotY, look.tiltZ ?? 0);

        renderer.render(scene, camera);

        if (built.nozzle && section) {
          built.nozzle.getWorldPosition(v).project(camera);
          section.style.setProperty("--nx", `${((v.x + 1) / 2) * w}px`);
          section.style.setProperty("--ny", `${((1 - v.y) / 2) * h}px`);
        }
      };
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        scene.traverse((o) => {
          const mesh = o as T.Mesh;
          mesh.geometry?.dispose();
          const mat = mesh.material as T.Material | T.Material[] | undefined;
          (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => {
            Object.values(mm).forEach(
              (val) => (val as T.Texture)?.isTexture && (val as T.Texture).dispose(),
            );
            mm.dispose();
          });
        });
        pmrem.dispose();
        renderer.dispose();
      };
    })().catch(() => setFailed(true));

    return () => {
      disposed = true;
      cleanup();
    };
  }, [kind]);

  if (failed)
    return (
      <div className="absolute inset-0 flex items-end justify-center pb-24 md:items-center md:pb-0 md:pl-[38%] md:pt-24">
        {fallback}
      </div>
    );
  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
}
