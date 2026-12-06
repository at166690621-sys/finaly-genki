import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { ContactUs } from "../../components/feature/contact-us/contact-us";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/contact-us");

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
