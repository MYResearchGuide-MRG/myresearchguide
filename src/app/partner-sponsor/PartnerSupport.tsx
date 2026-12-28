import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { supportPages } from "@/data/support";
import CommunityInvitationBackdrop from "@/components/CommunityInvitationBackdrop";
import styles from "./PartnerSupport.module.css";

export default function PartnerSupport() {
  return (
    <div>
        <section id="work-with-us" className={styles.collaborate} aria-labelledby="collaborate-heading">
          <CommunityInvitationBackdrop />
          <div className={styles.collaborateContent}>
            <div>
              <h2 id="collaborate-heading">Make room for the next generation of researchers.</h2>
              <p>Help us keep research opportunities open to Malaysian students. Support our programmes or bring your community into the conversation.</p>
            </div>
            <div className={styles.collaborateActions}>
              {Object.values(supportPages).map(({ href, title }, index) => (
                <Link key={href} className={index === 0 ? styles.primary : styles.secondary} href={href}>
                  {title} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
    </div>
  );
}
