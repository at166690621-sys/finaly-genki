import type { ReactElement } from "react";
import styles from "./about-us.module.css";

export function AboutUs(): ReactElement {
  return (
    <div className={styles.page}>
      <section className={styles.section} id="about" aria-labelledby="about-title">
        <h1 id="about-title" className={styles.heading}>About Us</h1>
        <div className={styles.text}>
          <p className={styles.byline}>By Huster Iteration community</p>
          <div className={styles.columns}>
            <p>
              Huster Iteration is a community of developers and people in IT who
              are working, looking for work, and building their careers. We share
              knowledge, exchange job leads, review each other&apos;s work, and
              collaborate on projects. Whether you are starting out, leading a
              team, or finding your next opportunity, there is a place for you
              to learn and grow with others. Members exchange advice on tools,
              prepare for interviews, and help each other work through technical
              challenges. Our projects offer a way to practise skills, explore
              ideas, and gain experience alongside other people. Everyone brings
              a different perspective, and we welcome people who want to
              contribute, ask questions, or take their next step in IT.
            </p>
            <p>
              Genki is one of the products we build together. It brings nutrition,
              hydration, and movement into one place to help you build everyday
              habits and follow your progress. Our members test features, share
              feedback, and suggest improvements that shape each release. Through
              practical projects like Genki, we turn shared ideas into useful
              products while gaining experience and supporting each other.
              Building together gives members room to contribute across design,
              development, and testing. Each contribution is a chance to learn
              how a product takes shape, discuss decisions, and improve the
              experience for the people using it. We want Genki to reflect that
              shared effort: thoughtful improvements, useful features, and
              everyday progress shaped by the people behind it.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}