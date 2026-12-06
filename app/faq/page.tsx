import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Faq } from "../../components/feature/faq/faq";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/faq");

export default function FaqPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><Faq /></main>
    </div>
  );
}
