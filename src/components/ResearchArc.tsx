"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { HANDBOOK_URL } from "@/data/handbook-preview";
import MysspLink from "./MysspLink";
import { useHydrationSafeReducedMotion } from "./ui/use-hydration-safe-reduced-motion";
import styles from "./ScienceHero.module.css";

const paths = [
  ["Community", "Join the conversation on Discord", "#community-invitation"],
  ["Meet researchers", "Explore our Malaysian research network", "/researchers"],
  ["Handbook", "Find a topic and plan your first project", HANDBOOK_URL],
  ["Malaysia Science Scholar’s Programme", "Explore eight weeks of mentored research", null],
] as const;

function arcHeight(x: number) {
  const u = 2 * x - 1;
  return 0.255 + 0.62 * u * u;
}

// Stable positions keep the same stream when the viewport changes.
function makeGrains() {
  let seed = 19;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return Array.from({ length: 7200 }, () => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(-2 * Math.log(1 - random()));
    return {
      x: random(),
      y: radius * Math.sin(angle),
      speed: 0.018 + random() * 0.026,
      light: random() ** 2,
      phase: random() * Math.PI * 2,
    };
  });
}

export default function ResearchArc() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const active = useRef(-1);
  const reduced = useHydrationSafeReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const grains = makeGrains();
    const pages = new Image();
    const highlights = paths.map(() => 0);
    let width = 0;
    let height = 0;
    let timer = 0;
    let elapsed = 0;
    let last = 0;
    let visible = false;

    function draw(context: CanvasRenderingContext2D) {
      context.clearRect(0, 0, width, height);
      const scale = Math.min(1.15, Math.max(0.65, width / 1180));
      const count = Math.min(grains.length, Math.floor(width * 6));
      const t = elapsed / 1000;
      // Unveil the papers and particles together, from Community to MYSSP.
      const front = reduced ? 1.3 : 1.3 * Math.min(1, t / 1.05);
      const lift = Math.sin(t * 0.44) * 0.009;
      context.fillStyle = "#f1f4ff";

      // A diffuse cloud at the first link converges to a fine strand at MYSSP.
      for (let i = 0; i < count; i++) {
        const g = grains[i];
        const x = (g.x + t * g.speed) % 1;
        if (x >= front) continue;
        const arch = arcHeight(x) + lift;
        const wave = Math.sin(x * 10 - t * 0.56 + g.phase);
        const spread = 0.004 + 0.16 * (1 - x) ** 2;
        const y = arch + spread * (g.y + 0.35 * wave);
        const fade = Math.min(1, (front - x) / 0.3, x * 9, (1 - x) * 8, (0.735 - y) * 9);
        if (fade <= 0) continue;
        const column = x * paths.length;
        const index = Math.floor(column);
        const glow = highlights[index];
        const focus = glow ? glow * Math.sin((column - index) * Math.PI) : 0;
        const size = scale * (0.65 + (1 - x) * (0.54 + g.light * 1.65) + focus * 0.36);
        context.globalAlpha = fade * (0.14 + 0.68 * g.light + focus * 0.18) * (0.86 + 0.14 * wave);
        context.fillRect(x * width, y * height, size, size);
      }

      // The foreground pages travel at a common speed to preserve spacing.
      // The sprite contains four CC0 PLOS front pages, documented in graphics/README.md.
      if (pages.complete && pages.naturalWidth) {
        const total = Math.min(96, Math.round(width / 13));
        for (let i = 0; i < total; i++) {
          const g = grains[i];
          const x = ((i + g.x * 0.48) / total + t * 0.034) % 1;
          if (x > 0.69) continue;
          const wave = Math.sin(g.phase + t * 0.8);
          const y = arcHeight(x) + lift + 0.21 * (1 - x) ** 2 * (g.y + wave * 0.28);
          const fade = Math.min(1, (front - x) / 0.3, x * 9, (0.69 - x) * 6, (0.73 - y) * 10, y * 8);
          if (fade <= 0) continue;
          const size = scale * (8 + 26 * g.light) * (1 - x) ** 2;
          context.save();
          context.translate(x * width, y * height);
          context.rotate((g.x - 0.5) * 1.15 + wave * 0.24);
          context.globalAlpha = fade * (0.4 + g.light * 0.55);
          context.drawImage(pages, (i % 4) * 96, 0, 96, 132,
            -size / 2, -size * 0.6875, size, size * 1.375);
          context.restore();
        }
      }
      context.globalAlpha = 1;
    }

    pages.onload = () => draw(ctx);
    pages.src = "/graphics/research-pages.webp";

    function resize() {
      if (!canvas || !ctx) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(ctx);
    }

    function frame(now: number) {
      if (now - last >= 15 && ctx) {
        const delta = Math.min(now - last, 64);
        elapsed += delta;
        const ease = 1 - Math.exp(-delta / 165);
        for (let i = 0; i < paths.length; i++) {
          highlights[i] += ((active.current === i ? 1 : 0) - highlights[i]) * ease;
          if (highlights[i] < 0.0001) highlights[i] = 0;
        }
        last = now;
        draw(ctx);
      }
      timer = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(timer);
      if (!reduced && visible && !document.hidden) {
        last = performance.now();
        timer = requestAnimationFrame(frame);
      }
    }
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    view.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      pages.onload = null;
      observer.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(timer);
    };
  }, [reduced]);

  return (
    <nav className={styles.paths} aria-label="Explore MYResearchGuide">
      <canvas className={styles.arc} ref={canvasRef} aria-hidden="true" />
      {paths.map(([name, detail, href], index) => {
        const highlight = {
          onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType !== "touch") active.current = index; },
          onPointerLeave: () => { active.current = -1; },
          onFocus: () => { active.current = index; },
          onBlur: () => { active.current = -1; },
        };
        const label = (
          <>
            <div className={styles.step}>
              <span className="sr-only">Step </span>
              {String(index + 1).padStart(2, "0")}
            </div>
            <span><span className={styles.pathName}>{name}</span></span>
            <small>{detail}</small>
          </>
        );
        if (!href) return <MysspLink key={name} {...highlight}>{label}</MysspLink>;
        if (href.startsWith("/")) return <Link key={name} href={href} {...highlight}>{label}</Link>;
        const external = href.startsWith("https://");
        return (
          <a key={name} href={href} {...highlight}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
          >
            {label}
          </a>
        );
      })}
    </nav>
  );
}
