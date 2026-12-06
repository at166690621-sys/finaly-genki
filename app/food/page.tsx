import { pageMetadata } from "../../lib/seo";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Food } from "../../components/feature/food/food";
import styles from "../(main-page)/main-page.module.css";

export const metadata = pageMetadata("/food");

export default function FoodPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Food />
      </main>
    </div>
  );
}
