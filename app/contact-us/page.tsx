import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { ContactUs } from "../../components/feature/contact-us/contact-us";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Contact Us | Genki",
  description: "Contact Genki with your questions, feedback, or collaboration ideas.",
};

export default function ContactUsPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <ContactUs />
      </main>
    </div>
  );
}
