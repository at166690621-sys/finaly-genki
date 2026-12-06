import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Changelog } from "../../components/feature/changelog/changelog";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/changelog");

export default function ChangelogPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Changelog />
      </main>
    </div>
  );
}
