"use client";

import Image from "next/image";
import { useRef } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import styles from "./About.module.css";

export default function ProjectArchive() {
  const link = useRef<HTMLAnchorElement>(null);
  const visible = useInView(link, { once: true, amount: 0.4 });

  return (
    <a ref={link} className={styles.archive} data-visible={visible}
      href="https://myssp.myresearchguide.org/#/project-archive">
      <span className={styles.archiveLabel}>
        Browse the project archive <ArrowUpRight size={18} aria-hidden />
      </span>
      <span className={styles.papers} aria-hidden="true">
        {["i-2b", "m-1", "c-1"].map(team => (
          <Image key={team} src={`/graphics/myssp-2026/${team}.webp`}
            width={640} height={829} alt="" unoptimized />
        ))}
      </span>
    </a>
  );
}
