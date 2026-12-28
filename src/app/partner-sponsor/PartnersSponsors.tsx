import { ArrowUpRight } from "lucide-react";
import PartnerSupport from "./PartnerSupport";
import OrganisationDirectory from "./OrganisationDirectory";
import styles from "./PartnersSponsors.module.css";

export default function PartnersSponsors() {
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>Partners &amp; sponsors</h1>
            <p>The organisations helping Malaysian students take their first steps in research.</p>
          </div>
          <a className={styles.workLink} href="#work-with-us">Work with us <ArrowUpRight size={16} aria-hidden="true" /></a>
        </header>

        <OrganisationDirectory />

        <PartnerSupport />
      </div>
    </div>
  );
}
