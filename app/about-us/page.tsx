import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { AboutUs } from "../../components/feature/about-us/about-us";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "About Us | Genki",
  description:
    "Get to know Genki, your daily companion for nutrition, hydration, movement, and everyday progress.",
};

export default function AboutUsPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <AboutUs />
      </main>
    </div>
  );
}
