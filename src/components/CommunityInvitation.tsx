import { ArrowUpRight } from "lucide-react";
import DiscordIcon from "./DiscordIcon";
import styles from "./CommunityInvitation.module.css";

// Decorative connections, not a live map of member locations.
const cities = {
  penang: [68, 132],
  kualaLumpur: [112, 205],
  johorBahru: [177, 258],
  kualaTerengganu: [158, 135],
  kuching: [389, 256],
  miri: [505, 165],
  kotaKinabalu: [572, 114],
  tawau: [637, 170],
} as const;

type City = keyof typeof cities;
const routes: [City, City, number][] = [
  ["kualaLumpur", "kotaKinabalu", 225],
  ["kuching", "kualaLumpur", 132],
  ["johorBahru", "miri", 105],
  ["kotaKinabalu", "kuching", 67],
  ["kualaLumpur", "penang", 33],
  ["penang", "kualaTerengganu", 49],
  ["tawau", "kotaKinabalu", 48],
  ["kualaLumpur", "johorBahru", 31],
];

function CommunityMap() {
  return (
    <svg viewBox="0 0 720 320" className={styles.map} aria-hidden="true">
      <image href="/graphics/malaysia-dots.webp" width="720" height="320" />
      {routes.map(([from, to, lift], index) => {
        const [x, y] = cities[from];
        const [endX, endY] = cities[to];
        const path = `M${x} ${y} Q${(x + endX) / 2} ${(y + endY) / 2 - lift} ${endX} ${endY}`;
        return (
          <g key={from + to} fill="none" stroke="white">
            <path d={path} strokeOpacity=".38" />
            <path
              d={path}
              pathLength="100"
              className={styles.signal}
              style={{ animationDelay: `${-index * 1.87}s` }}
            />
          </g>
        );
      })}
      {Object.entries(cities).map(([city, [x, y]]) => (
        <g key={city} transform={`translate(${x} ${y})`}>
          <circle r="9" fill="black" fillOpacity=".45" stroke="white" strokeOpacity=".38" />
          <circle r="3.5" fill="white" className={styles.node} />
        </g>
      ))}
    </svg>
  );
}

export default function CommunityInvitation() {
  return (
    <section
      id="community-invitation"
      className={styles.section}
      aria-labelledby="community-invitation-title"
    >
      <div className={styles.banner}>
        <div className={styles.content}>
          <h2 id="community-invitation-title" className={styles.title}>
            Curious about STEM research?
            <span>Find your community.</span>
          </h2>
          <a
            href="https://discord.gg/V5mRRsa2QS"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primary}
          >
            <DiscordIcon size={22} />
            Join our Discord
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <CommunityMap />
      </div>
    </section>
  );
}
