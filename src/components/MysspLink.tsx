"use client";

import { useEffect, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./MysspLink.module.css";

const destination = "https://myssp.myresearchguide.org/";

function prepareProgramme() {
  if (document.head.querySelector('link[rel="preconnect"][href="' + destination + '"]')) return;
  const link = document.createElement("link");
  link.rel = "preconnect";
  link.href = destination;
  document.head.appendChild(link);
}

// MYSSP runs on a separate origin. Fade into its header and inset hero here,
// then let the actual programme page handle its own animated entrance.
export default function MysspLink({
  children, onPointerEnter, onFocus, ...props
}: Omit<ComponentPropsWithoutRef<"a">, "href" | "onClick" | "target">) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!leaving) return;
    const restore = () => setLeaving(false);
    const navigate = window.setTimeout(() => window.location.assign(destination), 420);
    const fallback = window.setTimeout(restore, 4500);
    window.addEventListener("pageshow", restore);
    return () => {
      window.clearTimeout(navigate);
      window.clearTimeout(fallback);
      window.removeEventListener("pageshow", restore);
    };
  }, [leaving]);

  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    prepareProgramme();
    setLeaving(true);
  }

  return (
    <>
      <a {...props} href={destination} onClick={follow}
        onPointerEnter={event => { prepareProgramme(); onPointerEnter?.(event); }}
        onFocus={event => { prepareProgramme(); onFocus?.(event); }}
      >
        {children}
      </a>
      {leaving && createPortal(
        <div className={styles.transition} data-opening-myssp role="status">
          <span className="visually-hidden">Opening MYSSP</span>
          <div className={styles.panel} />
        </div>, document.body
      )}
    </>
  );
}
