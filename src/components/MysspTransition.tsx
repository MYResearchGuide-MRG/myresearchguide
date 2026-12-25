"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown, Menu, Pause } from "lucide-react";
import { MYSSP_URL } from "@/data/myssp";
import styles from "./MysspTransition.module.css";

// The sites have different origins, so the browser can't pair their elements.
// Measure the landing layout here and move both versions along the same path.
function morph(scene: HTMLElement, animations: Animation[]) {
  const timing = { duration: 820, easing: "cubic-bezier(.35,0,.16,1)", fill: "both" } as const;
  scene.querySelectorAll<HTMLElement>("[data-target]").forEach((next, index) => {
    const prev = document.querySelector<HTMLElement>(`[data-morph="${next.dataset.target}"]`);
    const start = prev?.getBoundingClientRect();
    const end = next.getBoundingClientRect();
    const action = next.dataset.target === "student" || next.dataset.target === "mentor";
    const delay = action ? 160 : index * 18;
    if (prev && start?.width && end.width) {
      const x = end.left - start.left + (end.width - start.width) / 2;
      const y = end.top - start.top + (end.height - start.height) / 2;
      // Separate the rows before sliding the side-by-side buttons together.
      const stack = action && Math.abs(x) > 20;
      const scale = action ? end.width / start.width : 1;
      animations.push(
        prev.animate([
          { transform: "none" },
          ...(stack ? [{ transform: `translateY(${y}px)`, offset: .42 }] : []),
          { transform: `translate(${x}px,${y}px) scaleX(${scale})` },
        ], { ...timing, delay }),
        next.animate([
          { transform: `translate(${-x}px,${-y}px) scaleX(${1 / scale})` },
          ...(stack ? [{ transform: `translateX(${-x}px) scaleX(${1 / scale})`, offset: .42 }] : []),
          { transform: "none" },
        ], { ...timing, delay }),
      );
    }
    const blend = { duration: 205, delay: 150 + delay, fill: "both" } as const;
    if (prev) animations.push(prev.animate([{ opacity: 1 }, { opacity: 0 }], blend));
    animations.push(next.animate([{ opacity: 0 }, { opacity: getComputedStyle(next).opacity }], blend));
  });
  scene.querySelectorAll("i").forEach((letter) => {
    animations.push(letter.animate([{ transform: "translateY(.3em)", opacity: .25 }, { transform: "none", opacity: 1 }],
      { ...timing, duration: 310, delay: 230 + Math.random() * 310 }));
  });
  return scene.firstElementChild!.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, duration: 1080 });
}

export default function MysspTransition() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = scene.current!;
    const animations: Animation[] = [];
    let resetTimer: number;
    function reset() {
      window.clearTimeout(resetTimer);
      panel.hidden = true;
      animations.splice(0).forEach((animation) => animation.cancel());
    }
    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link || link.href !== MYSSP_URL || !link.matches('[data-morph="student"]') || !panel.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (!panel.hidden) return;
      panel.hidden = false;
      const film = morph(panel, animations);
      animations.push(film);
      film.onfinish = () => {
        resetTimer = window.setTimeout(reset, 5000);
        window.location.assign(link.href);
      };
    }
    document.addEventListener("click", follow);
    window.addEventListener("pageshow", reset);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("pageshow", reset);
      reset();
    };
  }, []);

  return (
    <div hidden aria-hidden="true" ref={scene} className={styles.scene}>
      <div className={styles.film} />
      <div className={styles.bar}>
        <div data-target="brand" className={styles.brand} />
        <div className={styles.links}>
          {["Projects", "Demo Day", "Project Archive", "Resources"].map((label, i) => (
            <span data-target={`nav-${i}`} key={label}>{label}{i === 1 && <ChevronDown size={14} />}</span>
          ))}
        </div>
        <div data-target="account" className={styles.account}><span>Sign in <ArrowUpRight size={15} /></span><Menu size={22} /></div>
      </div>
      <div className={styles.copy}>
        {["Do real research", "before university."].map((line, i) => (
          <div data-target={i ? "second" : "first"} key={line} className={styles.line}>
            {Array.from(line, (letter, j) => letter === " " ? " " : <i key={j}>{letter}</i>)}
          </div>
        ))}
        <div data-target="description" className={styles.lede}>
          The Malaysia Science Scholar&rsquo;s Programme (MYSSP) pairs you with an experienced researcher for eight weeks on a STEM project. It&rsquo;s free, and no research experience is needed.
        </div>
        <div data-target="student" className={styles.apply}>Apply as a student</div>
        <div data-target="mentor" className={styles.apply}>Apply as a mentor</div>
        <div data-target="status" className={styles.note}>Applications are closed. <u>Get updates</u></div>
      </div>
      <div data-target="corner" className={styles.corner}><ArrowDown size={16} /> About MYSSP <Pause size={16} /></div>
    </div>
  );
}
