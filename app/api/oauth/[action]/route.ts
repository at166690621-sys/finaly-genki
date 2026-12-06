import { NextRequest } from "next/server";
import { AuthError, clearSession, currentSession, errorResponse, hasWebsiteOrigin, json, saveSession } from "../../../../lib/server-auth";
import { validRequestId } from "../../../../lib/oauth";
import type { Session } from "../../../../lib/server-auth";

export const runtime = "nodejs";
type Context = { params: Promise<{ action: string }> };
const callbacks = new Set(["https://claude.ai/api/mcp/auth_callback", "https://chatgpt.com/connector_platform_oauth_redirect"]);
const chatgptCallback = process.env.OAUTH_CHATGPT_REDIRECT_URI;
if (chatgptCallback && /^https:\/\/chatgpt\.com\/connector\/oauth\/[A-Za-z0-9_-]+$/.test(chatgptCallback)) callbacks.add(chatgptCallback);
const geminiCallback = process.env.OAUTH_GEMINI_REDIRECT_URI;
const isGeminiCallback = (callback: string) => /^https:\/\/oauth-redirect(?:-sandbox|-test)?\.googleusercontent\.com\/[ra]\/[A-Za-z0-9_-]+$/.test(callback);
if (geminiCallback && isGeminiCallback(geminiCallback)) callbacks.add(geminiCallback);
const isCallback = (callback: string) => callbacks.has(callback) || (!geminiCallback && isGeminiCallback(callback));
const allowedScopes = new Set(["nutrition:read", "activity:read", "nutrition:write", "water:write"]);

async function oauthBackend(path: string, accessToken: string, body?: unknown) {
  const origin = new URL(process.env.GENKI_API_URL || "https://genki-2.onrender.com/api").origin;
  let response: Response;
  try {
    response = await fetch(`${origin}/oauth/${path}`, {
      method: body === undefined ? "GET" : "POST", headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000),
    });
  } catch {
    console.error("Genki upstream request failed", { service: "oauth", action: path.split("?")[0], reason: "unreachable" });
    throw new AuthError(503, "Unable to reach Genki. Please try again.");
  }
  if (!response.ok) {
    console.error("Genki upstream request failed", { service: "oauth", action: path.split("?")[0], status: response.status });
    const messages: Record<number, string> = {
      400: "This connection request has expired or was already used. Start again from your AI app.",
      401: "Your Genki session has expired. Please sign in again.",
      404: "The AI connection is not available on the Genki server. Please contact Genki support.",
      429: "Too many connection attempts. Please wait a minute and try again.",
    };
    throw new AuthError(response.status >= 500 ? 503 : response.status,
      messages[response.status] ?? "Unable to load this connection request. Please try again shortly.");
  }
  return response.json();
}

export async function POST(request: NextRequest, context: Context) {
  if (!hasWebsiteOrigin(request)) return json({ message: "Please use the consent page on this website." }, 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return json({ message: "Send a JSON request." }, 415);
  let renewed: Session | null = null;
  try {
    const { action } = await context.params;
    if (action !== "request" && action !== "decision") return json({ message: "Not found." }, 404);
    if (Number(request.headers.get("content-length")) > 2048) throw new AuthError(413, "Request is too large.");
    const text = await request.text();
    if (text.length > 2048) throw new AuthError(413, "Request is too large.");
    let body;
    try { body = JSON.parse(text); } catch { throw new AuthError(400, "Invalid request."); }
    if (!body || !validRequestId(body.requestId)) throw new AuthError(400, "Open a valid connection request from your AI app.");
    const session = await currentSession(request);
    renewed = session.renewed;
    if (action === "request") {
      const data = await oauthBackend(`request?request_id=${encodeURIComponent(body.requestId)}`, session.accessToken);
      if (!["Claude", "ChatGPT", "Gemini"].includes(data.clientName) || !Array.isArray(data.scopes) || !data.scopes.length || data.scopes.some((scope: unknown) => typeof scope !== "string" || !allowedScopes.has(scope)) ||
        typeof data.expiresAt !== "string" || !Number.isFinite(Date.parse(data.expiresAt))) throw new AuthError(502, "Invalid connection details from Genki.");
      const response = json({ user: session.user, clientName: data.clientName, scopes: data.scopes, expiresAt: data.expiresAt });
      return session.renewed ? saveSession(response, session.renewed) : response;
    }
    if (typeof body.approve !== "boolean" || typeof body.accountId !== "string") throw new AuthError(400, "Review the requested access before continuing.");
    if (body.accountId !== session.user.id) throw new AuthError(409, "Your signed-in account changed. Reload this page to review access again.");
    const data = await oauthBackend("decision", session.accessToken, { requestId: body.requestId, approve: body.approve });
    const redirect = new URL(data.redirectTo);
    if (!isCallback(redirect.origin + redirect.pathname) || redirect.username || redirect.password || redirect.hash ||
      (!redirect.searchParams.has("code") && redirect.searchParams.get("error") !== "access_denied")) throw new AuthError(502, "Invalid connection response from Genki.");
    const response = json({ redirectTo: redirect.toString() });
    return session.renewed ? saveSession(response, session.renewed) : response;
  } catch (error) {
    const response = errorResponse(error);
    if (error instanceof AuthError && error.status === 401) return clearSession(response);
    return renewed ? saveSession(response, renewed) : response;
  }
}
