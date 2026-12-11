"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { HANDBOOK_URL } from "@/data/handbook-preview";
import AskAiButton from "./AskAiButton";
import ResearcherCount from "./ResearcherCount";
import { useHydrationSafeReducedMotion } from "./ui/use-hydration-safe-reduced-motion";
import styles from "./ResearchLanding.module.css";

const MYSSP_URL = "https://myssp.myresearchguide.org/";
const DISCORD_URL = "https://discord.gg/V5mRRsa2QS";
const COMMUNITY_FORM_URL = "https://forms.gle/SWL2CsYJRbrVyKWe6";

const HANDBOOK_FEATURES = [
  {
    id: "start",
    title: "Find your starting point",
    description:
      "Explore ways to start researching, from an independent project to joining a lab. Learn how to approach a potential mentor.",
  },
  {
    id: "topic",
    title: "Turn a question into a project",
    description:
      "Find a research question and plan a method that fits your time, equipment and budget.",
  },
  {
    id: "write",
    title: "Write it. Share it.",
    description:
      "Write a clear proposal, understand papers and peer review, and get started with LaTeX.",
  },
  {
    id: "people",
    title: "Learn from people doing the work",
    description:
      "Read Malaysian researchers' stories and find STEM programmes, competitions and opportunities.",
  },
] as const;

const DESTINATIONS = [
  {
    href: MYSSP_URL,
    external: true,
    title: "Programme",
    copy: "Research mentorship for pre-university students.",
  },
  {
    href: HANDBOOK_URL,
    external: true,
    title: "Handbook",
    copy: "A practical guide to your first research project.",
  },
  {
    href: "/researchers",
    external: false,
    title: "Researchers",
    copy: "Meet Malaysians doing research around the world.",
  },
  {
    href: DISCORD_URL,
    external: true,
    title: "Community",
    copy: "Ask questions. Find people who share your curiosity.",
  },
] as const;

type Node = { x: number; y: number };
type Bond = [number, number];

function grapheneSheet(cols: number, rows: number, bond: number): Node[] {
  const nodes: Node[] = [];
  const dx = bond * 1.7320508075688772;
  const dy = bond * 1.5;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col - cols / 2) * dx + (row % 2 ? dx / 2 : 0);
      const y = (row - rows / 2) * dy;
      nodes.push({ x, y });
      nodes.push({ x, y: y + bond });
    }
  }
  nodes.sort((left, right) => left.y - right.y || left.x - right.x);
  return nodes;
}

function grapheneBonds(nodes: Node[], bond: number): Bond[] {
  const limit = bond * 1.12;
  const limitSq = limit * limit;
  const bonds: Bond[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dy = b.y - a.y;
      if (dy > limit) break;
      const dx = b.x - a.x;
      if (dx * dx + dy * dy <= limitSq) bonds.push([i, j]);
    }
  }
  return bonds;
}

const DESKTOP_NODES = grapheneSheet(16, 11, 38);
const DESKTOP_BONDS = grapheneBonds(DESKTOP_NODES, 38);
const MOBILE_NODES = grapheneSheet(9, 8, 36);
const MOBILE_BONDS = grapheneBonds(MOBILE_NODES, 36);

function Field({
  animate,
  paused,
}: {
  animate: boolean;
  paused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let lastPaint = 0;
    let visible = false;

    const paint = () => {
      const mobile = width < 720;
      const nodes = mobile ? MOBILE_NODES : DESKTOP_NODES;
      const bonds = mobile ? MOBILE_BONDS : DESKTOP_BONDS;
      const t = timeRef.current;
      const yaw = t * 0.11;
      const pitch = 0.62 + mouse.current.y * 0.22;
      const roll = mouse.current.x * 0.28;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const scale = mobile
        ? Math.min(width * 0.072, 34)
        : Math.min(width * 0.038, 42);
      const originX = width * (mobile ? 0.5 : 0.68);
      const originY = height * (mobile ? 0.76 : 0.5);
      const probeX = Math.sin(t * 0.35) * 220;
      const probeY = Math.cos(t * 0.27) * 110;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const projected = nodes.map((node) => {
        const wave = Math.sin(node.x * 0.012 + node.y * 0.018 + t * 0.7) * 26;
        const x1 = node.x * cy - wave * sy;
        const z1 = node.x * sy + wave * cy;
        const y2 = node.y * cx - z1 * sx;
        const z2 = node.y * sx + z1 * cx;
        const x3 = x1 * cr - y2 * sr;
        const y3 = x1 * sr + y2 * cr;
        const depth = 1 / (1.55 - z2 * 0.0014);
        const px = originX + x3 * scale * 0.042 * depth;
        const py = originY + y3 * scale * 0.042 * depth;
        const dx = node.x - probeX;
        const dy = node.y - probeY;
        const heat = Math.exp(-(dx * dx + dy * dy) / 28000);
        return { px, py, depth, heat };
      });

      ctx.lineWidth = mobile ? 0.7 : 0.9;
      for (const [i, j] of bonds) {
        const a = projected[i];
        const b = projected[j];
        const heat = Math.max(a.heat, b.heat);
        ctx.strokeStyle =
          heat > 0.18
            ? `rgba(255, 255, 255, ${0.12 + heat * 0.55})`
            : `rgba(214, 214, 214, ${0.06 + (a.depth + b.depth - 1.2) * 0.08})`;
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
      }

      for (const p of projected) {
        const highlighted = p.heat > 0.12;
        ctx.fillStyle = highlighted
          ? `rgba(255, 255, 255, ${0.35 + p.heat * 0.65})`
          : `rgba(230, 230, 230, ${0.18 + p.depth * 0.28})`;
        const size = (highlighted ? 2.4 : 1.35) * p.depth;
        ctx.fillRect(p.px, p.py, size, size);
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = now - lastPaint;
      if (elapsed < 1000 / 24) return;
      if (animate) {
        timeRef.current += Math.min(elapsed, 64) / 1000;
        mouse.current.x += (mouse.current.tx - mouse.current.x) * 0.06;
        mouse.current.y += (mouse.current.ty - mouse.current.y) * 0.06;
      }
      lastPaint = now;
      paint();
    };

    const syncPlayback = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (animate && visible && !document.hidden) {
        lastPaint = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        paint();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      paint();
    };

    const onMove = (event: PointerEvent) => {
      if (paused) return;
      const rect = canvas.getBoundingClientRect();
      mouse.current.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };

    const onLeave = () => {
      mouse.current.tx = 0;
      mouse.current.ty = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });

    resizeObserver.observe(canvas);
    observer.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", syncPlayback);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [animate, paused]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}

function DiscordMark() {
  return (
    <svg viewBox="0 0 256 199" width="18" height="14" fill="currentColor" aria-hidden="true">
      <path d="M216.856 16.597A208.502 208.502 0 0 0 164.042 0c-2.275 4.113-4.933 9.645-6.766 14.046-19.692-2.961-39.203-2.961-58.533 0-1.832-4.4-4.55-9.933-6.846-14.046a207.809 207.809 0 0 0-52.855 16.638C5.618 67.147-3.443 116.4 1.087 164.956c22.169 16.555 43.653 26.612 64.775 33.193A161.094 161.094 0 0 0 79.735 175.3a136.413 136.413 0 0 1-21.846-10.632 108.636 108.636 0 0 0 5.356-4.237c42.122 19.702 87.89 19.702 129.51 0a131.66 131.66 0 0 0 5.355 4.237 136.07 136.07 0 0 1-21.886 10.653c4.006 8.02 8.638 15.67 13.873 22.848 21.142-6.58 42.646-16.637 64.815-33.213 5.316-56.288-9.08-105.09-38.056-148.36ZM85.474 135.095c-12.645 0-23.015-11.805-23.015-26.18s10.149-26.2 23.015-26.2c12.867 0 23.236 11.804 23.015 26.2.02 14.375-10.148 26.18-23.015 26.18Zm85.051 0c-12.645 0-23.014-11.805-23.014-26.18s10.148-26.2 23.014-26.2c12.867 0 23.236 11.804 23.015 26.2 0 14.375-10.148 26.18-23.015 26.18Z" />
    </svg>
  );
}

export default function ResearchLanding() {
  const reduceMotion = useHydrationSafeReducedMotion();
  const [paused, setPaused] = useState(false);

  const animate = !paused && !reduceMotion;
  const toggle = useCallback(() => setPaused((value) => !value), []);

  return (
    <div className={styles.landing}>
      <section className={styles.hero} aria-labelledby="research-hero-title">
        <div
          id="research-field"
          className={styles.visual}
          aria-hidden="true"
        >
          <Field animate={animate} paused={paused || reduceMotion} />
        </div>
        <div className={styles.shade} aria-hidden="true" />

        <div className={styles.heroCopy}>
          <h1
            id="research-hero-title"
            className={styles.title}
          >
            <span>Your start in</span>
            <span>STEM research.</span>
          </h1>
          <p className={styles.lede}>
            Free guides, research mentorship and a community for Malaysian
            students. Start with a question. See where it takes you.
          </p>
          <div className={styles.actions}>
            <a
              href={MYSSP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primary}
            >
              Explore MYSSP <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a
              href={HANDBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondary}
            >
              Read the handbook <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.ask}>
            <AskAiButton />
          </div>
        </div>

        {reduceMotion ? null : (
          <button
            type="button"
            className={styles.pause}
            onClick={toggle}
            aria-pressed={paused}
            aria-controls="research-field"
          >
            {paused ? (
              <Play size={12} aria-hidden="true" />
            ) : (
              <Pause size={12} aria-hidden="true" />
            )}
            {paused ? "Play visual" : "Pause visual"}
          </button>
        )}
      </section>

      <nav className={styles.index} aria-label="Start here">
        {DESTINATIONS.map((item) => {
          const body = (
            <>
              <span className={styles.indexBody}>
                <span className={styles.indexTitle}>
                  {item.title}
                  <ArrowUpRight size={22} aria-hidden="true" />
                </span>
                <span className={styles.indexCopy}>{item.copy}</span>
              </span>
            </>
          );
          return item.external ? (
            <a
              key={item.title}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.indexLink}
            >
              {body}
            </a>
          ) : (
            <Link key={item.title} href={item.href} className={styles.indexLink}>
              {body}
            </Link>
          );
        })}
      </nav>

      <section
        id="myssp"
        className={styles.section}
        aria-labelledby="myssp-heading"
      >
        <h2
          id="myssp-heading"
          className={styles.heading}
        >
          Research with a mentor.
        </h2>
        <div className={styles.split}>
          <p className={styles.lead}>
            The Malaysia Science Scholar’s Programme (MYSSP)
          </p>
          <div>
            <p className={styles.body}>
              Eight weeks of free STEM research mentorship for pre-university
              students, with researchers from Cambridge, NUS, Warwick and more.
            </p>
            <a
              className={styles.primary}
              href={MYSSP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore MYSSP <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section
        id="handbook"
        className={styles.section}
        aria-labelledby="handbook-heading"
      >
        <h2
          id="handbook-heading"
          className={styles.heading}
        >
          A guide to getting started.
        </h2>
        <div className={styles.split}>
          <div>
            <p className={styles.lead}>The MYResearchGuide Handbook</p>
            <p className={styles.body}>
              From choosing a question to sharing your findings. Written by
              student researchers and reviewed by more than 10 experienced
              Malaysian researchers.
            </p>
          </div>
          <ul className={styles.chapters} role="list">
            {HANDBOOK_FEATURES.map((item) => (
              <li key={item.id}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.stills} aria-hidden="true">
          {HANDBOOK_FEATURES.map((item) => (
            <Image
              key={item.id}
              src={`/media/handbook/${item.id}.webp`}
              alt=""
              width={760}
              height={560}
              sizes="(max-width: 700px) 50vw, 22vw"
              className={styles.still}
            />
          ))}
        </div>
        <a
          className={styles.primary}
          href={HANDBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Browse the full handbook <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </section>

      <section
        id="community-invitation"
        className={styles.section}
        aria-labelledby="community-heading"
      >
        <h2
          id="community-heading"
          className={styles.heading}
        >
          You don&apos;t have to start alone.
        </h2>
        <p className={styles.lead}>
          Learn alongside Malaysian researchers around the world.
        </p>
        <div className={styles.stat}>
          <ResearcherCount />
          <p>
            Malaysian researchers
            <span>
              from top institutions and research labs around the world.
            </span>
          </p>
        </div>
        <h3 id="community-invitation-heading" className={styles.invite}>
          Find your people.
        </h3>
        <p className={styles.body}>
          Share a question, meet a researcher or join the conversation.
        </p>
        <div className={styles.actions}>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primary}
          >
            <DiscordMark />
            Join our Discord <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a
            href={COMMUNITY_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondary}
          >
            Join our community <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link href="/researchers" className={styles.secondary}>
            Meet our researchers <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
