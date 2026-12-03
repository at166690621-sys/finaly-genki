import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { PrivacyPolicy } from "../../components/feature/privacy-policy/privacy-policy";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Genki",
  description: "Learn about Genki's account data, activity syncing, group sharing, analytics, and privacy controls.",
};

export default function PrivacyPolicyPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><PrivacyPolicy /></main>
    </div>
  );
}
