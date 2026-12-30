import PixelCommunityGlobe from "./PixelCommunityGlobe";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ResearcherCount from "./ResearcherCount";
import styles from "./Community.module.css";

export default function About1() {
  return (
    <section className={styles.section} aria-labelledby="about-mrg-heading">
      <div className={styles.inner}>
        <h2 id="about-mrg-heading" className={styles.heading}>
          About MYResearchGuide
        </h2>
        <div className={styles.community}>
          <div className={styles.copy}>
            <h3>By Malaysians, for Malaysians.</h3>
            <p className={styles.intro}>
              MYResearchGuide is a beginner-friendly platform
              that helps Malaysian students start and grow in STEM research
              with practical steps, researcher insight, and community support.
            </p>
            <div className={styles.stat}>
              <ResearcherCount />
              <p>
                Researchers
                <span>from top universities and frontier research labs around the world are part of our community.</span>
              </p>
            </div>
            <div className={styles.actions}>
              <a href="https://forms.gle/SWL2CsYJRbrVyKWe6" target="_blank" rel="noopener noreferrer" className={styles.primary}>
                <span>Join our community</span><ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <Link href="/researchers" className={styles.secondary}>
                <span>Meet our researchers</span>
              </Link>
            </div>
          </div>
          <PixelCommunityGlobe />
        </div>
      </div>
    </section>
  );
}
