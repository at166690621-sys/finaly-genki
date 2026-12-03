import Link from "next/link";
import type { ReactElement } from "react";
import styles from "./community.module.css";
import buttonStyles from "../../shared/action-button.module.css";

const benefits = [
  {
    title: "Build together",
    description: "Work on shared ideas and practical projects like Genki. Contribute through development, design, or testing, and gain experience alongside others.",
  },
  {
    title: "Learn from each other",
    description: "Exchange feedback, talk through challenges, and share advice on tools, interviews, and everyday work. Ask questions and share what you discover.",
  },
  {
    title: "Find your next opportunity",
    description: "Connect with others in IT, exchange job leads, and support each other through the next step, whether you are starting out or looking for a new role.",
  },
] as const;

export function Community(): ReactElement {
  return (
    <section className={styles.section} aria-labelledby="community-title">
      <header className={styles.header}>
        <h1 className={styles.title} id="community-title">Community</h1>
        <p className={styles.introduction}>
          A place for developers and people in IT to build, learn, and find
          their next opportunity together.
        </p>
      </header>
      <div className={styles.overview}>
        <h2>Grow alongside people who get it.</h2>
        <p>
          Huster Iteration brings together people who are working in IT, looking
          for opportunities, or starting their careers. Share what you know, ask
          questions, and work on ideas with others. From your first project to
          your next career move, there is room for you here.
        </p>
      </div>
      <div className={styles.benefits}>
        {benefits.map((benefit) => (
          <article className={styles.benefit} key={benefit.title}>
            <h2>{benefit.title}</h2>
            <p>{benefit.description}</p>
          </article>
        ))}
      </div>
      <section className={styles.join} aria-labelledby="join-title">
        <h2 id="join-title">Your next step starts with hello.</h2>
        <p>
          Want to join? Fill in our contact form and choose &ldquo;Join the
          community.&rdquo; Tell us a little about yourself, your interests, and
          what you&apos;d like to learn or work on. All experience levels are welcome.
        </p>
        <Link className={`${buttonStyles.button} ${styles.joinButton}`} href="/contact-us#contact-form">
          Join the community
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </section>
    </section>
  );
}
