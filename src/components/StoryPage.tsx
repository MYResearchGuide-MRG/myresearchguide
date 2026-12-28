import type { ReactNode } from "react";
import Foot from "./Foot";
import NewNav from "./NewNav";
import PageIntro from "./PageIntro";
import styles from "./StoryPage.module.css";

type StoryProps = {
  title: string;
  intro: string;
  pattern: "crossing" | "rising";
  children: ReactNode;
};

export default function StoryPage({ title, intro, pattern, children }: StoryProps) {
  return (
    <div className={styles.page}>
      <NewNav />
      <main>
        <PageIntro title={title} intro={intro} pattern={pattern} />
        <article className={styles.story} aria-label={title}>
          {children}
        </article>
      </main>
      <Foot />
    </div>
  );
}
