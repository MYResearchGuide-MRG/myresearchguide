import AskAiButton from "./AskAiButton";
import MysspLink from "./MysspLink";
import ResearchArc from "./ResearchArc";
import { HANDBOOK_URL } from "@/data/handbook-preview";
import styles from "./ScienceHero.module.css";

export default function ScienceHero() {
  return (
    <section
      className={styles.hero}
      aria-labelledby="science-hero-title"
    >
      <div className={styles.content}>
        <h1 id="science-hero-title" className={styles.title}>
          <span>Malaysia&apos;s #1 Guide to</span>
          <span>STEM Research.</span>
        </h1>
        <div className={styles.actions}>
          <MysspLink className={styles.primary}>
            Explore MYSSP
          </MysspLink>
          <a
            href={HANDBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondary}
          >
            Our Research Handbook
          </a>
        </div>
        <AskAiButton />
      </div>
      <ResearchArc />
    </section>
  );
}
