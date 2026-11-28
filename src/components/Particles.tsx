import { useEffect, useRef } from "react";
import type { FX } from "../art";

interface Cfg {
  n: number;
  colors: string[];
  vx: [number, number];
  vy: [number, number];
  r: [number, number];
  a: [number, number];
  wob: number;
  streak: number;
}

// The weather of each place: what hangs in the air while the simulacron speaks.
const CFG: Record<FX, Cfg> = {
  motes: { n: 55, colors: ["#cfe1ff", "#9fc4ff", "#ffffff"], vx: [-0.1, 0.1], vy: [-0.25, -0.04], r: [0.6, 1.8], a: [0.2, 0.7], wob: 0.4, streak: 0 },
  wind: { n: 70, colors: ["#e8f0ff"], vx: [2.2, 4.5], vy: [0.2, 0.8], r: [0.5, 1.3], a: [0.15, 0.5], wob: 0.15, streak: 7 },
  salt: { n: 70, colors: ["#fff7ee", "#ffe4e0"], vx: [0.25, 0.7], vy: [-0.05, 0.1], r: [0.5, 1.6], a: [0.15, 0.6], wob: 0.25, streak: 0 },
  embers: { n: 48, colors: ["#ffb35a", "#ff8a3a", "#ffd08a"], vx: [-0.15, 0.3], vy: [-0.7, -0.2], r: [0.7, 2.0], a: [0.3, 0.9], wob: 0.6, streak: 0 },
  backward: { n: 90, colors: ["#c9ffe2", "#ffd9a8", "#9fe6c3"], vx: [-1.4, -0.4], vy: [-0.35, -0.05], r: [0.5, 1.6], a: [0.2, 0.75], wob: 0.2, streak: 5 },
  mist: { n: 34, colors: ["#dfe9f5", "#ffffff"], vx: [0.1, 0.35], vy: [-0.04, 0.04], r: [18, 44], a: [0.03, 0.08], wob: 0.1, streak: 0 },
  bubbles: { n: 40, colors: ["#d7fff6", "#ffffff", "#ffe9a8"], vx: [-0.1, 0.1], vy: [-0.5, -0.12], r: [1, 3.2], a: [0.2, 0.6], wob: 0.5, streak: 0 },
  drips: { n: 28, colors: ["#d6f3ff", "#f3fff8"], vx: [-0.02, 0.02], vy: [1.4, 2.8], r: [0.8, 1.6], a: [0.2, 0.6], wob: 0, streak: 6 },
  redsparks: { n: 55, colors: ["#ff7a66", "#ffb3a0", "#ffffff"], vx: [-0.4, 0.4], vy: [-0.5, -0.1], r: [0.6, 1.8], a: [0.25, 0.85], wob: 0.4, streak: 2 },
  bluesparks: { n: 70, colors: ["#9fc6ff", "#e8f2ff", "#c3a8ff"], vx: [-0.5, 0.5], vy: [-0.6, -0.1], r: [0.6, 1.7], a: [0.3, 0.9], wob: 0.5, streak: 3 },
  petals: { n: 55, colors: ["#ff6b6b", "#ffd36b", "#b58bff", "#6bd5ff"], vx: [0.2, 0.9], vy: [0.1, 0.5], r: [1.2, 2.8], a: [0.35, 0.85], wob: 0.8, streak: 0 },
  foam: { n: 80, colors: ["#ffffff", "#d6f3ff"], vx: [-0.4, 0.4], vy: [-0.7, -0.1], r: [0.8, 2.4], a: [0.2, 0.6], wob: 0.5, streak: 0 },
  gold: { n: 80, colors: ["#ffe9a8", "#ffffff", "#bfeeff"], vx: [-0.15, 0.15], vy: [-0.7, -0.15], r: [0.8, 2.8], a: [0.25, 0.8], wob: 0.6, streak: 0 },
};

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  ph: number;
  c: string;
}

export default function Particles({ fx, className }: { fx: FX; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const cfg = CFG[fx];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let ps: P[] = [];
    const rnd = (r: [number, number]) => r[0] + Math.random() * (r[1] - r[0]);

    const make = (): P => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: rnd(cfg.vx),
      vy: rnd(cfg.vy),
      r: rnd(cfg.r),
      a: rnd(cfg.a),
      ph: Math.random() * Math.PI * 2,
      c: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
    });

    const init = () => {
      const scale = Math.max(0.5, Math.min(1.6, (w * h) / (1200 * 700)));
      ps = Array.from({ length: Math.round(cfg.n * scale) }, make);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        const flick = 0.65 + 0.35 * Math.sin(t * 0.0011 + p.ph);
        const alpha = p.a * flick;
        if (cfg.streak > 0) {
          ctx.strokeStyle = p.c;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = Math.max(0.5, p.r);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * cfg.streak, p.y - p.vy * cfg.streak);
          ctx.stroke();
        } else if (p.r > 8) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, p.c);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.globalAlpha = alpha;
          ctx.fillStyle = g;
          ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      for (const p of ps) {
        p.x += p.vx + Math.sin(t * 0.0008 + p.ph) * cfg.wob * 0.35;
        p.y += p.vy;
        const m = p.r + 24;
        if (p.x > w + m) {
          p.x = -m;
          p.y = Math.random() * h;
        } else if (p.x < -m) {
          p.x = w + m;
          p.y = Math.random() * h;
        }
        if (p.y < -m) {
          p.y = h + m;
          p.x = Math.random() * w;
        } else if (p.y > h + m) {
          p.y = -m;
          p.x = Math.random() * w;
        }
      }
      draw(t);
      raf = requestAnimationFrame(step);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    if (reduce) draw(0);
    else raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [fx]);

  return <canvas ref={ref} className={className ?? "pointer-events-none absolute inset-0 h-full w-full"} />;
}
