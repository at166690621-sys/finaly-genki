import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import styles from "../../shared/information-page.module.css";

const sections: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "about-this-policy",
    title: "About this policy",
    content: <p>This page explains how Genki, developed by the Huster Iteration community, handles information through the app and this website. It covers account information, health and activity features, community sharing, and ways to manage your data.</p>,
  },
  {
    id: "information-you-provide",
    title: "Information you provide",
    content: <><p>When you create an account or set up a profile, Genki processes account and profile details such as your email address, name, date of birth, gender, height, weight, goals, and routine preferences, depending on what you enter.</p><p>When you use tracking features, Genki stores the meal entries, water logs, activity information, and targets you provide to show your routine and progress. Group features may also use a display name, profile image, group details, and images you choose to upload.</p></>,
  },
  {
    id: "health-connect",
    title: "Health Connect",
    content: <><p>If you connect Health Connect on a supported Android device and grant access, Genki reads steps, available distance records, and step intervals to calculate activity and Gen Points. Synced activity is sent to Genki&apos;s backend to save progress for your account.</p><p>You can manage the connection from the app&apos;s Health Connect settings and revoke access through Android&apos;s Health Connect permissions. Revoking access stops future reads; it does not by itself remove activity that was already saved to your account.</p></>,
  },
  {
    id: "how-information-is-used",
    title: "How information is used",
    content: <p>Genki uses account details to sign you in and maintain your profile. Profile preferences, food entries, hydration logs, and activity records support daily targets, progress views, movement scores, and the group features you choose to use. Information sent when you contact us is used to understand and respond to your message.</p>,
  },
  {
    id: "group-sharing",
    title: "Group sharing",
    content: <p>Joining a group enables community features. Your profile and selected progress information may be visible to other members according to the group features and your sharing choices. Review the group&apos;s sharing settings before contributing information, and use the in-app controls to update sharing preferences or leave a group.</p>,
  },
  {
    id: "storage-and-services",
    title: "Storage and services",
    content: <><p>Genki uses Supabase services for authentication, account data, tracking records, and uploaded group media. Information needed to operate these features is processed by those services. The native app stores session credentials using device secure storage; the web version uses browser storage for session persistence.</p><p>When analytics is enabled, the app uses PostHog to record screen visits and app lifecycle events. Signed-in activity can be associated with your account identifier. Session replay and automatic interaction capture are disabled in the current app configuration.</p></>,
  },
  {
    id: "contact-form",
    title: "Contact form",
    content: <p>The website contact form sends your name, email address, selected topic, and message to Formspree, the service that processes contact submissions for Genki. We use this information to respond to your enquiry.</p>,
  },
  {
    id: "your-controls",
    title: "Your controls and deletion",
    content: <><p>You can edit profile details and preferences in Settings, manage Health Connect access, and change group-sharing choices. The Delete account screen lets you request account deletion after confirming your choice. If you own a group, transfer ownership or delete that group first.</p><p>The account-deletion process removes the account and performs cleanup of associated group media. For questions about saved information, deletion, or data that remains after a request, use the <Link href="/contact-us">contact form</Link>.</p></>,
  },
  {
    id: "updates-and-contact",
    title: "Updates and contact",
    content: <p>We may update this page as Genki&apos;s features and data handling change. The date above identifies the latest revision. If you have a question about this policy or how information is used, <Link href="/contact-us">contact us</Link>.</p>,
  },
];

export function PrivacyPolicy(): ReactElement {
  return (
    <section className={styles.section} aria-labelledby="privacy-title">
      <header className={styles.header}>
        <h1 className={styles.title} id="privacy-title">Privacy Policy</h1>
        <p className={styles.subtitle}>Understand what you share, how Genki uses it, and the controls available to you.</p>
        <p className={styles.updated}>Last updated <time dateTime="2026-11-30">30 November 2026</time></p>
      </header>
      <div className={styles.policyContent}>
        <div>
          {sections.map((section, index) => (
            <section className={styles.policySection} id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>{index + 1}. {section.title}</h2>
              {section.content}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
