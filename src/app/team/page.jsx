import Committees from "./committees";
import Header from "./header";
import Foot from "@/components/Foot";
import NewNav from "@/components/NewNav";
import styles from "../ContentPage.module.css";

export const metadata = {
  title: "The team | MYResearchGuide",
  description: "Meet the student volunteers and advisors behind MYResearchGuide and the Malaysia Science Scholar’s Programme.",
};

export default function Page() {
  return (
    <main className={`${styles.page} relative min-h-screen bg-site-background overflow-x-hidden`}>
      <div className="relative z-10">
        <NewNav />
        <Header />
        <Committees />
        <Foot />
      </div>
    </main>
  );
}
