/* eslint-disable @next/next/no-img-element */
import styles from "./Carousel.module.css";

const logos = [
  "Harvard", "MIT", "Imperial", "NTU", "Caltech", "Stanford",
  "Oxford", "Cornell", "UCL", "Cambridge", "NUS", "Meta",
];

function logoSources(name) {
  const src = `/carousel/transparent/${name}.webp`;
  if (name === "MIT" || name === "Meta") return { src };
  const compact = `/carousel/transparent/compact/${name}.webp`;
  return { src: compact, srcSet: `${compact} 2x, ${src} 3x` };
}

function LogoGroup({ duplicate = false }) {
  return (
    <ul className={styles.group} aria-hidden={duplicate || undefined}>
      {logos.map((name) => (
        <li className={styles.item} key={name}>
          <img
            {...logoSources(name)}
            alt={duplicate ? "" : name}
            title={duplicate ? undefined : name}
            width={100}
            height={64}
            className={styles.logo}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            draggable={false}
          />
        </li>
      ))}
    </ul>
  );
}

export default function Carousel() {
  return (
    <section
      id="researcher-affiliations"
      className={styles.section}
      aria-labelledby="affiliations-caption"
    >
      <p id="affiliations-caption" className={styles.caption}>
        MYResearchGuide is backed by a community of researchers affiliated with
      </p>
      <div
        className={styles.viewport}
        tabIndex={0}
        role="region"
        aria-label="Researcher affiliations. Hover or use keyboard focus to pause the logos."
      >
        <div className={styles.track}>
          <LogoGroup />
          <LogoGroup duplicate />
        </div>
      </div>
    </section>
  );
}
