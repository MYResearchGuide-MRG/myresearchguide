"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useHydrationSafeReducedMotion } from "@/components/ui/use-hydration-safe-reduced-motion";
import styles from "./About.module.css";

export default function FounderSignature() {
  const ref = useRef<HTMLButtonElement>(null);
  const visible = useInView(ref, { amount: 0.6 });
  const reducedMotion = useHydrationSafeReducedMotion();
  const [replay, setReplay] = useState(0);

  return (
    <footer className={styles.founder}>
      <button
        type="button"
        ref={ref}
        className={styles.signature}
        disabled={reducedMotion}
        aria-label={reducedMotion ? "Dun Li Chan’s signature" : "Replay Dun Li Chan’s signature"}
        data-visible={visible}
        onClick={() => setReplay(value => value + 1)}
      >
        <svg key={replay} aria-hidden="true" viewBox="0 0 82 154" width="46" height="86">
          {/* Trace the pen directly so crossing a loop never reveals a later stroke. */}
          <path fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round"
            strokeLinecap="round" pathLength="1"
            d="M41 148 Q39 145 39.5 136 C39.5 96 39 63 41.5 6
               C53 29 69 56 69 87 C69 108 64 118 54 117
               C40 116 15 107 16 100 C16 92 34 91 68 87
               C47 83 5 81 6 76 C7 71 43 67 76 63.5
               Q41 60.5 22 55 Q23 53 42 50 Q53 49 67 44.5" />
        </svg>
      </button>
      <a href="https://dunlichan.com/" className={styles.credit}>
        <span>Dun Li Chan</span>
        <small>Founder, MYResearchGuide</small>
        <time dateTime="2026-01-07">Est. January 7th, 2026</time>
      </a>
    </footer>
  );
}
