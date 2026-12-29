"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HANDBOOK_URL, handbookGroups } from "@/data/handbook-preview";
import styles from "./HandbookSection.module.css";

const pages = handbookGroups.flatMap(group => group.pages);

// Short excerpts and artwork from the four chapter captures in /media/handbook.
const topics = [
  {
    title: "Find your starting point",
    description: "Explore ways to get involved in research and reach out to a potential mentor.",
    chapter: "getting-started",
    excerpt: (
      <>
        <p className={styles.callout}>
          <span aria-hidden="true">🔬</span>
          Scientific research can be one of the most compelling ways to level up your experience as a student, and allows you to unlock both an incredibly valuable journey and world of opportunity.
        </p>
        <p><em>Below are the ways in which one can get involved in scientific research - even as a total beginner.</em></p>
        <Image className={styles.lilies} src="/media/handbook/lilies.webp" width={436} height={190} alt="" unoptimized />
      </>
    ),
  },
  {
    title: "Turn a question into a project",
    description: "Plan a study that fits your time, equipment and budget.",
    chapter: "topic",
    excerpt: (
      <>
        <p>A weak or vague research topic will make every step after it harder. A <strong>well-defined, specific topic</strong> gives you direction, makes your methodology easier to plan, and makes your results more meaningful. A good research question should cover…</p>
        <ul className={styles.quotes}>
          <li>A real problem worth solving</li>
          <li>Something you can measure</li>
          <li>Something you can actually do <span>(given your time, budget, and equipment).</span></li>
        </ul>
        <Image className={styles.stars} src="/media/handbook/stars.webp" width={701} height={74} alt="" unoptimized />
      </>
    ),
  },
  {
    title: "Write it. Share it.",
    description: "Write a proposal, learn LaTeX and see how peer review works.",
    chapter: "proposal",
    excerpt: (
      <>
        <p>A <strong>research proposal</strong> is a detailed document designed to <u>persuade</u> reviewers that your planned research project is worth investing in (through approval/funding) and pursuing. This is done before any experimentation and does not include any analysis or discussion of results.</p>
        <p>Your proposal should contain information on what you’re investigating, how you will build up on existing solutions, and that your approach is the most conventional one.</p>
        <p><strong>Research Proposal → Research Plan → Research Paper</strong></p>
      </>
    ),
  },
  {
    title: "Learn from people doing the work",
    description: "Meet Malaysian researchers and find STEM programmes and competitions.",
    chapter: "conversations",
    excerpt: (
      <>
        <strong>List of Student Researchers (A-Z)</strong>
        <div className={styles.gallery}>
          <figure>
            <Image src="/media/handbook/chooi-je-qin.webp" width={336} height={145} alt="" unoptimized />
            <figcaption>Chooi Je Qin<small>AI Safety @ Oxford, Stats/CS/Math @ Harvard</small></figcaption>
          </figure>
          <figure>
            <Image src="/media/handbook/jia-yu-lim.webp" width={336} height={145} alt="" unoptimized />
            <figcaption>Jia Yu Lim<small>Incoming PhD in AI @ NUS, CS &amp; AI @ UM</small></figcaption>
          </figure>
        </div>
      </>
    ),
  },
].map(topic => ({ ...topic, page: pages.find(page => page.id === topic.chapter)! }));

function canHover() {
  return window.matchMedia("(min-width: 860px) and (hover: hover)").matches;
}

function HandbookDocument({ index, onChange }: { index: number; onChange: (index: number) => void }) {
  const chapter = topics[index].page;

  return (
    <div className={styles.preview} role="group" aria-label="Handbook preview">
      <div className={styles.backPage} aria-hidden="true">
        <Image src="/graphics/notion-handbook.png" width={158} height={164} alt="" />
        <span>Research <br />handbook</span>
        <div className={styles.lines} />
      </div>
      <div className={styles.document}>
        <div className={styles.toolbar}>
          <button type="button" aria-label="Previous handbook topic"
            onClick={() => onChange((index + topics.length - 1) % topics.length)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Next handbook topic"
            onClick={() => onChange((index + 1) % topics.length)}>
            <ChevronRight size={18} />
          </button>
          <a className={styles.home} href={HANDBOOK_URL} target="_blank" rel="noopener noreferrer">
            <Image src="/graphics/notion-handbook.png" width={158} height={164} alt="" />
            MYResearchGuide
          </a>
          <span aria-hidden="true">/</span>
          <span className={styles.crumb} aria-live="polite">{chapter.title}</span>
          <a className={styles.open} href={chapter.url} target="_blank" rel="noopener noreferrer"
            title="Open in Notion" aria-label={`Open ${chapter.title} in Notion`}>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className={styles.sheet}>
          {topics.map(({ page, excerpt }) => (
            <div key={page.id} className={styles.page} inert={chapter !== page}>
              <span className={styles.icon} aria-hidden="true">{page.icon}</span>
              <h4><a href={page.url} target="_blank" rel="noopener noreferrer">{page.title}</a></h4>
              {excerpt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HandbookSection() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function show(index: number) {
    setActive(index);
    setExpanded(true);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "ArrowDown") next = (index + 1) % topics.length;
    else if (event.key === "ArrowUp") next = (index + topics.length - 1) % topics.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = topics.length - 1;
    else if (event.key === "Escape") {
      setExpanded(false);
      return;
    } else return;
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <section id="handbook" className={styles.section} aria-labelledby="handbook-heading">
      <div className={styles.inner}>
        <h2 id="handbook-heading">The MYResearchGuide Handbook</h2>
        <div className={styles.showcase}>
          <div className={styles.copy}>
            <h3>Malaysia’s 1st Guide to STEM Research</h3>
            <p>Written by student researchers in Malaysia and reviewed by 10+ Malaysian researchers.</p>
          </div>
          <div className={styles.topics}
            onPointerLeave={event => {
              if (event.pointerType === "mouse" && canHover() && !event.currentTarget.querySelector(":focus-visible")) setExpanded(false);
            }}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
            }}>
            {topics.map((topic, index) => {
              const open = expanded && index === active;
              return (
                <button type="button" key={topic.title}
                  ref={node => { buttons.current[index] = node; }}
                  aria-expanded={open}
                  aria-controls={`handbook-detail-${index}`}
                  onPointerEnter={event => {
                    if (event.pointerType === "mouse" && canHover()) show(index);
                  }}
                  onFocus={event => {
                    if (event.currentTarget.matches(":focus-visible")) show(index);
                  }}
                  onClick={event => {
                    if (open && (!event.detail || !canHover())) setExpanded(false);
                    else show(index);
                  }}
                  onKeyDown={event => handleKey(event, index)}>
                  <span>{topic.title}</span>
                  <span id={`handbook-detail-${index}`} aria-hidden={!open} className={styles.detail}>
                    <span>{topic.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <HandbookDocument index={active} onChange={setActive} />
          <a className={styles.fullHandbook} href={HANDBOOK_URL} target="_blank" rel="noopener noreferrer">
            Browse the full handbook <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
