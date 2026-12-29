/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { supportPages } from "@/data/support";
import { aboutPages } from "@/data/about";
import DiscordIcon from "./DiscordIcon";
import styles from "./NewNav.module.css";

const MAILING_LIST_URL = "https://forms.gle/Sk9JS3kcKe8qw1cU6";
const DISCORD_URL = "https://discord.gg/V5mRRsa2QS";
const DESKTOP_QUERY = "(min-width: 1024px)";
const supportDirectory = { title: "Partners & sponsors", mobileTitle: "Overview", href: "/partner-sponsor" };

const navLinks = [
  { name: "About Us", href: "/about", options: aboutPages },
  { name: "Researchers", href: "/researchers" },
  // Restore when there are events to share.
  // { name: "Events", href: "/events" },
  {
    name: "Partners & Sponsors",
    href: supportDirectory.href,
    options: [supportDirectory, ...Object.values(supportPages)],
  },
  { name: "Contact Us", href: "/contact" },
];

function NavCta({ href, id, title, tip, primary = false, children }) {
  return (
    <div className={styles.ctaGroup}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={id}
        className={`${styles.cta} ${primary ? styles.primary : styles.secondary}`}
      >
        {children}
      </a>
      <div id={id} role="tooltip" className={styles.tooltip}>
        <strong>{title}</strong>
        <span>{tip}</span>
      </div>
    </div>
  );
}

function NavLinks({ pathname, onNavigate, mobile = false }) {
  const [openHref, setOpenHref] = useState(null);
  return navLinks.map(link => (
    <NavItem key={link.href} link={link} pathname={pathname} mobile={mobile}
      expanded={openHref === link.href} setOpenHref={setOpenHref} onNavigate={onNavigate} />
  ));
}

function NavItem({ link, pathname, onNavigate, mobile, expanded, setOpenHref }) {
  const group = useRef(null);
  const toggle = useRef(null);
  const hoverTimer = useRef(null);
  const id = `${mobile ? "mobile-" : ""}${link.href.slice(1)}-links`;
  // A delayed mouseleave from the previous group must not close the next one.
  const collapse = () => setOpenHref(open => open === link.href ? null : open);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const enter = (event) => {
    if (mobile || event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenHref(link.href), 90);
  };
  const leave = (event) => {
    if (mobile || event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    if (!group.current?.querySelector(":focus-visible")) {
      hoverTimer.current = setTimeout(collapse, 160);
    }
  };

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event) => {
      if (!group.current?.contains(event.target)) setOpenHref(null);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      clearTimeout(hoverTimer.current);
      setOpenHref(null);
      if (group.current?.contains(document.activeElement)) toggle.current?.focus();
    };
    const media = window.matchMedia(DESKTOP_QUERY);
    const reset = () => setOpenHref(null);
    if (!mobile) {
      document.addEventListener("pointerdown", dismiss);
      document.addEventListener("focusin", dismiss);
    }
    document.addEventListener("keydown", escape);
    media.addEventListener("change", reset);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", dismiss);
      media.removeEventListener("change", reset);
    };
  }, [expanded, mobile, setOpenHref]);

  const navigate = () => {
    clearTimeout(hoverTimer.current);
    setOpenHref(null);
    onNavigate();
  };
  const current = pathname === link.href ? "page" :
    link.options?.some(option => option.href === pathname) ? "location" : undefined;
  const label = (
    <Link href={link.href} aria-current={current} onClick={navigate}
      className={mobile ? styles.panelLink : styles.navLink}>
      {link.name}
    </Link>
  );
  if (!link.options) return label;

  return (
    <div ref={group} className={styles.disclosure} onPointerEnter={enter} onPointerLeave={leave}
      onFocus={() => clearTimeout(hoverTimer.current)}>
      {!mobile && label}
      <button type="button" ref={toggle} className={mobile ? styles.panelLink : styles.chevron}
        aria-label={mobile ? undefined : `${link.name} options`} aria-expanded={expanded} aria-controls={id}
        aria-current={mobile && current && !expanded ? "location" : undefined}
        onClick={() => {
          clearTimeout(hoverTimer.current);
          setOpenHref(expanded ? null : link.href);
        }}>
        {mobile && link.name}
        <ChevronDown size={mobile ? 17 : 14} aria-hidden />
      </button>
      <div id={id} className={styles.submenu} inert={!expanded} data-open={expanded}>
        <div className={styles.submenuLinks}>
          {link.options.map(({ href, title, mobileTitle }) => (
            <Link key={href} href={href} onClick={navigate} aria-current={pathname === href ? "page" : undefined}>
              {mobile && mobileTitle ? mobileTitle : title}
              {!mobile && <ArrowUpRight size={15} aria-hidden />}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const shellRef = useRef(null);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 30) setScrolled(true);
      else if (y <= 8) setScrolled(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousGutter = document.documentElement.style.scrollbarGutter;
    document.documentElement.style.scrollbarGutter = "stable";
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector("a, button")?.focus({ preventScroll: true });

    const closeOnOutsideClick = (event) => {
      if (!shellRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
      if (event.key !== "Tab") return;
      // Keep keyboard navigation in the header while background scrolling is locked.
      const focusable = Array.from(shellRef.current.querySelectorAll("a[href], button"))
        .filter((element) => !element.closest("[inert]") && element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const closeOnDesktop = (event) => {
      if (event.matches) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    // Let nested disclosures handle Escape before the mobile panel does.
    window.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.scrollbarGutter = previousGutter;
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);
  const HomeLink = pathname === "/" ? "a" : Link;

  return (
    <>
      <header data-site-nav className={styles.frame}>
        <div ref={shellRef} className={styles.shell} data-floating={scrolled || isOpen}>
          <div className={styles.bar}>
            <HomeLink
              href={pathname === "/" ? "#home" : "/"}
              className={styles.brand}
              onClick={closeMenu}
              aria-label="MYResearchGuide home"
            >
              <img src="/MRG1W.png" alt="MYResearchGuide" width={750} height={107} />
            </HomeLink>

            <nav className={styles.desktopLinks} aria-label="Main navigation">
              <NavLinks pathname={pathname} onNavigate={closeMenu} />
            </nav>

            <div className={styles.actions}>
              <div className={styles.desktopActions}>
                <NavCta
                  href={DISCORD_URL}
                  id="nav-discord-tip"
                  title="Join the community"
                  tip="Exchange ideas, explore your interests and learn from other young STEM enthusiasts."
                >
                  <DiscordIcon />
                  Discord
                </NavCta>
                <NavCta
                  href={MAILING_LIST_URL}
                  id="nav-mailing-tip"
                  title="Stay in the loop"
                  tip="New guides, events and opportunities, straight to your inbox."
                  primary
                >
                  Mailing List
                  <ArrowUpRight size={15} aria-hidden />
                </NavCta>
              </div>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                className={styles.menuToggle}
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation-menu"
              >
                {isOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
              </button>
            </div>
          </div>

          <div inert={!isOpen}>
            <AnimatePresence>
              {isOpen && (
                <motion.nav
                  ref={panelRef}
                  id="mobile-navigation-menu"
                  aria-label="Mobile navigation"
                  className={styles.panel}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: reduced ? 0 : 0.18, ease: "easeOut" } }}
                  transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 0.8, 0.25, 1] }}
                >
                  <div className={styles.panelLinks}>
                    <NavLinks pathname={pathname} onNavigate={closeMenu} mobile />
                  </div>
                  <div className={styles.panelActions}>
                    <a
                      href={DISCORD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeMenu}
                      className={`${styles.cta} ${styles.secondary}`}
                    >
                      <DiscordIcon />
                      Discord
                    </a>
                    <a
                      href={MAILING_LIST_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeMenu}
                      className={`${styles.cta} ${styles.primary}`}
                    >
                      Mailing List
                      <ArrowUpRight size={15} aria-hidden />
                    </a>
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
      <div className={styles.spacer} aria-hidden />
    </>
  );
}
