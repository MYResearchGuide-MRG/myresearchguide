"use client";

import useReducedMotion from "./ui/use-hydration-safe-reduced-motion";
import styles from "./Foot.module.css";

export default function FooterWordmark() {
  const reduced = useReducedMotion();

  return (
    <div
      className={styles.wordmark}
      aria-hidden="true"
      onPointerMove={event => {
        if (reduced || event.pointerType === "touch") return;
        const { offsetX, offsetY } = event.nativeEvent;
        event.currentTarget.style.setProperty("--spot", `translate3d(${offsetX}px, ${offsetY}px, 0)`);
      }}
    >
      <span className={styles.spot} />
    </div>
  );
}
