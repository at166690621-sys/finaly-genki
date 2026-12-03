import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { AuthForm } from "../../components/feature/auth/auth-form";
import styles from "../(main-page)/main-page.module.css";

export const metadata: Metadata = {
  title: "Sign in | Genki",
  description: "Sign in to your Genki account with an email code.",
  robots: { index: false, follow: false },
};

export default function AuthPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><AuthForm /></main>
    </div>
  );
}
