import { NextRequest } from "next/server";
import type { AuthUser } from "../../../../lib/auth-types";
import { AuthError, backend, clearSession, currentSession, errorResponse, hasWebsiteOrigin, json, saveSession } from "../../../../lib/server-auth";
import type { Session } from "../../../../lib/server-auth";
export const runtime = "nodejs";
type Context = { params: Promise<{ action: string }> };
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
