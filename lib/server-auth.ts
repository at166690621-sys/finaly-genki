import "server-only";
import { NextRequest, NextResponse } from "next/server";
import type { AuthUser } from "./auth-types";



const production = process.env.NODE_ENV === "production";
const accessCookie = production ? "__Host-genki-access" : "genki-access";
const refreshCookie = production ? "__Host-genki-refresh" : "genki-refresh";
const cookieOptions = { httpOnly: true, secure: production, sameSite: "lax", path: "/" } as const;
export type Session = { user: AuthUser; accessToken: string; refreshToken: string; expiresAt: number };

export class AuthError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "Vary": "Cookie", "X-Content-Type-Options": "nosniff" },
  });
}

export function clearSession(response: NextResponse) {
  response.cookies.set(accessCookie, "", { ...cookieOptions, maxAge: 0 });
  response.cookies.set(refreshCookie, "", { ...cookieOptions, maxAge: 0 });
  return response;
}

export function saveSession(response: NextResponse, session: Session) {
  response.cookies.set(accessCookie, session.accessToken, {
    ...cookieOptions, maxAge: Math.max(1, Math.floor((session.expiresAt - Date.now()) / 1000)),
  });
  response.cookies.set(refreshCookie, session.refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 });
  return response;
}

export async function backend<T>(action: string, body?: unknown, token?: string): Promise<T> {
  // This URL is server configuration, never supplied by a browser request.
  const base = (process.env.GENKI_API_URL || "https://genki-2.onrender.com/api").replace(/\/$/, "");
  let response: Response;
  try {
    response = await fetch(`${base}/auth/${action}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    console.error("Genki upstream request failed", { service: "auth", action, reason: "unreachable" });
    throw new AuthError(503, "Unable to reach Genki. Please try again shortly.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof data?.code === "string" && /^[A-Z_]{1,64}$/.test(data.code) ? data.code : undefined;
    // Never log request bodies, user details, tokens, or raw provider messages.
    console.error("Genki upstream request failed", { service: "auth", action, status: response.status, code });
    const message = code === "AUTH_NOT_CONFIGURED"
      ? "Sign-in is not configured on the Genki server. Please contact Genki support."
      : response.status < 500 && typeof data?.message === "string"
        ? data.message : "Sign-in is unavailable. Please try again shortly.";
    throw new AuthError(response.status >= 500 ? 503 : response.status, message);
  }
  if (!data) throw new AuthError(502, "Genki returned an invalid response. Please try again.");
  return data as T;
}

export function errorResponse(error: unknown) {
  return json({ message: error instanceof AuthError ? error.message : "Something went wrong. Please try again." },
    error instanceof AuthError ? error.status : 500);
}

export async function currentSession(request: NextRequest) {
  const accessToken = request.cookies.get(accessCookie)?.value;
  if (accessToken) {
    try {
      const { user } = await backend<{ user: AuthUser }>("me", undefined, accessToken);
      return { user, accessToken, renewed: null };
    } catch (error) {
      if (!(error instanceof AuthError) || error.status !== 401) throw error;
    }
  }
  const refreshToken = request.cookies.get(refreshCookie)?.value;
  if (!refreshToken) throw new AuthError(401, "Please sign in to continue.");
  const renewed = await backend<Session>("refresh", { refreshToken });
  return { user: renewed.user, accessToken: renewed.accessToken, renewed };
}

export function hasWebsiteOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || origin === "null" || !host || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    // nextUrl can contain the bind address (0.0.0.0) instead of the browser's
    // hostname. Host identifies the website the browser actually requested.
    // A canonical origin also supports deployments behind an internal proxy.
    const expected = process.env.GENKI_WEB_ORIGIN
      ? new URL(process.env.GENKI_WEB_ORIGIN).origin
      : new URL(`${request.nextUrl.protocol}//${host}`).origin;
    return origin === expected;
  } catch {
    return false;
  }
}

