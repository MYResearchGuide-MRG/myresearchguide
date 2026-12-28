"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown, Copy } from "lucide-react";
import styles from "./AskAiButton.module.css";

const question =
  "What is MYResearchGuide? Use https://myresearchguide.org/ and https://myssp.myresearchguide.org/ to explain what MYResearchGuide does, who it is for, and how I can get started with its resources. Also explain the Malaysia Science Scholar's Programme (MYSSP) and link to its programme details and resources. Include links to the relevant pages.";

const prompt = encodeURIComponent(question);
const providers = [
  { name: "ChatGPT", icon: "openai", url: "https://chatgpt.com/" },
  { name: "Claude", icon: "claude-color", url: "https://claude.ai/new" },
  { name: "Gemini", icon: "gemini-color", url: "https://gemini.google.com/app" },
  { name: "Perplexity", icon: "perplexity-color", url: "https://www.perplexity.ai/search?q=" + prompt, hint: "Search now" },
  { name: "Codex", icon: "codex-color", url: "codex://new?prompt=" + prompt, hint: "Desktop app" },
];

export default function AskAiButton() {
  const [mode, setMode] = useState<"closed" | "hover" | "open">("closed");
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const panelId = useId();
  const expanded = mode !== "closed";

  function close() {
    clearTimeout(closeTimer.current);
    setMode("closed");
    setStatus(current => current === "manual" ? "idle" : current);
  }

  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    clearTimeout(resetTimer.current);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    function outside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (wrapper.current?.contains(document.activeElement)) trigger.current?.focus();
      close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);

  async function copyQuestion() {
    clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(question);
      setStatus("copied");
      resetTimer.current = setTimeout(() => setStatus("idle"), 3000);
      trigger.current?.focus({ preventScroll: true });
      setMode("closed");
    } catch {
      setStatus("manual");
      setMode("open");
    }
  }

  return (
    <div className={styles.wrapper} ref={wrapper}
      onPointerEnter={event => {
        clearTimeout(closeTimer.current);
        if (event.pointerType === "mouse") setMode(current => current === "closed" ? "hover" : current);
      }}
      onPointerLeave={() => {
        if (mode === "hover") closeTimer.current = setTimeout(close, 160);
      }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <button type="button" ref={trigger} className={styles.button}
        aria-expanded={expanded} aria-controls={panelId}
        onClick={() => mode === "open" ? close() : setMode("open")}
      >
        <span className={styles.brands} aria-hidden="true">
          {providers.slice(0, 3).map(({ icon }) => (
            <Image key={icon} src={"/brands/" + icon + ".svg"} alt="" width={16} height={16} />
          ))}
        </span>
        <span>Ask AI about MYResearchGuide</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div className={styles.panel} id={panelId} aria-hidden={!expanded}
        ref={node => { if (node) node.inert = !expanded; }}
        onFocus={() => { clearTimeout(closeTimer.current); setMode("open"); }}
      >
        {status !== "manual" && providers.map(({ name, icon, url, hint }) => (
          <a key={name} href={url} className={styles.row}
            target={url.startsWith("https:") ? "_blank" : undefined}
            rel="noopener noreferrer"
            onClick={() => {
              if (hint) {
                trigger.current?.focus({ preventScroll: true });
                close();
              } else {
                void copyQuestion();
              }
            }}
          >
            <Image src={"/brands/" + icon + ".svg"} alt="" width={18} height={18} />
            {name}
            <small>{hint ?? "Copy & open"}</small>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        ))}
        {status !== "manual" ? (
          <button type="button" className={styles.row} onClick={copyQuestion}>
            <Copy size={16} aria-hidden="true" /> Copy question
          </button>
        ) : (
          <label className={styles.manual}>
            Copy this question into your AI chat
            <textarea className={styles.manualCopy} value={question} readOnly rows={3}
              onFocus={event => event.currentTarget.select()}
              ref={element => { element?.focus(); }}
            />
          </label>
        )}
      </div>
      <span className={styles.status} role="status">
        {status === "copied" && <><Check size={13} aria-hidden="true" /> Question copied</>}
      </span>
    </div>
  );
}
