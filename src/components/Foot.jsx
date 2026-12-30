import Image from "next/image";
import Link from "next/link";
import MysspLink from "./MysspLink";
import FooterWordmark from "./FooterWordmark";
import { ArrowUpRight, Instagram, Linkedin, Mail, Youtube } from "lucide-react";
import SpotifyIcon from "./SpotifyIcon";
import { SPOTIFY_SHOW, YOUTUBE_CHANNEL } from "@/data/interviews";
import DiscordIcon from "./DiscordIcon";
import { aboutPages } from "@/data/about";
import { supportPages } from "@/data/support";
import styles from "./Foot.module.css";

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.7 1h-3.6v15.1a3.1 3.1 0 1 1-2.7-3.1V9.4a6.7 6.7 0 1 0 6.3 6.7V8.4a9.1 9.1 0 0 0 5.3 1.7V6.5A5.5 5.5 0 0 1 16.7 1Z" />
    </svg>
  );
}

const socialLinks = [
  {
    label: "Instagram (MRG)",
    href: "https://www.instagram.com/myresearchguide",
    title: "@myresearchguide",
    icon: Instagram,
  },
  {
    label: "Instagram (MYSSP)",
    href: "https://www.instagram.com/myssp.official",
    title: "@myssp.official",
    icon: Instagram,
  },
  { label: "Spotify", href: SPOTIFY_SHOW, icon: SpotifyIcon },
  { label: "YouTube", href: YOUTUBE_CHANNEL, icon: Youtube },
  {
    label: "TikTok",
    href: "https://tiktok.com/@myresearchguide",
    icon: TikTokIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/myresearchguide",
    icon: Linkedin,
  },
  {
    label: "Discord",
    href: "https://discord.gg/V5mRRsa2QS",
    icon: DiscordIcon,
  },
  {
    label: "Email",
    href: "mailto:myresearchguide.org@gmail.com",
    title: "myresearchguide.org@gmail.com",
    icon: Mail,
  },
];

const linkGroups = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      ...aboutPages.map(({ title, href }) => ({ label: title, href })),
      { label: "Researchers", href: "/researchers" },
      // Restore when there are events to share.
      // { label: "Events", href: "/events" },
      { label: "Partners & Sponsors", href: "/partner-sponsor" },
      ...Object.values(supportPages).map(({ title, href }) => ({ label: title, href })),
    ],
  },
  {
    title: "Resources",
    links: [
      {
        label: "Research Handbook",
        href: "https://myresearchguide.notion.site/MYResearchGuide-2ef8941036278000abe7de2f682a4414",
      },
      { label: "MYSSP", programme: true },
      { label: "Project Library", href: "https://myssp.myresearchguide.org/#/projects/2026" },
      { label: "Project Archive", href: "https://myssp.myresearchguide.org/#/project-archive" },
      { label: "Demo Day Awards", href: "https://myssp.myresearchguide.org/#/awards" },
      {
        label: "MYSSP Resources",
        href: "https://myssp.myresearchguide.org/#/resources",
      },
      { label: "FAQs", href: "/#faq" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Mailing List", href: "https://forms.gle/Sk9JS3kcKe8qw1cU6" },
      { label: "All our links", href: "https://linktr.ee/myresearchguide" },
    ],
  },
];

export default function Foot() {
  return (
    <footer id="site-footer" className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link
              href="/"
              aria-label="MYResearchGuide home"
              className={styles.logoLink}
            >
              <Image
                src="/MRG1W.png"
                alt="MYResearchGuide"
                width={750}
                height={107}
                className={styles.logo}
              />
            </Link>
            <p className={styles.copyright}>
              © {new Date().getFullYear()} MYResearchGuide.
              <br />
              All rights reserved.
            </p>
          </div>
          {linkGroups.map(({ title, links }) => (
            <nav
              key={title}
              aria-label={`Footer ${title}`}
              className={styles.group}
            >
              <h2>{title}</h2>
              <ul>
                {links.map(({ label, href, programme }) => (
                  <li key={label}>
                    {programme ? (
                      <MysspLink className={styles.link}><span>{label}</span><ArrowUpRight size={12} aria-hidden="true" /></MysspLink>
                    ) : href.startsWith("/") ? (
                      <Link href={href} className={styles.link}><span>{label}</span></Link>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                        <span>{label}</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <nav aria-label="Social media" className={styles.group}>
            <h2>Socials</h2>
            <ul>
              {socialLinks.map(({ label, href, title, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    title={title}
                    target={href.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className={styles.social}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <FooterWordmark />
      </div>
    </footer>
  );
}
