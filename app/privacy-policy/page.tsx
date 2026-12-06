import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { PrivacyPolicy } from "../../components/feature/privacy-policy/privacy-policy";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/privacy-policy");

export default function PrivacyPolicyPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><PrivacyPolicy /></main>
    </div>
  );
}
