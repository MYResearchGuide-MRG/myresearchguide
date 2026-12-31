import Link from "next/link";
import Image from "next/image";
import StoryPage from "@/components/StoryPage";
import MysspLink from "@/components/MysspLink";
import SpotifyIcon from "@/components/SpotifyIcon";
import { HANDBOOK_URL } from "@/data/handbook-preview";
import { SPOTIFY_SHOW, YOUTUBE_CHANNEL } from "@/data/interviews";
import FounderSignature from "./FounderSignature";
import ProjectArchive from "./ProjectArchive";
import styles from "./About.module.css";

export const metadata = {
  title: "About | MYResearchGuide",
  description: "Dun Li Chan on why he started MYResearchGuide and how Malaysian students can get started on their first STEM research project.",
};

export default function About() {
  return (
    <StoryPage
      title="About MYResearchGuide"
      intro="We help Malaysian students get started on their first STEM research project."
      pattern="rising"
    >
      <section>
        <h2>How we started</h2>
        <p>
          I <a href="https://dunlichan.com/about/#motivations">almost got kicked out of secondary school</a>{" "}
          over a science fair.
        </p>
        <p>
          I had spent close to a year on my first research project, working with
          researchers at Universiti Sains Malaysia, and had given up a good part
          of the school year to it. I reached the national selection finals, but
          was not chosen to represent Malaysia at the International Science and
          Engineering Fair (ISEF).
        </p>
        <p>
          I wanted to understand where I had fallen short. When the judges told me
          they could not disclose their feedback, I emailed the ISEF organisers to
          ask how finalists were selected.
        </p>
        <p>
          My school then asked me to write a letter of apology to the Ministry of Education.
        </p>
        <p>
          The irony is that I was one of the fortunate ones. I attended a feeder
          school with its own science research programme, for which I remain deeply
          grateful. I was upset about who had been selected for ISEF, while many
          students across Malaysia did not even know that research was open to
          them in secondary school.
        </p>
        <p>
          I honestly do not know whether I would be doing AI research today had I
          grown up in a different environment in Malaysia. A student’s school and
          family income should not decide what they get the chance to try.
          That conviction is why <Link href="/team">Hazel Lim</Link> and I
          started MYResearchGuide in 2026.
        </p>
      </section>
      <section id="what-we-do" className={styles.work}>
        <h2>What we do</h2>
        <p>
          We distilled what we had learnt into a{" "}
          <a href={HANDBOOK_URL}>
            <Image src="/graphics/notion-handbook.png" width={18} height={18} alt="" />
            research handbook
          </a>{" "}
          that guides you from choosing a topic and finding a mentor to writing your first paper.
        </p>
        <p>
          We also asked{" "}
          <Link href="/researchers">Malaysian researchers</Link>{" "}
          how they began and what went wrong along the way. Their stories are on{" "}
          <a href={SPOTIFY_SHOW} className={styles.spotify}>
            <SpotifyIcon size={18} />Spotify
          </a>{" "}and{" "}
          <a href={YOUTUBE_CHANNEL}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect y="3.5" width="24" height="17" rx="4.5" fill="#ff0033" />
              <path d="M9.6 8.3v7.4L16 12z" fill="white" />
            </svg>
            YouTube
          </a>.
        </p>
        <p>
          We then founded the{" "}
          <MysspLink className={styles.programme}>
            <span><Image src="/brands/myssp-mark.png" width={18} height={18} alt="" />Malaysia</span>{" "}
            Science Scholar’s Programme (MYSSP)
          </MysspLink>,
          Malaysia’s first STEM research mentorship programme for pre-university
          and undergraduate students. In our first year, teams of up to three
          worked with a researcher on a research problem for eight weeks.
        </p>
        <p>
          Each team wrote a paper setting out their question, their approach
          and their findings. All 13 teams
          presented their work at our{" "}
          <a href="https://myssp.myresearchguide.org/#/awards/2026">
            <Image src="/brands/myssp-mark.png" width={18} height={18} alt="" />
            first Demo Day
          </a>.
        </p>
        <ProjectArchive />
      </section>
      <section>
        <h2>What’s next</h2>
        <p>
          In{" "}
          <a href="https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/malaysia_d5dbce0d-en.html">PISA 2025</a>,
          65% of Malaysian 15-year-olds fell short of basic proficiency in
          mathematics, and 46% in science. Helping students catch up is
          rightly a priority. Yet, with{" "}
          <a href="https://belanjawan.mof.gov.my/pdf/belanjawan2026/ucapan/bs26.pdf#page=145">RM66.2 billion</a>{" "}
          allocated to the Ministry of Education in 2026, I believe we can
          also do far more for those ready to go beyond the syllabus.
        </p>
        <p>
          In{" "}
          <a href="https://www.cs.utexas.edu/~eunsol/courses/data/bitter_lesson.pdf">The Bitter Lesson</a>,
          Rich Sutton describes how often AI researchers underestimated{" "}
          <a href="https://arxiv.org/abs/2001.08361">what general learning methods could do</a>{" "}
          with more compute. I wonder how often we underestimate students
          in the same way, because we only see what they can do with the resources their
          school happens to have.
        </p>
        <p>
          On a similar note, the most valuable thing research taught me was how to
          learn on demand. That matters even more now that an AI agent can produce
          a prototype in one shot. You still have to work out how to
          test it, and suddenly you have a very good reason to learn the
          statistics you thought you would never use.
        </p>
        <p>
          More than 440 students applied for our events in our first year.
          We believe every young Malaysian deserves the chance to explore scientific
          research, and the resources to pursue it, whatever their background.
        </p>
        <p>
          <strong className={styles.goal}>Our goal is to build Malaysia’s largest research mentorship programme.</strong>
        </p>
        <p>We are only getting started.</p>
      </section>
      <FounderSignature />
      <p>
        If our vision resonates with you, join us as a{" "}
        <Link href="/partner-sponsor"><strong>Partner or Sponsor.</strong></Link>
      </p>
    </StoryPage>
  );
}
