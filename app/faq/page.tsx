import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Faq } from "../../components/feature/faq/faq";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "FAQ | Genki",
  description: "Answers about Genki, hydration, movement, nutrition, community, and account settings.",
};

export default function FaqPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><Faq /></main>
    </div>
  );
}
