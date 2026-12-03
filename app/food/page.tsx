import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Food } from "../../components/feature/food/food";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Food | Genki",
  description: "Explore vitamins, macros, and fatty acids in Genki's food details.",
};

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
