import { ArrowUpRight } from "lucide-react";
import MysspNetworkGraphic from "./MysspNetworkGraphic";
import MysspLink from "./MysspLink";
import styles from "./MysspSection.module.css";

export default function MysspSection() {
  return (
    <section id="myssp" className={styles.section} aria-labelledby="myssp-heading">
      <div className={styles.inner}>
        <h2 id="myssp-heading" className={styles.heading}>
          The Malaysia Science Scholar’s Programme <span>(MYSSP)</span>
        </h2>
        <div className={styles.overview}>
          <div className={styles.copy}>
            <p className={styles.lead}>
              Built exclusively for students who have the greatest passion in what they do.
            </p>
            <p className={styles.description}>
              Students spend 10 weeks on a STEM research project with a research mentor
              from Cambridge, NUS, Warwick or another university.
            </p>
            <p className={styles.description}>
              Exclusively for the best of the best in STEM, with selection driven by merit
              rather than diversity for diversity’s sake.
            </p>
            <MysspLink className={styles.link}>
              Explore MYSSP <ArrowUpRight size={15} aria-hidden="true" />
            </MysspLink>
          </div>
          <MysspNetworkGraphic />
        </div>
      </div>
    </section>
  );
}
