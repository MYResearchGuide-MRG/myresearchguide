"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, ChevronDown, Copy, Search } from "lucide-react";
import styles from "./AskAiButton.module.css";

const question =
  "What is MYResearchGuide? Use https://myresearchguide.org/ and https://myssp.myresearchguide.org/ to explain what MYResearchGuide does, who it is for, and how I can get started with its free resources. Also explain the Malaysia Science Scholar's Programme (MYSSP) and link to its programme details and resources. Include links to the relevant pages.";

const encodedQuestion = encodeURIComponent(question);

function AgentChoices() {
  const [status, setStatus] = useState<
    "idle" | "copying" | "copied" | "manual"
  >("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = setTimeout(() => setStatus("idle"), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copyQuestion(destination?: HTMLAnchorElement) {
    if (status === "copying") return;
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(question);
      setStatus("copied");
      if (destination?.isConnected) window.location.assign(destination.href);
    } catch {
      setStatus("manual");
    }
  }

  function copyAndOpen(event: MouseEvent<HTMLAnchorElement>) {
    if (status === "manual") return;
    event.preventDefault();
    void copyQuestion(event.currentTarget);
  }

  return (
    <div className={styles.panel}>
      <a
        className={`${styles.choice} ${styles.desktop}`}
        href={`codex://threads/new?prompt=${encodedQuestion}`}
      >
        <Image src="/brands/openai.svg" alt="" width={18} height={18} />
        Codex <small>Desktop app</small>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a
        className={`${styles.choice} ${styles.mobile}`}
        href="https://chatgpt.com/codex"
        onClick={copyAndOpen}
      >
        <Image src="/brands/openai.svg" alt="" width={18} height={18} />
        Codex <small>Copy &amp; open web app</small>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a
        className={styles.choice}
        href="https://gemini.google.com/app"
        onClick={copyAndOpen}
      >
        <Image src="/brands/gemini-color.svg" alt="" width={18} height={18} />
        Gemini <small>Copy &amp; open · Paste in chat</small>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <a
        className={styles.choice}
        href={`https://www.perplexity.ai/search?s=o&q=${encodedQuestion}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Search size={18} aria-hidden="true" />
        Perplexity <small>Search now</small>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      <button
        type="button"
        className={styles.choice}
        onClick={() => void copyQuestion()}
        aria-disabled={status === "copying"}
      >
        {status === "copied" ? (
          <Check size={18} aria-hidden="true" />
        ) : (
          <Copy size={18} aria-hidden="true" />
        )}
        <span aria-live="polite">
          {status === "copied"
            ? "Question copied"
            : status === "copying"
              ? "Copying…"
              : "Copy question"}
        </span>
      </button>
      {status === "manual" && (
        <label className={styles.manual}>
          Copy this question, then choose your agent.
          <textarea
            className={styles.manualCopy}
            value={question}
            readOnly
            rows={3}
            autoFocus
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </div>
  );
}

export default function AskAiButton() {
  const [mode, setMode] = useState<"closed" | "hover" | "open">("closed");
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const expanded = mode !== "closed";

  useEffect(() => {
    if (!expanded) return;
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) {
        setMode("closed");
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (wrapper.current?.contains(document.activeElement)) trigger.current?.focus();
      setMode("closed");
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);

  return (
    <div
      className={styles.wrapper}
      data-morph="status"
      ref={wrapper}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && !expanded) setMode("hover");
      }}
      onPointerLeave={() => {
        if (mode === "hover") setMode("closed");
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.button}
        aria-expanded={expanded}
        aria-controls={expanded ? panelId : undefined}
        onClick={() => setMode(mode === "open" ? "closed" : "open")}
      >
        <span className={styles.label}>Ask your AI agent what MYResearchGuide is</span>
        <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
      </button>
      {expanded && (
        <div id={panelId} className={styles.popover} onFocus={() => setMode("open")}>
          <AgentChoices />
        </div>
      )}
    </div>
  );
}
