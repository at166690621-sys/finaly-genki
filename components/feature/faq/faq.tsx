import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import styles from "../../shared/information-page.module.css";

type QuestionGroup = {
  title: string;
  questions: { question: string; answer: ReactNode }[];
};

const groups: QuestionGroup[] = [
  {
    title: "Getting started",
    questions: [
      {
        question: "What is Genki?",
        answer: <>Genki brings hydration, movement, and nutrition into one place. Track your routine, set your own goals, and follow everyday progress. Explore the <Link href="/features">Features page</Link> to see the app.</>,
      },
      {
        question: "Where can I download the app?",
        answer: <>Download the Android APK using the Download APK button on the <Link href="/#download">home page</Link>. Google Play and App Store releases are coming soon.</>,
      },
    ],
  },
  {
    title: "Your daily routine",
    questions: [
      {
        question: "How do I track hydration?",
        answer: "Log your water intake and set a daily water goal. The Hydration screen shows your daily totals and progress across the week.",
      },
      {
        question: "Where do my steps and distance come from?",
        answer: "On supported Android devices, Genki can read steps and distance from Health Connect after you grant permission. Manage the connection in the app's Health Connect settings or change access through Android's Health Connect permissions.",
      },
      {
        question: "What food information can I see?",
        answer: <>Food details show available nutrition information for your selected serving, including macros, vitamins, and fatty acids. Some nutrients may not be recorded for a particular food. See examples on the <Link href="/food">Food page</Link>.</>,
      },
      {
        question: "What are Gen Points?",
        answer: "Gen Points turn recorded steps and movement pace into a daily score. Set a points goal and follow your progress throughout the day.",
      },
    ],
  },
  {
    title: "Community & privacy",
    questions: [
      {
        question: "How do I join a group in the app?",
        answer: "Open Groups to create your own circle or join a group using an invite code. Review your sharing preferences to choose what progress you share with your group.",
      },
      {
        question: "How can I join the developer community?",
        answer: <>Visit the <Link href="/community">Community page</Link> to learn about Huster Iteration. Then use the <Link href="/contact-us">contact form</Link>, choose “Join the community,” and introduce yourself.</>,
      },
      {
        question: "Can I delete my account?",
        answer: "Yes. Open Settings, select Delete account, and follow the confirmation steps. If you own a group, transfer ownership or delete the group before deleting your account.",
      },
      {
        question: "How is my information handled?",
        answer: <>Read our <Link href="/privacy-policy">Privacy Policy</Link> for information about account details, activity syncing, group sharing, analytics, and your controls.</>,
      },
    ],
  },
];

export function Faq(): ReactElement {
  return (
    <section className={styles.section} aria-labelledby="faq-title">
      <header className={styles.header}>
        <h1 className={styles.title} id="faq-title">FAQ</h1>
        <p className={styles.subtitle}>A little clarity for your next step. Find answers about Genki, your routine, and the community.</p>
      </header>
      {groups.map((group, groupIndex) => (
        <section className={styles.group} key={group.title} aria-labelledby={`faq-group-${groupIndex}`}>
          <h2 className={styles.groupTitle} id={`faq-group-${groupIndex}`}>{group.title}</h2>
          <div>
            {group.questions.map((item) => (
              <details className={styles.question} key={item.question}>
                <summary><h3>{item.question}</h3><span className={styles.icon} aria-hidden="true" /></summary>
                <p className={styles.answer}>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <footer className={styles.footer}>
        <h2>Still have a question?</h2>
        <p>We&apos;d like to hear from you. <Link href="/contact-us">Get in touch.</Link></p>
      </footer>
    </section>
  );
}
