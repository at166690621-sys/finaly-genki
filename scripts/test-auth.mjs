import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer, request as httpRequest } from "node:http";
import { once } from "node:events";
import { createRequire } from "node:module";

// Exercise the built Next.js app with fake credentials, never hosted accounts.
const require = createRequire(import.meta.url);
const user = { id: "test-user", email: "tester@genki.test", createdAt: "2026-01-01T00:00:00Z" };
const session = { user, accessToken: "test-access", refreshToken: "test-refresh", expiresAt: Date.now() + 3600_000 };
let calls = [];
let refreshStatus = 200;
let logoutStatus = 204;
let requestFailure = null;
const backend = createServer(async (request, response) => {
  let text = "";
  for await (const chunk of request) text += chunk;
  calls.push({ path: request.url, authorization: request.headers.authorization, body: text && JSON.parse(text) });
  response.setHeader("Content-Type", "application/json");
  if (request.url === "/api/auth/request-code") {
    if (requestFailure) return response.writeHead(requestFailure.status).end(JSON.stringify(requestFailure.body));
    response.end(JSON.stringify({ email: user.email, testMode: false, expiresInSeconds: 300, resendAfterSeconds: 30 }));
  } else if (request.url === "/api/auth/verify-code") {
    const input = text && JSON.parse(text);
    if (!input || input.code !== "654321") {
      response.writeHead(401).end(JSON.stringify({ message: "The code or session is invalid or expired." }));
    } else response.end(JSON.stringify(session));
  } else if (request.url === "/api/auth/me") {
    if (request.headers.authorization === "Bearer test-access") response.end(JSON.stringify({ user }));
    else response.writeHead(401).end(JSON.stringify({ message: "Expired session." }));
  } else if (request.url === "/api/auth/refresh") {
    response.writeHead(refreshStatus).end(JSON.stringify(refreshStatus === 200 ? session : { message: "Session is invalid." }));
  } else if (request.url === "/api/auth/logout") {
    response.writeHead(logoutStatus).end(logoutStatus === 204 ? undefined : JSON.stringify({ message: "Unavailable." }));
  } else response.writeHead(404).end("{}");
});
backend.listen(0, "127.0.0.1");
await once(backend, "listening");
const portReservation = createServer();
portReservation.listen(0, "127.0.0.1");
await once(portReservation, "listening");
const port = portReservation.address().port;
await new Promise((resolve) => portReservation.close(resolve));
const base = `http://localhost:${port}`;
const next = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  cwd: new URL("../", import.meta.url),
  env: { ...process.env, NODE_ENV: "production", GENKI_WEB_ORIGIN: "", GENKI_API_URL: `http://127.0.0.1:${backend.address().port}/api` },
  stdio: ["ignore", "pipe", "pipe"],
});
let logs = "";
next.stdout.on("data", (chunk) => { logs += chunk; });
next.stderr.on("data", (chunk) => { logs += chunk; });
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function post(action, body, headers = {}) {
  return fetch(`${base}/api/auth/${action}`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: base, ...headers }, body: JSON.stringify(body),
  });
}
function assertPrivate(response) {
  assert.equal(response.headers.get("cache-control"), "no-store");
}
function cookieJar(response) {
  return response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]).join("; ");
}

function sessionFromHost(host, origin) {
  // Fetch may discard a Host override; use HTTP directly to simulate real hosts.
  return new Promise((resolve, reject) => {
    const request = httpRequest(`${base}/api/auth/session`, {
      method: "POST", headers: { Host: host, Origin: origin, "Content-Type": "application/json" },
    }, (response) => {
      response.resume();
      response.on("end", () => resolve(response.statusCode));
    });
    request.on("error", reject);
    request.end("{}");
  });
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (next.exitCode !== null) throw new Error(logs);
    try {
      const response = await fetch(`${base}/auth`);
      if (response.status === 200) { ready = true; break; }
    } catch { /* Wait for the local server to start. */ }
    await delay(200);
  }
  assert.ok(ready, `Website did not become ready: ${logs}`);

  const page = await fetch(`${base}/auth`);
  assert.equal(page.status, 200);
  assert.equal(page.redirected, false);
  const html = await page.text();
  assert.match(html, /Welcome to Genki/);
  assert.match(html, /href="\/auth"/);
  assert.doesNotMatch(html, /test-access|test-refresh/);
  console.log("PASS: sign-in page renders with navigation and no credentials");

  const before = calls.length;
  assert.equal((await post("session", {}, { Origin: "https://evil.test" })).status, 403);
  assert.equal((await fetch(`${base}/api/auth/session`)).status, 405);
  assert.equal((await post("request-code", { email: user.email }, { Origin: "https://evil.test" })).status, 403);
  assert.equal((await post("request-code", { email: user.email }, { Origin: "null" })).status, 403);
  assert.equal((await post("request-code", { email: user.email }, { "Sec-Fetch-Site": "cross-site" })).status, 403);
  assert.equal((await post("request-code", { email: "invalid" })).status, 400);
  assert.equal((await post("verify-code", { email: user.email, code: "123" })).status, 400);
  assert.equal((await post("anything", {})).status, 404);
  assert.equal((await post("request-code", { email: "x".repeat(3000) })).status, 413);
  assert.equal(calls.length, before);
  console.log("PASS: cross-site requests and invalid inputs never reach the backend");

  for (const host of [`127.0.0.1:${port}`, `192.168.1.50:${port}`, `genki.local:${port}`]) {
    assert.equal(await sessionFromHost(host, `http://${host}`), 401, `Same-origin request for ${host} should reach session checking`);
    assert.equal(await sessionFromHost(host, "http://unrelated.test"), 403);
  }
  console.log("PASS: matching local, LAN, and custom Host origins work; mismatched origins stay blocked");

  requestFailure = { status: 503, body: { code: "AUTH_NOT_CONFIGURED", message: "private provider configuration" } };
  const missingConfig = await post("request-code", { email: user.email });
  assert.equal(missingConfig.status, 503);
  assert.match((await missingConfig.json()).message, /not configured/);
  requestFailure = { status: 502, body: { code: "AUTH_PROVIDER_ERROR", message: "private provider response" } };
  const providerFailure = await post("request-code", { email: user.email });
  assert.equal(providerFailure.status, 503);
  assert.equal((await providerFailure.json()).message, "Sign-in is unavailable. Please try again shortly.");
  requestFailure = null;
  assert.match(logs, /AUTH_NOT_CONFIGURED/);
  assert.match(logs, /AUTH_PROVIDER_ERROR/);
  assert.doesNotMatch(logs, /private provider|test-access|test-refresh/);
  console.log("PASS: missing auth configuration is actionable; upstream status/code are logged without provider details or credentials");

  const challenge = await post("request-code", { email: `  ${user.email.toUpperCase()}  ` });
  assert.equal(challenge.status, 200);
  assertPrivate(challenge);
  assert.equal(calls.at(-1).body.email, user.email);
  assert.equal((await challenge.json()).resendAfterSeconds, 30);
  const wrongCode = await post("verify-code", { email: user.email, code: "111111" });
  assert.equal(wrongCode.status, 401);
  assert.equal(wrongCode.headers.getSetCookie().length, 0);

  const verified = await post("verify-code", { email: user.email, code: "654321" });
  assert.equal(verified.status, 200);
  assertPrivate(verified);
  assert.deepEqual(await verified.json(), { user });
  const cookies = verified.headers.getSetCookie();
  assert.equal(cookies.length, 2);
  for (const cookie of cookies) {
    assert.match(cookie, /__Host-genki-/);
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /Secure/i);
    assert.match(cookie, /SameSite=lax/i);
    assert.match(cookie, /Path=\//);
    assert.match(cookie, /Max-Age=[1-9]\d*/i);
    assert.doesNotMatch(cookie, /Domain=/i);
  }
  const jar = cookieJar(verified);
  console.log("PASS: OTP exchange returns only the user and stores tokens in secure HTTP-only cookies");

  const home = await fetch(base, { headers: { Cookie: jar } });
  assert.equal(home.status, 200);
  assert.equal(home.redirected, false);
  const returnVisit = await fetch(`${base}/auth`, { headers: { Cookie: jar } });
  assert.equal(returnVisit.status, 200);
  assert.equal(returnVisit.redirected, false);

  const restored = await post("session", {}, { Cookie: jar });
  assert.equal(restored.status, 200);
  assertPrivate(restored);
  assert.deepEqual(await restored.json(), { user });
  const refreshed = await post("session", {}, { Cookie: "__Host-genki-access=expired; __Host-genki-refresh=test-refresh" });
  assert.equal(refreshed.status, 200);
  assert.deepEqual(await refreshed.json(), { user });
  assert.equal(refreshed.headers.getSetCookie().length, 2);
  assert.equal(calls.at(-1).path, "/api/auth/refresh");
  assert.deepEqual(calls.at(-1).body, { refreshToken: "test-refresh" });
  const restoredAfterExpiry = await post("session", {}, { Cookie: "__Host-genki-refresh=test-refresh" });
  assert.equal(restoredAfterExpiry.status, 200);
  assert.deepEqual(await restoredAfterExpiry.json(), { user });
  assert.equal(restoredAfterExpiry.headers.getSetCookie().length, 2);
  console.log("PASS: returning to the website keeps login without redirects; the persistent refresh cookie restores expired access");
  refreshStatus = 401;
  const expired = await post("session", {}, { Cookie: "__Host-genki-refresh=invalid" });
  assert.equal(expired.status, 401);
  for (const cookie of expired.headers.getSetCookie()) assert.match(cookie, /Max-Age=0/i);
  refreshStatus = 503;
  const unavailable = await post("session", {}, { Cookie: "__Host-genki-refresh=test-refresh" });
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.getSetCookie().length, 0);
  console.log("PASS: sessions restore, expired access refreshes, and provider outages preserve cookies");

  const logout = await post("logout", {}, { Cookie: jar });
  assert.equal(logout.status, 200);
  assert.equal(calls.at(-1).path, "/api/auth/logout");
  for (const cookie of logout.headers.getSetCookie()) assert.match(cookie, /Max-Age=0/i);
  logoutStatus = 503;
  const offlineLogout = await post("logout", {}, { Cookie: jar });
  assert.equal(offlineLogout.status, 200);
  assert.match((await offlineLogout.json()).message, /could not revoke/);
  for (const cookie of offlineLogout.headers.getSetCookie()) assert.match(cookie, /Max-Age=0/i);
  console.log("PASS: sign-out clears browser cookies, including when backend revocation fails");
} finally {
  next.kill();
  await new Promise((resolve) => backend.close(resolve));
}
