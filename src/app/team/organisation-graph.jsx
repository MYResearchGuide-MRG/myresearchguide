/* eslint-disable @next/next/no-img-element */
"use client";

import { ExternalLink, ChevronRight, Linkedin, X } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useHydrationSafeReducedMotion } from "@/components/ui/use-hydration-safe-reduced-motion";
import DepartmentHeaderGraphic from "./department-header-graphic";
import { advisors, departments, people } from "./organisation-data";
import styles from "./organisation.module.css";

const tierLabels = {
  executive: "Executive leadership",
  director: "Department director",
  member: "Team member",
  advisor: "Advisor",
};

const departmentNames = new Map(departments.map((department) => [department.id, department.name]));

function classNames(...classList) {
  return classList.filter(Boolean).join(" ");
}

const EASE = [0.22, 1, 0.36, 1];

// Container drives the cascade; cards opt in by declaring `cardVariants`.
const groupVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

// prefers-reduced-motion resolves false during SSR and the first client paint,
// so cards can briefly commit the `hidden` keyframe before the real value
// arrives. Both labels here settle on the neutral state, which clears that
// stale inline transform instead of leaving the grid shrunk and offset.
const staticGroupVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0, delayChildren: 0 } },
};

const staticCardVariants = {
  hidden: { opacity: 1, y: 0, scale: 1, transition: { duration: 0 } },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0 } },
};

// Matches the fade-up reveal used by the About/Mission sections.
function Reveal({ children, className, delay = 0, reduced }) {
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// Same reveal, but children cascade in one after another.
function StaggerGroup({ children, className, reduced, as: Tag = motion.div }) {
  return (
    <Tag
      className={className}
      variants={reduced ? staticGroupVariants : groupVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
    >
      {children}
    </Tag>
  );
}

// Cards animate transform via motion, so CSS only owns colour on hover.
function cardMotion(reduced) {
  // Variants stay declared either way so the card always has a definition for
  // whichever label the parent group is on; dropping them mid-flight would
  // freeze the card on its last committed keyframe.
  return reduced
    ? { variants: staticCardVariants }
    : {
        variants: cardVariants,
        whileHover: { y: -6, transition: { duration: 0.3, ease: EASE } },
        whileTap: { scale: 0.985, transition: { duration: 0.12 } },
      };
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function Avatar({ person, size = "member" }) {
  const [failedImage, setFailedImage] = useState(null);
  const canShowImage = Boolean(person.image && failedImage !== person.image);

  return (
    <span className={classNames(styles.avatar, styles[`avatar${size[0].toUpperCase()}${size.slice(1)}`])}>
      {canShowImage ? (
        <img
          src={person.image}
          alt={`${person.name} portrait`}
          onError={() => setFailedImage(person.image)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(person.name)}</span>
      )}
    </span>
  );
}

/* Persistent chevron so it reads as "there is more behind this card" without
   needing a hover to discover it. */
function MoreCue({ label }) {
  return (
    <span className={styles.moreCue}>
      <span className={styles.moreCueText}>{label}</span>
      <ChevronRight size={15} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

function PersonNode({ person, variant, onSelect, reduced }) {
  return (
    <motion.button
      type="button"
      className={classNames(styles.personNode, styles[`personNode${variant[0].toUpperCase()}${variant.slice(1)}`])}
      onClick={() => onSelect(person)}
      data-person-control="true"
      {...cardMotion(reduced)}
    >
      <Avatar person={person} size={variant} />
      <span className={styles.plate}>
        <span className={styles.personName}>{person.name}</span>
        <span className={styles.personTitle}>{person.title}</span>
        <MoreCue label="credentials" />
      </span>
    </motion.button>
  );
}

function ProfileDrawer({ person, onClose }) {
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!person) return undefined;

    const previousFocus = document.activeElement;
    const drawer = drawerRef.current;
    const focusableSelector =
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = drawer?.querySelectorAll(focusableSelector) || [];

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // See DepartmentDrawer: the parent owns the body scroll lock.
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [onClose, person]);

  if (!person) return null;

  const profileTitleId = `profile-title-${person.id}`;

  return (
    <div
      className={styles.profileLayer}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        ref={drawerRef}
        className={styles.profileDrawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby={profileTitleId}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.profileClose}
          onClick={onClose}
          aria-label="Close profile"
          title="Close profile"
        >
          <X size={20} strokeWidth={1.8} aria-hidden="true" />
        </button>

        <div className={styles.profileIntro}>
          <Avatar person={person} size="profile" />
          <div>
            <p className={styles.profileTier}>{person.role || tierLabels[person.tier]}</p>
            <h2 id={profileTitleId}>{person.name}</h2>
            <p className={styles.profileRole}>{person.title}</p>
          </div>
        </div>

        {person.departments?.length > 0 ? (
          <section className={styles.profileSection} aria-labelledby={`${profileTitleId}-departments`}>
            <h3 id={`${profileTitleId}-departments`}>Departments</h3>
            <div className={styles.profileDepartments}>
              {person.departments.map((departmentId) => (
                <span key={departmentId} className={styles.profileDepartment}>
                  {departmentNames.get(departmentId)}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        {person.education ? (
          <section className={styles.profileSection} aria-labelledby={`${profileTitleId}-education`}>
            <h3 id={`${profileTitleId}-education`}>Education</h3>
            <p>{person.education}</p>
          </section>
        ) : null}

        {person.links?.length > 0 ? (
          <section className={styles.profileSection} aria-labelledby={`${profileTitleId}-links`}>
            <h3 id={`${profileTitleId}-links`}>Links</h3>
            <div className={styles.profileLinks}>
              {person.links.map((link) => (
                <a key={link.url} className={styles.profileLink} href={link.url} target="_blank" rel="noreferrer">
                  {link.label === "LinkedIn" ? <Linkedin size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}
                  {link.label}
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </aside>
    </div>
  );
}

function AdvisorCard({ person, onSelect, reduced }) {
  return (
    <motion.button
      type="button"
      className={styles.advisorCard}
      onClick={() => onSelect(person)}
      data-person-control="true"
      {...cardMotion(reduced)}
    >
      <Avatar person={person} size="advisor" />
      <span className={styles.plate}>
        <span className={styles.advisorCopy}>
          <span className={styles.advisorName}>{person.name}</span>
          <span className={styles.advisorTitle}>{person.title}</span>
          {person.role ? <span className={styles.advisorRole}>{person.role}</span> : null}
        </span>
        <MoreCue label="credentials" />
      </span>
    </motion.button>
  );
}

/* ---- Department tree: a branch drops from every department to its people. */
function countLabel(count) {
  return `${count} ${count === 1 ? "person" : "people"}`;
}

/* Director first, then members. */
function departmentRoster(department, peopleById) {
  const director = department.directorId ? peopleById.get(department.directorId) : null;
  const members = department.memberIds.map((id) => peopleById.get(id)).filter(Boolean);
  return director ? [director, ...members] : members;
}

function DepartmentBranch({ department, index, onSelect, peopleById, reduced }) {
  const ref = useRef(null);
  const shown = useInView(ref, { once: true, amount: 0.3 });
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const active = hovered || keyboardFocused;
  const roster = departmentRoster(department, peopleById);

  return (
    <section
      ref={ref}
      className={styles.treeBranch}
      aria-label={`${department.name} people`}
      data-shown={shown}
      /* Cascade across a desktop row of three. */
      style={{ "--column": index % 3 }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setKeyboardFocused(false)}
    >
      <div className={styles.treeRoot}>
        <DepartmentHeaderGraphic icon={department.icon} seed={index} shown={shown} active={active} reduced={reduced} />
        <div className={styles.treeRootCopy}>
          <h3>{department.name}</h3>
          <span className={styles.treeRootMeta}>{countLabel(roster.length)}</span>
        </div>
      </div>
      <ul className={styles.treeLeaves}>
        {roster.map((person, row) => (
          <li key={person.id} className={styles.treeLeaf} style={{ "--row": row }}>
            <button type="button" className={styles.treeLeafButton} onClick={() => onSelect(person)} data-person-control="true">
              <Avatar person={person} size="member" />
              <span className={styles.deptPersonCopy}>
                <span className={styles.deptPersonName}>{person.name}</span>
                {person.id === department.directorId ? <span className={styles.deptPersonRole}>Director</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DepartmentTree({ onSelect, peopleById, reduced }) {
  return (
    <div className={styles.deptTree}>
      {departments.map((department, index) => (
        <DepartmentBranch
          key={department.id}
          department={department}
          index={index}
          onSelect={onSelect}
          peopleById={peopleById}
          reduced={reduced}
        />
      ))}
    </div>
  );
}

export default function OrganisationGraph() {
  const [activePersonId, setActivePersonId] = useState(null);
  const peopleById = useMemo(() => new Map(people.map((person) => [person.id, person])), []);
  const allProfilesById = useMemo(
    () => new Map([...people, ...advisors].map((person) => [person.id, person])),
    [],
  );
  const activeProfile = activePersonId ? allProfilesById.get(activePersonId) : null;
  const handlePersonSelect = useCallback((person) => {
    setActivePersonId(person.id);
  }, []);

  const handleProfileClose = useCallback(() => {
    setActivePersonId(null);
  }, []);

  const overlayOpen = Boolean(activeProfile);
  useEffect(() => {
    if (!overlayOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [overlayOpen]);

  const directors = people.filter((person) => person.tier === "director");
  const executives = people.filter((person) => person.tier === "executive");
  const prefersReducedMotion = useHydrationSafeReducedMotion();

  return (
    <section className={styles.organisation} id="organisation" aria-label="Advisors and organisation">
      <section className={styles.advisorsSection} aria-labelledby="advisors-title">
        <Reveal className={styles.advisorsHeader} reduced={prefersReducedMotion}>
          <h2 id="advisors-title" className={styles.advisorsTitle}>
            Board of <span>Advisors.</span>
          </h2>
          <p>Guidance from researchers and professionals who help the organisation grow with care.</p>
        </Reveal>
        <StaggerGroup className={styles.advisorGrid} reduced={prefersReducedMotion}>
          {advisors.map((person) => (
            <AdvisorCard
              key={person.id}
              person={person}
              onSelect={handlePersonSelect}
              reduced={prefersReducedMotion}
            />
          ))}
        </StaggerGroup>
      </section>

      <section aria-labelledby="organisation-title">
      <Reveal className={styles.organisationHeader} reduced={prefersReducedMotion}>
        <h2 id="organisation-title" className={styles.organisationTitle}>
          Meet the
          <span>Team.</span>
        </h2>
        <p className={styles.organisationSubtitle}>
          Meet the team of individuals committed to democratising STEM research opportunities for youth across Malaysia.
        </p>
      </Reveal>

      <div className={styles.graphSurface}>
        <div className={styles.desktopGraph}>
          <Reveal className={styles.graphLayer} reduced={prefersReducedMotion}>
            <div className={styles.layerHeading}>
              <h2>Executive Leadership</h2>
            </div>
            <StaggerGroup className={styles.leadershipGrid} reduced={prefersReducedMotion}>
              {executives.map((person) => (
                <PersonNode
                  key={person.id}
                  person={person}
                  variant="executive"
                  onSelect={handlePersonSelect}
                  reduced={prefersReducedMotion}
                />
              ))}
            </StaggerGroup>
          </Reveal>

          <div className={styles.connector} aria-hidden="true" />

          <Reveal className={styles.graphLayer} reduced={prefersReducedMotion}>
            <div className={styles.layerHeading}>
              <h2>Department Directors</h2>
            </div>
            <StaggerGroup className={styles.directorGrid} reduced={prefersReducedMotion}>
              {directors.map((person) => (
                <PersonNode
                  key={person.id}
                  person={person}
                  variant="director"
                  onSelect={handlePersonSelect}
                  reduced={prefersReducedMotion}
                />
              ))}
            </StaggerGroup>
          </Reveal>

          <div className={styles.connector} aria-hidden="true" />

          <Reveal className={styles.graphLayer} reduced={prefersReducedMotion}>
            <div className={styles.layerHeading}>
              <h2>Departments</h2>
            </div>
            <DepartmentTree onSelect={handlePersonSelect} peopleById={peopleById} reduced={prefersReducedMotion} />
          </Reveal>

        </div>

        <div className={styles.mobileGraph}>
          <div className={styles.mobileLayer}>
            <div className={styles.layerHeading}>
              <h2>Executive Leadership</h2>
            </div>
            <StaggerGroup className={styles.mobilePeopleList} reduced={prefersReducedMotion}>
              {executives.map((person) => (
                <PersonNode
                  key={person.id}
                  person={person}
                  variant="executive"
                  onSelect={handlePersonSelect}
                  reduced={prefersReducedMotion}
                />
              ))}
            </StaggerGroup>
          </div>

          <div className={styles.mobileLayer}>
            <div className={styles.layerHeading}>
              <h2>Department Directors</h2>
            </div>
            <StaggerGroup className={styles.mobilePeopleList} reduced={prefersReducedMotion}>
              {directors.map((person) => (
                <PersonNode
                  key={person.id}
                  person={person}
                  variant="director"
                  onSelect={handlePersonSelect}
                  reduced={prefersReducedMotion}
                />
              ))}
            </StaggerGroup>
          </div>

          <div className={styles.mobileLayer}>
            <div className={styles.layerHeading}>
              <h2>Departments</h2>
            </div>
            <DepartmentTree onSelect={handlePersonSelect} peopleById={peopleById} reduced={prefersReducedMotion} />
          </div>
        </div>
      </div>
      </section>

      <ProfileDrawer person={activeProfile} onClose={handleProfileClose} />
    </section>
  );
}
