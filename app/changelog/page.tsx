import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Changelog } from "../../components/feature/changelog/changelog";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Changelog | Genki",
  description: "Follow Genki releases, new features, improvements, and fixes.",
};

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
