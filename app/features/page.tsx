import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Features } from "../../components/feature/features/features";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Features | Genki",
  description: "Explore Genki's hydration, movement, and nutrition screens.",
};

export default function FeaturesPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Features />
      </main>
    </div>
  );
}
