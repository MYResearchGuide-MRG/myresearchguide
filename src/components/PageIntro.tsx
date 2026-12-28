import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";

type PageIntroProps = {
  title: string;
  intro: string;
  pattern: "crossing" | "rising";
  children?: ReactNode;
};

function ResearchWaves({ pattern }: Pick<PageIntroProps, "pattern">) {
  return (
    <svg className={styles.waves} viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <g id="research-wave" fill="none" stroke="currentColor" strokeLinecap="round">
          {Array.from({ length: 36 }, (_, i) => {
            const t = i / 35;
            const path = pattern === "crossing"
              ? `M-10 ${60 + 235*t} C155 ${360 - 300*t} 160 ${-70 + 340*t} 465 ${195 + 55*t}`
              : `M-10 ${110 + 230*t} C150 ${350 - 85*t} 146 ${10 + 205*t} 472 ${44 + 142*t}`;
            return <path key={i} d={path} strokeWidth={i % 7 ? 1.5 : 2.2}
              strokeDasharray="0.1 7" strokeDashoffset={i * .55} opacity={.28 + t * .63} />;
          })}
        </g>
      </defs>
      <use href="#research-wave" />
      <use href="#research-wave" transform="translate(1200 360) rotate(180)" />
    </svg>
  );
}

export default function PageIntro({ title, intro, pattern, children }: PageIntroProps) {
  return (
    <header className={styles.hero}>
      <ResearchWaves pattern={pattern} />
      <h1>{title}</h1>
      <p>{intro}</p>
      {children}
    </header>
  );
}
