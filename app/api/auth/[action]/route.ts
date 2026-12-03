import { NextRequest, NextResponse } from "next/server";
import type { AuthUser } from "../../../../lib/auth-types";

export const runtime = "nodejs";

const production = process.env.NODE_ENV === "production";
const accessCookie = production ? "__Host-genki-access" : "genki-access";
const refreshCookie = production ? "__Host-genki-refresh" : "genki-refresh";
const cookieOptions = { httpOnly: true, secure: production, sameSite: "lax", path: "/" } as const;
type Context = { params: Promise<{ action: string }> };
type Session = { user: AuthUser; accessToken: string; refreshToken: string; expiresAt: number };

class AuthError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "Vary": "Cookie", "X-Content-Type-Options": "nosniff" },
  });
}

function clearSession(response: NextResponse) {
  response.cookies.set(accessCookie, "", { ...cookieOptions, maxAge: 0 });
  response.cookies.set(refreshCookie, "", { ...cookieOptions, maxAge: 0 });
  return response;
}

function saveSession(response: NextResponse, session: Session) {
  response.cookies.set(accessCookie, session.accessToken, {
    ...cookieOptions, maxAge: Math.max(1, Math.floor((session.expiresAt - Date.now()) / 1000)),
  });
  response.cookies.set(refreshCookie, session.refreshToken, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 });
  return response;
}

async function backend<T>(action: string, body?: unknown, token?: string): Promise<T> {
  // This URL is server configuration, never supplied by a browser request.
  const base = (process.env.GENKI_API_URL || "https://geniki-backend.hostless.app/api").replace(/\/$/, "");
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
    throw new AuthError(503, "Unable to reach Genki. Please try again shortly.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AuthError(
      response.status >= 500 ? 503 : response.status,
      response.status < 500 && typeof data?.message === "string"
        ? data.message : "Sign-in is unavailable. Please try again shortly.",
    );
  }
  if (!data) throw new AuthError(502, "Genki returned an invalid response. Please try again.");
  return data as T;
}

function errorResponse(error: unknown) {
  return json({ message: error instanceof AuthError ? error.message : "Something went wrong. Please try again." },
    error instanceof AuthError ? error.status : 500);
}

async function currentSession(request: NextRequest) {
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

function hasWebsiteOrigin(request: NextRequest): boolean {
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

export async function POST(request: NextRequest, context: Context) {
  // Reject cross-site submissions, including login CSRF, before contacting the backend.
  if (!hasWebsiteOrigin(request)) {
    return json({ message: "Please use the sign-in form on this website." }, 403);
  }
  const { action } = await context.params;
  if (action === "session") {
    try {
      const session = await currentSession(request);
      const response = json({ user: session.user });
      return session.renewed ? saveSession(response, session.renewed) : response;
    } catch (error) {
      const response = errorResponse(error);
      return error instanceof AuthError && error.status === 401 ? clearSession(response) : response;
    }
  }
  if (action === "logout") {
    try {
      const session = await currentSession(request);
      await backend("logout", {}, session.accessToken);
      return clearSession(json({ message: "You have signed out." }));
    } catch (error) {
      if (error instanceof AuthError && error.status === 401) {
        return clearSession(json({ message: "You have signed out." }));
      }
      // Always end this browser's session, even when upstream revocation is unavailable.
      return clearSession(json({ message: "Signed out of this browser. Genki could not revoke the server session; it may remain valid until it expires." }));
    }
  }
  if (action !== "request-code" && action !== "verify-code") return json({ message: "Not found." }, 404);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return json({ message: "Send a JSON request." }, 415);
  }
  try {
    if (Number(request.headers.get("content-length")) > 2048) throw new AuthError(413, "Request is too large.");
    const text = await request.text();
    if (text.length > 2048) throw new AuthError(413, "Request is too large.");
    let body: { email?: unknown; code?: unknown } | null;
    try { body = JSON.parse(text); } catch { throw new AuthError(400, "Invalid request."); }
    if (!body || typeof body.email !== "string") throw new AuthError(400, "Please enter a valid email address.");
    const email = body.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AuthError(400, "Please enter a valid email address.");
    if (action === "request-code") return json(await backend(action, { email }));
    if (typeof body.code !== "string" || !/^\d{6}$/.test(body.code)) throw new AuthError(400, "Enter the six-digit code from your email.");
    const session = await backend<Session>(action, { email, code: body.code });
    return saveSession(json({ user: session.user }), session);
  } catch (error) {
    return errorResponse(error);
  }
}
