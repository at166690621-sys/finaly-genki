"use client";

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import styles from "./contact-us.module.css";
import buttonStyles from "../../shared/action-button.module.css";

export function ContactForm(): ReactElement {
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const topic = String(data.get("topic") ?? "");
    const message = String(data.get("message") ?? "").trim();

    if (!name || !message) {
      setNotice("Please enter your name and a message.");
      return;
    }

    data.set("name", name);
    data.set("message", message);
    data.set("_subject", `Genki: ${topic}`);
    setIsSubmitting(true);
    setNotice("");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        setNotice("Your message could not be sent. Please try again.");
        return;
      }

      form.reset();
      setNotice("Thanks for getting in touch. Your message has been sent.");
    } catch {
      setNotice("Unable to send your message. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form id="contact-form" className={styles.form} action="https://formspree.io/f/xbgonbpd" method="POST" onSubmit={handleSubmit} aria-label="Contact Genki" aria-busy={isSubmitting}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Full name" required maxLength={100} disabled={isSubmitting} />
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} disabled={isSubmitting} />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-topic">What brings you here?</label>
        <select id="contact-topic" name="topic" defaultValue="" required disabled={isSubmitting}>
          <option value="" disabled>Select a topic</option>
          <option value="Join the community">Join the community</option>
          <option value="General enquiry">General enquiry</option>
          <option value="Feedback or an issue">Feedback or an issue</option>
          <option value="Collaboration">Collaboration</option>
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-message">Your message</label>
        <textarea id="contact-message" name="message" rows={6} placeholder="Tell us about yourself, your question, or what you'd like to build." required maxLength={3000} disabled={isSubmitting} />
      </div>
      <p className={styles.formHint} id="contact-form-hint">Your message is sent securely through Formspree.</p>
      <button type="submit" className={buttonStyles.button} aria-describedby="contact-form-hint" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12h16m-6-6 6 6-6 6" />
        </svg>
      </button>
      <p className={styles.formNotice} role="status">{notice}</p>
    </form>
  );
}
