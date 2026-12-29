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
              Spend three months on a STEM research project working in a team of up to three,
              and produce a live presentation, written report and video summary to a panel of academic judges.
            </p>
            <p className={styles.description}>
              Project teams are led by mentors from our network of postgraduate researchers
              at institutions including Cambridge, NUS, Warwick and HKUST.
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
