import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import SupportPage, { ResourceLink } from "../SupportPage";
import styles from "../SupportPage.module.css";

export const metadata = {
  title: "Become a sponsor | MYResearchGuide",
  description: "Compare MYResearchGuide sponsorship tiers and benefits, explore in-kind contributions and apply to support student research in Malaysia.",
};

const slip = "https://docs.google.com/document/d/1MC2_zb0O3nDlk5gzLa_luPrgZ4FAzqEjkX9KNTIc3Bg/edit?usp=sharing";

// Each tier includes all benefits below it.
const tiers = [
  { name: "Platinum", range: "RM7,500+", benefits: [
    "Feature in the annual newsletter",
    "Dedicated email to our mailing list",
  ] },
  { name: "Gold", range: "RM3,000–7,499", benefits: [
    "30–60 second video during event breaks",
    "Complimentary networking passes",
    "Panel or keynote speaking opportunity",
    "Promotional booth at in-person events",
  ] },
  { name: "Silver", range: "RM1,000–2,999", benefits: [
    "Event bunting on request",
    "Recognition by the event host",
  ] },
  { name: "Bronze", range: "RM500–999", benefits: [
    "Logo on promotional materials",
    "Sponsored items in participant gift bags",
    "Logo on event posters and a website listing",
  ] },
];
const benefits = tiers.flatMap(({ benefits }, index) =>
  benefits.map(label => ({ label, through: index }))
).sort((a, b) => b.through - a.through);

function TierLabel({ name, range, level }: typeof tiers[number] & { level: number }) {
  return (
    <span className={styles.tier} data-tier={name}>
      <span className={styles.tierName}>
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
          <path d={`M1 ${14 - 2*level} l9 -4 9 4 -9 4Z`} />
          {Array.from({ length: level - 1 }, (_, i) =>
            <path key={i} d={`M1 ${18 - 2*level + i*4} l9 4 9 -4`} />)}
        </svg>
        {name}
      </span>
      <small>{range}</small>
    </span>
  );
}

const questions = [
  {
    id: "recognition", question: "Where will our logo appear?",
    answer: "Every tier includes your logo on promotional materials and event posters, plus a listing on our website. Logo size and placement depend on your tier.",
  },
  {
    id: "events", question: "Which tiers include a booth or a speaking slot?",
    answer: "Gold and Platinum include a booth at in-person events and the opportunity to join a panel or give a keynote. Tell us which format you’re interested in when we discuss your sponsorship.",
  },
  {
    id: "combined", question: "Can we combine cash and in-kind contributions?",
    answer: "Yes. Once our Board of Executive Directors approves an in-kind contribution, its fair market value counts towards your tier alongside any cash you give. For example, RM600 in cash and RM400 in equipment would qualify for Silver.",
  },
  {
    id: "duration", question: "When do our benefits start?",
    answer: "Benefits start on the date your agreement begins and run for 12 months unless both parties agree to a different term.",
  },
  {
    id: "documents", question: "What do we need to submit?",
    answer: <>Make a copy of the <a href={slip} target="_blank" rel="noopener noreferrer">confirmation slip</a>, fill it in and save it as a PDF. Sign in to Google to upload the PDF with your organisation’s contact details.</>,
  },
];

export default function SponsorshipPage() {
  return (
    <SupportPage kind="sponsorship"
      questions={questions}
      intro="Help Malaysian students take on their first research project. Support our programmes with funding, goods or services."
      steps={[
        {
          title: "Choose your contribution",
          detail: <>Compare the <ResourceLink href="#tiers">sponsorship tiers</ResourceLink> above and decide how much to give in cash, goods or services.</>,
        },
        {
          title: "Complete the form",
          detail: <>Save a completed copy of the <ResourceLink href={slip}>confirmation slip</ResourceLink> as a PDF. Sign in to Google and attach it to the form with your contact details.</>,
        },
        {
          title: "Confirm your benefits",
          detail: "We’ll email you to arrange a meeting and confirm your sponsorship tier and benefits.",
        },
      ]}>
      <section>
        <h2 id="tiers" className={styles.tiers}>Sponsorship tiers</h2>
        <p className={styles.tierTerms}>Benefits last 12 months from the start of your agreement unless both parties agree otherwise. Logo size and placement vary by tier.</p>
        <table className={styles.comparison} aria-label="Benefits by sponsorship tier">
          <thead>
            <tr>
              <th scope="col">Benefits</th>
              {tiers.map((tier, index) => (
                <th scope="col" key={tier.name}><TierLabel {...tier} level={tiers.length - index} /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {benefits.map(({ label, through }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {tiers.map(({ name }, index) => (
                  <td key={name}>
                    {index <= through ? <Check size={17} aria-hidden /> : <span aria-hidden>–</span>}
                    <span className="sr-only">{index <= through ? "Included" : "Not included"}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.tierList}>
          {tiers.map((tier, index) => (
            <details key={tier.name}>
              <summary><TierLabel {...tier} level={tiers.length - index} /><ChevronDown size={18} aria-hidden /></summary>
              <ul>{benefits.filter(b => index <= b.through).map(({ label }) => (
                <li key={label}><Check size={16} aria-hidden />{label}</li>
              ))}</ul>
            </details>
          ))}
        </div>
        <section id="in-kind" className={styles.inKind} aria-labelledby="in-kind-title">
          <div>
            <h3 id="in-kind-title">Offer in-kind support</h3>
            <p>Can you offer cloud compute credits or AI credits for student research? We also welcome lab equipment, software licences and venues.</p>
          </div>
          <a className={styles.action} href="mailto:myresearchguide.org@gmail.com?subject=In-kind%20sponsorship%20offer">
            Email an in-kind offer <ArrowUpRight size={16} aria-hidden />
          </a>
        </section>
      </section>
    </SupportPage>
  );
}
