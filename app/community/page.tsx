import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Community } from "../../components/feature/community/community";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/community");

export default function CommunityPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Community />
      </main>
    </div>
  );
}
