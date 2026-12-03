import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Hero } from "../../components/feature/hero/hero";
import styles from "./main-page.module.css";

export default function MainPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Hero />
      </main>
    </div>
  );
}
