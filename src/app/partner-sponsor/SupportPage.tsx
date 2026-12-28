import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Foot from "@/components/Foot";
import { Faq } from "@/components/Faq";
import PageIntro from "@/components/PageIntro";
import NewNav from "@/components/NewNav";
import { supportPages } from "@/data/support";
import page from "../ContentPage.module.css";
import styles from "./SupportPage.module.css";

type SupportProps = {
  kind: keyof typeof supportPages;
  intro: string;
  children: ReactNode;
  steps: { title: string; detail: ReactNode }[];
  questions: { id: string; question: string; answer: ReactNode }[];
};

export function ResourceLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("https://");
  return (
    <a className={styles.resource} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      <span>{children}</span>
      {external && <ArrowUpRight size={15} aria-hidden />}
    </a>
  );
}

export default function SupportPage({ kind, intro, children, steps, questions }: SupportProps) {
  const { title, form } = supportPages[kind];
  return (
    <div className={page.page}>
      <NewNav />
      <main>
        <div className={styles.content}>
          <PageIntro title={title} intro={intro} pattern={kind === "partnership" ? "crossing" : "rising"}>
            <div className={styles.actions}>
              <a href="#apply" className={styles.action}>How to apply <ArrowDown size={16} aria-hidden /></a>
              <Link className={styles.back} href="/partner-sponsor">
                <span>Partners &amp; Sponsors</span> <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </PageIntro>
          {children}
          <section className={styles.apply} id="apply" aria-labelledby="apply-heading">
            <h2 id="apply-heading">How to apply</h2>
            <ol>
              {steps.map(({ title, detail }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </li>
              ))}
            </ol>
            <a className={styles.action} href={form} target="_blank" rel="noopener noreferrer">
              {kind === "sponsorship" ? "Sponsorship form" : "Partnership form"}
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </section>
        </div>
        <Faq questions={questions} />
      </main>
      <Foot />
    </div>
  );
}
