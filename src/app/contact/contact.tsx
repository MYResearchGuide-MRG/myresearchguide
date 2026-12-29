/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useState } from "react";
import localFont from "next/font/local";
import { motion } from "framer-motion";
import { Linkedin, Instagram, Mail, ArrowRight, Youtube } from "lucide-react";
import SpotifyIcon from "@/components/SpotifyIcon";
import { SPOTIFY_SHOW, YOUTUBE_CHANNEL } from "@/data/interviews";
import actionMotion from "@/components/ui/action-motion.module.css";
import { FloatingPaths } from "@/components/ui/background-paths";
import { useHydrationSafeReducedMotion } from "@/components/ui/use-hydration-safe-reduced-motion";
import styles from "./Contact.module.css";

const geist = localFont({
  src: "../../fonts/Geist-latin.woff2",
  weight: "400 500",
  style: "normal",
  display: "swap",
});

const methodListVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const methodItemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.65, ease: "easeOut" as const },
  },
};

export default function VerticalContactSection() {
  const [status, setStatus] = useState("");
  const sending = status === "Sending...";
  const prefersReducedMotion = useHydrationSafeReducedMotion();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("Sending...");

    const formData = new FormData(e.currentTarget);

    // CRITICAL: Ensure these keys match the names in your <input> tags
    const payload = {
      name: formData.get("name"), // matches <input name="name" />
      email: formData.get("email"), // matches <input name="email" />
      message: formData.get("message"), // matches <textarea name="message" />
    };

    // Debugging: Check your browser console to see if this is null!
    console.log("Payload being sent:", payload);

    const response = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    try {
      if (response.ok) {
        setStatus("Message Sent!");
        (e.target as HTMLFormElement).reset(); // Clear form
      } else {
        setStatus("Error sending.");
      }
    } catch (error) {
      setStatus("System Error.");
    }
  };

  const contactMethods = [
    {
      href: "http://www.linkedin.com/company/myresearchguide",
      label: "LinkedIn",
      value: "MYResearchGuide",
      Icon: Linkedin,
    },
    {
      href: "https://www.instagram.com/myresearchguide",
      label: "Instagram",
      value: "@myresearchguide",
      Icon: Instagram,
    },
    {
      href: SPOTIFY_SHOW,
      label: "Spotify",
      value: "MYResearchGuide Interview Series",
      Icon: SpotifyIcon,
    },
    {
      href: YOUTUBE_CHANNEL,
      label: "YouTube",
      value: "@MYResearchGuide_Official",
      Icon: Youtube,
    },
    {
      href: "mailto:myresearchguide.org@gmail.com",
      label: "Email",
      value: "myresearchguide.org@gmail.com",
      Icon: Mail,
    },
  ];

  const fieldWrap = "!flex !flex-col !gap-2";
  const labelClass =
    "!text-[13px] !font-normal !normal-case !tracking-normal !text-white/55";
  const inputClass =
    "!w-full !bg-transparent !text-white !text-lg !py-2 !border-0 !border-b !border-input !rounded-none !outline-none !placeholder-muted-foreground focus:!border-white focus:!bg-white/[0.03] !transition-colors !duration-200";

  return (
    <section className={`${geist.className} ${styles.section}`} aria-labelledby="contact-heading">
      {/* Animated background paths — static skip for reduced motion */}
      {!prefersReducedMotion && (
        <div className="!absolute !inset-0 !pointer-events-none" aria-hidden>
          <FloatingPaths position={1} className="!text-white/20" />
          <FloatingPaths position={-1} className="!text-white/20" />
        </div>
      )}

      <div className="!relative !z-10 !max-w-6xl !w-full !mx-auto !grid !grid-cols-1 lg:!grid-cols-2 !gap-16 lg:!gap-24 !items-center">
        {/* LEFT — statement + contact methods */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.9, ease: [0.22, 0.72, 0.25, 1] }
          }
        >
          <p className="!text-[13px] !font-normal !tracking-normal !text-white/55 !mb-6">
            Get in touch
          </p>
          <h1 id="contact-heading" className={styles.title}>
            Let&apos;s start a
            <br />
            conversation.
          </h1>
          <p className="!text-white/50 !text-base md:!text-lg !leading-relaxed !max-w-md !mb-12">
            Have a question, an idea, or want to get involved with
            MYResearchGuide? We read every message.
          </p>

          <motion.div
            className="!border-t !border-white/10"
            variants={prefersReducedMotion ? undefined : methodListVariants}
            initial={prefersReducedMotion ? false : "hidden"}
            whileInView={prefersReducedMotion ? undefined : "visible"}
            viewport={{ once: true, amount: 0.2 }}
          >
            {contactMethods.map(({ href, label, value, Icon }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                variants={prefersReducedMotion ? undefined : methodItemVariants}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { backgroundColor: "rgba(255,255,255,0.04)", x: 2 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className="!group !flex !items-center !gap-3 sm:!gap-5 !py-5 !border-b !border-white/10 !no-underline !transition-colors hover:!bg-white/[0.03]"
              >
                <span className="!flex !shrink-0 !items-center !justify-center !w-11 !h-11 !rounded-full !border !border-white/20 !text-white/80 !transition-all !duration-200 group-hover:!border-white group-hover:!text-white group-hover:!bg-white/10">
                  <Icon size={18} />
                </span>
                <span className="!flex !flex-col !min-w-0 !flex-1">
                  <span className={labelClass}>{label}</span>
                  {/* Email: soft break after @ so the address never orphans a final letter */}
                  <span className="!text-white !text-sm sm:!text-base !leading-snug !break-words">
                    {label === "Email" ? (
                      <>
                        myresearchguide.org@
                        <wbr />
                        gmail.com
                      </>
                    ) : (
                      value
                    )}
                  </span>
                </span>
                <ArrowRight
                  size={18}
                  className="!ml-1 sm:!ml-auto !shrink-0 !text-white/30 !transition-all !duration-200 group-hover:!text-white group-hover:!translate-x-1"
                />
              </motion.a>
            ))}
          </motion.div>
        </motion.div>

        {/* RIGHT — form with underline inputs */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.9, ease: [0.22, 0.72, 0.25, 1], delay: 0.16 }
          }
        >
          <form onSubmit={handleSubmit} className="!space-y-8">
            <div className={fieldWrap}>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Your name"
                required
                className={inputClass}
              />
            </div>

            <div className={fieldWrap}>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className={inputClass}
              />
            </div>

            <div className={fieldWrap}>
              <label htmlFor="message" className={labelClass}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                placeholder="How can we help?"
                rows={4}
                required
                className={`${inputClass} !resize-none`}
              ></textarea>
            </div>

            <div className="!flex !items-center !gap-5 !pt-2">
              <button
                type="submit"
                disabled={sending}
                className={`${actionMotion.light} !inline-flex !items-center !gap-2 !bg-primary !text-primary-foreground !px-8 !py-3.5 !rounded-[var(--button-radius)] !font-medium !text-sm !normal-case !tracking-normal disabled:!opacity-60 disabled:!cursor-not-allowed`}
              >
                {status && status !== "Sending..." ? status : "Send message"}
                <ArrowRight
                  size={16}
                />
              </button>
              {sending && (
                <span className="!text-white/50 !text-sm">Sending…</span>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
