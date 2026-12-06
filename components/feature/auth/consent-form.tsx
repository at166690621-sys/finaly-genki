"use client";

import { useEffect, useState, type ReactElement } from "react";
import Link from "next/link";
import type { AuthUser } from "../../../lib/auth-types";
import styles from "./auth.module.css";

type Details = { user: AuthUser; clientName: string; scopes: string[]; expiresAt: string };
type State = { status: "loading" | "sign-in" | "ready" | "error"; details?: Details; error?: string };
const permissions: Record<string, { title: string; description: string }> = {
  "nutrition:read": { title: "Read your nutrition summaries", description: "Daily logged calories, protein, carbohydrates, fat and fibre." },
  "activity:read": { title: "Read your activity summaries", description: "Recorded steps, distance, water, active calories, sleep and workout minutes." },
  "nutrition:write": { title: "Add foods to your diary", description: "Log catalogue foods or custom food nutrition discussed in chat, including estimates, to your diary when you ask." },
  "water:write": { title: "Add water to your diary", description: "Log water amounts to your diary when you ask. This does not allow changing steps or goals." },
};

async function consentRequest(action: string, body: unknown, signal?: AbortSignal) {
  const response = await fetch(`/api/oauth/${action}`, {
    method: "POST", credentials: "same-origin", cache: "no-store", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(45_000)]) : AbortSignal.timeout(45_000),
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.message || "Unable to connect. Please try again."), { status: response.status });
  return data;
}

export function ConsentForm({ requestId }: { requestId: string | null }): ReactElement {
  const [state, setState] = useState<State>({ status: requestId ? "loading" : "error", error: requestId ? undefined : "Open a new Genki connection request from your AI app." });
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!requestId) return;
    const controller = new AbortController();
    consentRequest("request", { requestId }, controller.signal)
      .then((details: Details) => setState({ status: "ready", details }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: (error as { status?: number }).status === 401 ? "sign-in" : "error", error: error instanceof Error ? error.message : "Unable to load this request." });
      });
    return () => controller.abort();
  }, [requestId, attempt]);

  async function decide(approve: boolean) {
    if (busy || !state.details || !requestId) return;
    setBusy(true);
    try {
      const data = await consentRequest("decision", { requestId, approve, accountId: state.details.user.id });
      window.location.assign(data.redirectTo);
    } catch (error) {
      setState({ status: "error", error: error instanceof Error ? error.message : "Unable to complete this request." });
      setBusy(false);
    }
  }

  const writableEntries = [
    state.details?.scopes.includes("nutrition:write") && "food",
    state.details?.scopes.includes("water:write") && "water",
  ].filter(Boolean).join(" and ");

  return <section className={styles.section} aria-labelledby="consent-title">
    <div className={styles.card}>
      <p className={styles.eyebrow}>Genki connection</p>
      <h1 id="consent-title">Connect Genki{state.details ? ` to ${state.details.clientName}` : ""}</h1>
      <p className={styles.description}>Review what {state.details?.clientName || "your AI app"} can access in your Genki account.</p>
      {state.status === "loading" && <p role="status">Loading connection request…</p>}
      {state.status === "sign-in" && <div className={styles.form}>
        <p>Sign in to review the requested access.</p>
        <Link className={styles.primaryLink} href={`/auth?oauth_request=${encodeURIComponent(requestId!)}`}>Sign in to Genki</Link>
      </div>}
      {state.status === "ready" && state.details && <form className={styles.form} aria-busy={busy} onSubmit={event => { event.preventDefault(); void decide(true); }}>
        <p className={styles.account}>Signed in as <strong>{state.details.user.email}</strong></p>
        <ul className={styles.permissions} aria-label="Requested permissions">
          {state.details.scopes.map(scope => <li key={scope}><strong>{permissions[scope]?.title || "Read Genki information"}</strong><span>{permissions[scope]?.description}</span></li>)}
        </ul>
        <p className={styles.permissionNote}>{writableEntries
          ? `This connection can add ${writableEntries} entries to your diary when you ask ${state.details.clientName}. It cannot edit or delete existing entries.`
          : "This connection can read the information listed above. It cannot change your Genki records."}</p>
        <button className={styles.primary} type="submit" disabled={busy}>{busy ? `Returning to ${state.details.clientName}...` : "Allow access"}</button>
        <button className={styles.textButton} type="button" disabled={busy} onClick={() => void decide(false)}>Cancel</button>
      </form>}
      {state.status === "error" && <div className={styles.form}>
        <p className={styles.error} role="alert">{state.error}</p>
        {requestId && <button className={styles.primary} type="button" onClick={() => { setState({ status: "loading" }); setAttempt(value => value + 1); }}>Review request again</button>}
      </div>}
      <p className={styles.privacy}><Link href="/">Back to Genki</Link> · <Link href="/privacy-policy">Privacy policy</Link></p>
    </div>
  </section>;
}
