import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { AuthForm } from "../../components/feature/auth/auth-form";
import styles from "../(main-page)/main-page.module.css";
import { validRequestId } from "../../lib/oauth";

export const metadata: Metadata = {
  title: "Sign in | Genki",
  description: "Sign in to your Genki account with an email code.",
  robots: { index: false, follow: false },
};

export default async function AuthPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<ReactElement> {
  const { oauth_request } = await searchParams;
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main><AuthForm oauthRequestId={validRequestId(oauth_request) ? oauth_request : undefined} /></main>
    </div>
  );
}
