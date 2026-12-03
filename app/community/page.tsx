import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Community } from "../../components/feature/community/community";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Community | Genki",
  description: "Join Huster Iteration, a community of developers and people in IT who build, learn, and find opportunities together.",
};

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
