"use client";

import { useEffect, useReducer, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { consentPath } from "../../../lib/oauth";
import type { FormEvent, ReactElement } from "react";
import type { AuthUser, CodeChallenge } from "../../../lib/auth-types";
import styles from "./auth.module.css";

async function authRequest<T>(action: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/auth/${action}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(45_000)]) : AbortSignal.timeout(45_000),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || "Please try again.");
    Object.assign(error, { status: response.status });
    throw error;
  }
  return data as T;
}

type State = {
  user: AuthUser | null;
  challenge: CodeChallenge | null;
  checking: boolean;
  busy: boolean;
  notice: string;
  error: string;
  resendAt: number;
};

function message(error: unknown) {
  return error instanceof Error ? error.message : "Unable to connect. Please try again.";
}

export function AuthForm({ oauthRequestId }: { oauthRequestId?: string }): ReactElement {
  const router = useRouter();
  const [state, update] = useReducer((current: State, next: Partial<State>) => ({ ...current, ...next }), {
    user: null, challenge: null, checking: true, busy: false, notice: "", error: "", resendAt: 0,
  });
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [now, setNow] = useState(0);
  const { user, challenge, checking, busy, notice, error, resendAt } = state;
  const resendSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    const controller = new AbortController();
    authRequest<{ user: AuthUser }>("session", {}, controller.signal)
      .then((data) => {
        update({ user: data.user, checking: false });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        update({ checking: false, error: (error as { status?: number })?.status === 401 ? "" : message(error) });
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [resendAt]);

  async function requestCode() {
    if (busy) return;
    update({ busy: true, notice: "", error: "" });
    try {
      const next = await authRequest<CodeChallenge>("request-code", { email });
      setCode("");
      setNow(Date.now());
      update({ challenge: next, resendAt: Date.now() + next.resendAfterSeconds * 1000,
        notice: next.testMode ? "A test sign-in code is ready. Use your configured test code." : "Your sign-in code is on its way. Check your inbox and spam folder." });
    } catch (error) {
      update({ error: message(error) });
    } finally {
      update({ busy: false });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!challenge) return requestCode();
    update({ busy: true, notice: "", error: "" });
    try {
      const data = await authRequest<{ user: AuthUser }>("verify-code", { email: challenge.email, code });
      setCode("");
      update({ user: data.user, challenge: null, resendAt: 0 });
      if (oauthRequestId) router.replace(consentPath(oauthRequestId));
    } catch (error) {
      update({ error: message(error) });
    } finally {
      update({ busy: false });
    }
  }

  async function signOut() {
    update({ busy: true, notice: "", error: "" });
    try {
      const data = await authRequest<{ message: string }>("logout", {});
      setEmail("");
      setCode("");
      update({ user: null, challenge: null, resendAt: 0, notice: data.message });
    } catch (error) {
      update({ error: message(error) });
    } finally {
      update({ busy: false });
    }
  }

  return (
    <section className={styles.section} aria-labelledby="auth-title">
      <div className={styles.downloadIntro}>
        <p>This login is only for connecting to the MCP server. To use Genki, download the Android APK first.</p>
        <a
          className={styles.primaryLink}
          href={process.env.NEXT_PUBLIC_GENKI_DOWNLOAD_URL || "https://github.com/rex-working/genki-apk/releases/download/v1.0.1/genkiv1.0.1.1.apk"}
        >
          Download APK
        </a>
      </div>
      <div className={styles.card}>
        <p className={styles.eyebrow}>Your Genki account</p>
        <h1 id="auth-title">{user ? "You’re signed in." : challenge ? "Check your email." : "Welcome to Genki."}</h1>
        <p className={styles.description}>
          {user ? "You’re using the same account as your Genki app." : challenge
            ? <>Enter the six-digit code sent to <strong>{challenge.email}</strong>.</>
            : "Sign in or create an account with your email. No password needed."}
        </p>
        {checking ? <p role="status">Checking your session…</p> : user ? (
          <div className={styles.form}>
            <p className={styles.account}>{user.email}</p>
            {oauthRequestId && <Link className={styles.primaryLink} href={consentPath(oauthRequestId)}>Continue to connection</Link>}
            <button className={oauthRequestId ? styles.textButton : styles.primary} type="button" onClick={signOut} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>
            <Link className={styles.textLink} href="/">Back to Genki</Link>
          </div>
        ) : (
          <form className={styles.form} onSubmit={submit} aria-busy={busy}>
            {challenge ? (
              <div className={styles.field}>
                <label htmlFor="auth-code">Sign-in code</label>
                <input key="code" id="auth-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
                  pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="000000" required value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} disabled={busy} aria-describedby="auth-feedback" />
              </div>
            ) : (
              <div className={styles.field}>
                <label htmlFor="auth-email">Email address</label>
                <input key="email" id="auth-email" name="email" type="email" autoComplete="email" placeholder="you@domain.com"
                  required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} aria-describedby="auth-feedback" />
              </div>
            )}
            <button className={styles.primary} type="submit" disabled={busy}>
              {busy ? "Please wait…" : challenge ? "Verify and sign in" : "Continue with email"}
            </button>
            {challenge && (
              <div className={styles.secondaryActions}>
                <button className={styles.textButton} type="button" disabled={busy || resendSeconds > 0} onClick={requestCode}>
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
                </button>
                <button className={styles.textButton} type="button" disabled={busy} onClick={() => {
                  setCode(""); update({ challenge: null, notice: "", error: "" });
                }}>Use another email</button>
              </div>
            )}
          </form>
        )}
        <div id="auth-feedback" className={styles.feedback}>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
        </div>
        {!user && <p className={styles.privacy}>Read our <Link href="/privacy-policy">privacy policy</Link> to learn how we handle your data.</p>}
      </div>
    </section>
  );
}
