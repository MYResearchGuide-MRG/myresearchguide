import { GraduationCap, MessagesSquare, Radio } from "lucide-react";
import Link from "next/link";
import { supportPages } from "@/data/support";
import SupportPage from "../SupportPage";
import styles from "../SupportPage.module.css";

export const metadata = {
  title: "Become a partner | MYResearchGuide",
  description: "Propose a workshop, mentorship project or outreach collaboration with MYResearchGuide to help Malaysian students explore STEM research.",
};

const ideas = [
  { icon: MessagesSquare, title: "Host a workshop", text: "Bring a researcher to your campus or online community to walk students through a project, from the first question to the final paper." },
  { icon: GraduationCap, title: "Mentor a student team", text: "Introduce students to a research group at your institution and propose a project they could work on with a mentor." },
  { icon: Radio, title: "Reach more students", text: "Share research opportunities with your school or student society, or invite our team to an information session." },
];

const questions = [
  {
    id: "eligibility", question: "Can our student society become a partner?",
    answer: "Yes. Tell us which students you reach and what you’d like to organise. If your society doesn’t have a website, you can share a social media profile instead.",
  },
  {
    id: "location", question: "Can we partner from outside Malaysia?",
    answer: "Yes. You can work with us from abroad. For example, a researcher at your university could run an online workshop for students in Malaysia.",
  },
  {
    id: "sponsorship", question: "Should we apply as a partner or a sponsor?",
    answer: <>Use the partnership form to plan an activity together, mentor students or share opportunities. If you’d like to contribute funding, equipment or services in return for sponsor benefits, see our <Link href={supportPages.sponsorship.href}>sponsorship tiers</Link>.</>,
  },
  {
    id: "idea", question: "How much detail should we include in our idea?",
    answer: "Describe the activity, who it’s for and what you’d like each team to do. For a workshop, for example, you could suggest a topic, tell us who would attend and say whether you need help finding a speaker.",
  },
  {
    id: "review", question: "What happens after we apply?",
    answer: "Our committee reviews your idea and may invite you to an online meeting. If we decide to work together, we’ll draft a memorandum of understanding that sets out each team’s responsibilities.",
  },
];

export default function PartnershipPage() {
  return (
    <SupportPage kind="partnership"
      questions={questions}
      intro="Bring research to Malaysian students through your university, student society or organisation, wherever you’re based."
      steps={[
        {
          title: "Introduce your organisation",
          detail: "Include your website or social profile and your representative’s email address in the form.",
        },
        {
          title: "Share your idea",
          detail: "Tell us what you’d like to do together, who it would help and what each team could contribute.",
        },
        {
          title: "Discuss next steps",
          detail: "We’ll review your idea and may invite you to an online meeting. If we agree to proceed, we’ll draft a memorandum of understanding.",
        },
      ]}>
      <section>
        <h2>Ways to collaborate</h2>
        <div className={styles.ideas}>
          {ideas.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon size={26} strokeWidth={1.5} aria-hidden />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </SupportPage>
  );
}
