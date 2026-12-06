import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Navbar } from "../../../components/navbar/navbar";
import { ConsentForm } from "../../../components/feature/auth/consent-form";
import { validRequestId } from "../../../lib/oauth";
import styles from "../../(main-page)/main-page.module.css";

export const metadata: Metadata = { title: "Connect your AI app | Genki", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function ConsentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<ReactElement> {
  const { request_id } = await searchParams;
  return <div className={styles.navigationPage}><Navbar /><main><ConsentForm requestId={validRequestId(request_id) ? request_id : null} /></main></div>;
}
