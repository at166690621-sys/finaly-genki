import type { ReactElement } from "react";
import { ContactForm } from "./contact-form";
import styles from "./contact-us.module.css";

export function ContactUs(): ReactElement {
  return (
    <section className={styles.section} aria-labelledby="contact-title">
      <h1 className={styles.title} id="contact-title">Contact Us</h1>
      <ContactForm />
    </section>
  );
}
