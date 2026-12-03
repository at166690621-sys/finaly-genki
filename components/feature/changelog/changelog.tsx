import type { ReactElement } from "react";
import styles from "./changelog.module.css";

const releases = [
  {
    version: "1.0.1",
    date: "2026-11-15",
    displayDate: "15 November 2026",
    title: "Website and navigation improvements.",
    changes: [
      {
        title: "Responsive navigation",
        description: "Added a hamburger menu and navigation drawer for smaller screens, with improved hero text and download button layouts.",
      },
      {
        title: "Feature previews",
        description: "Added a dedicated Features page with Hydration, Movement, and Nutrition screenshots and selectable views.",
      },
      {
        title: "About Us & changelog",
        description: "Added separate pages for the Huster Iteration community and Genki release notes.",
      },
      {
        title: "Visual updates",
        description: "Updated the logo and favicon, integrated Helvetica Now fonts, and refined spacing and alignment across the website.",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-10-30",
    displayDate: "30 October 2026",
    title: "The First version of Genki.",
    changes: [
      {
        title: "Hydration",
        description: "Log your water intake, set daily targets, and review your progress across the week.",
      },
      {
        title: "Movement",
        description: "Follow your steps and distance, set movement goals, and connect Health Connect on Android.",
      },
      {
        title: "Nutrition",
        description: "Log meals and track calories, protein, carbohydrates, fats, and fibre against your daily targets.",
      },
      {
        title: "Gen Points & community",
        description: "Earn Gen Points through movement, create a group or join with an invite code, and follow your circle's progress.",
      },
    ],
  },
] as const;

export function Changelog(): ReactElement {
  return (
    <section className={styles.section} aria-labelledby="changelog-title">
      <header className={styles.header}>
        <h1 className={styles.title} id="changelog-title">Changelog</h1>
        <p className={styles.description}>What&apos;s new in Genki.</p>
      </header>
      <div className={styles.timeline}>
        {releases.map((release) => (
          <article className={styles.release} key={release.version} aria-labelledby={`release-${release.version}`}>
            <time className={styles.date} dateTime={release.date}>{release.displayDate}</time>
            <div className={styles.content}>
              <div className={styles.releaseHeader}>
                <p className={styles.version}>Version {release.version}</p>
                <h2 className={styles.releaseTitle} id={`release-${release.version}`}>{release.title}</h2>
              </div>
              <dl className={styles.changes}>
                {release.changes.map((change) => (
                  <div className={styles.change} key={change.title}>
                    <dt>{change.title}</dt>
                    <dd>{change.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
