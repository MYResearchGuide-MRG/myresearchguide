import Link from "next/link";
import StoryPage from "@/components/StoryPage";
import MysspLink from "@/components/MysspLink";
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
          I’d spent close to a year working on my first research project
          with researchers at Universiti Sains Malaysia. I skipped a good
          part of the school year for it, made it to the national selection
          finals and didn’t get to represent Malaysia at the International
          Science and Engineering Fair (ISEF).
        </p>
        <p>
          I wanted to know where I went wrong. The judges told me they couldn’t
          disclose their feedback, so I emailed the ISEF organisers to ask how
          they chose the finalists. My school then asked me to write an apology
          letter to the Ministry of Education.
        </p>
        <p>
          What’s ironic is that I was still one of the luckier ones. I went
          to a feeder school with its own science research programme,
          something I’m still very grateful for. I was upset about who got
          selected to go to ISEF when a lot of students in Malaysia didn’t
          even know they could do research in secondary school.
        </p>
        <p>
          I honestly don’t know if I’d be doing AI research today had I gone
          to a different school. I think it’s unfair how much of a say your
          school and your family’s income have in what you get to try.
          That’s why <Link href="/team">Hazel Lim</Link> and I started
          MYResearchGuide in 2026.
        </p>
      </section>
      <section>
        <h2>What we do</h2>
        <p>
          We put what we’d learnt into a <a href={HANDBOOK_URL}>research handbook</a>.
          You can use it to start your own research journey, from choosing
          a topic to finding a mentor and writing your first paper.
        </p>
        <p>
          We also asked <Link href="/researchers">Malaysian researchers</Link> how
          they got started and what went wrong along the way. Listen on{" "}
          <a href={SPOTIFY_SHOW}>Spotify</a> or watch them on{" "}
          <a href={YOUTUBE_CHANNEL}>YouTube</a>.
        </p>
        <p>
          We also founded the <MysspLink>Malaysia Science Scholar’s Programme (MYSSP)</MysspLink>,
          Malaysia’s first STEM research mentorship programme for pre-university
          and undergraduate students. We pair each team of up to three students
          with a researcher to work on a research problem for eight weeks.
        </p>
        <p>
          Each team writes a paper explaining the question they set out to
          answer, how they went about it and what they found. All 13 teams
          presented their work at our{" "}
          <a href="https://myssp.myresearchguide.org/#/awards/2026">first Demo Day</a>.
        </p>
        <ProjectArchive />
      </section>
      <section>
        <h2>What’s next</h2>
        <p>
          In{" "}
          <a href="https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/malaysia_d5dbce0d-en.html">PISA 2025</a>,
          65% of Malaysian 15-year-olds fell short of basic proficiency in
          maths and 46% in science. I get why helping students catch up is
          a priority. But with{" "}
          <a href="https://belanjawan.mof.gov.my/pdf/belanjawan2026/ucapan/bs26.pdf#page=145">RM66.2 billion</a>{" "}
          allocated to the Ministry of Education in 2026, I think we can
          afford to do a lot more for students who want to go beyond the
          syllabus too.
        </p>
        <p>
          In{" "}
          <a href="https://www.cs.utexas.edu/~eunsol/courses/data/bitter_lesson.pdf">The Bitter Lesson</a>,
          Rich Sutton writes about how often AI researchers underestimated{" "}
          <a href="https://arxiv.org/abs/2001.08361">what general learning methods could do</a>{" "}
          with more compute. I wonder how often we underestimate students
          because we only see what they can do with the resources their
          school happens to have.
        </p>
        <p>
          The most useful thing I picked up from research was how to learn
          on demand. I think that matters even more now that you can one-shot
          a prototype with an AI agent. You still have to work out how to
          test it, and suddenly you have a very good reason to learn the
          statistics you thought you’d never use.
        </p>
        <p>
          We received 300+ applications in our first year. We believe every
          young Malaysian deserves the chance to explore scientific research
          and the resources to pursue it, regardless of their background.
        </p>
        <p>
          <strong className={styles.goal}>Our eventual goal is to build Malaysia’s largest research mentorship programme.</strong>
        </p>
      </section>
      <FounderSignature />
    </StoryPage>
  );
}
