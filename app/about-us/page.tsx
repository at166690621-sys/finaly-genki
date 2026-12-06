import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { AboutUs } from "../../components/feature/about-us/about-us";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/about-us");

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
