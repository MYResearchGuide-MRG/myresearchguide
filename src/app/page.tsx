import { Faq } from "@/components/Faq";
import Foot from "@/components/Foot";
import NewNav from "@/components/NewNav";
import ResearchLanding from "@/components/ResearchLanding";
import styles from "@/components/ResearchLanding.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <NewNav />
      <ResearchLanding />
      <Faq />
      <Foot />
    </main>
  );
}
