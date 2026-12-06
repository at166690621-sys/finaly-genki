import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

// All accounts, OTP messages, credentials and callbacks are local test fixtures.
const require = createRequire(import.meta.url);
const user = { id: "test-alice", email: "alice@genki.test", createdAt: "2026-01-01T00:00:00Z" };
const session = { user, accessToken: "website-access", refreshToken: "website-refresh", expiresAt: Date.now() + 3600_000 };
const calls = [];
let unavailable = false;
let unavailableStatus = 503;
let maliciousRedirect = "";
let chatgpt = false;
let gemini = false;
const chatgptCallback = 'https://chatgpt.com/connector_platform_oauth_redirect';
const geminiCallback = 'https://oauth-redirect.googleusercontent.com/r/genki-test';
const backend = createServer(async (request, response) => {
  let text = "";
  for await (const chunk of request) text += chunk;
  const body = text ? JSON.parse(text) : undefined;
  calls.push({ path: request.url, body, authorization: request.headers.authorization });
  response.setHeader("Content-Type", "application/json");
  const send = (status, data) => response.writeHead(status).end(JSON.stringify(data));
  if (request.url === "/api/auth/request-code") return send(200, { email: user.email, testMode: false, expiresInSeconds: 300, resendAfterSeconds: 30 });
  if (request.url === "/api/auth/verify-code") return send(body.code === "654321" ? 200 : 401, body.code === "654321" ? session : { message: "Invalid code" });
  if (request.url === "/api/auth/me") {
    if (request.headers.authorization === "Bearer other-access") return send(200, { user: { ...user, id: "test-bob", email: "bob@genki.test" } });
    return send(request.headers.authorization === "Bearer website-access" ? 200 : 401, { user });
  }
  if (request.url === "/api/auth/refresh") return send(200, session);
  if (request.url?.startsWith("/oauth/request?")) {
    if (unavailable) return send(unavailableStatus, { error: "temporarily_unavailable" });
    if (new URL(request.url, "http://localhost").searchParams.get("request_id") === "e".repeat(43)) return send(400, { error: "invalid_request" });
    assert.equal(request.headers.authorization, "Bearer website-access");
    const writeAccess = new URL(request.url, "http://localhost").searchParams.get("request_id") === "w".repeat(43);
    return send(200, { clientName: gemini ? "Gemini" : chatgpt ? "ChatGPT" : "Claude", scopes: ["nutrition:read", "activity:read", ...(writeAccess ? ["nutrition:write"] : []), ...(new URL(request.url, "http://localhost").searchParams.get("request_id") === "h".repeat(43) ? ["water:write"] : [])], expiresAt: new Date(Date.now() + 600_000).toISOString() });
  }
  if (request.url === "/oauth/decision") {
    assert.equal(request.headers.authorization, "Bearer website-access");
    assert.deepEqual(Object.keys(body).sort(), ["approve", "requestId"]);
    return send(200, { redirectTo: maliciousRedirect || `${gemini ? geminiCallback : chatgpt ? chatgptCallback : 'https://claude.ai/api/mcp/auth_callback'}?${body.approve ? "code=local-authorization-code" : "error=access_denied"}&state=local-state` });
  }
  send(404, {});
});
backend.listen(0, "127.0.0.1"); await once(backend, "listening");
const reservation = createServer(); reservation.listen(0, "127.0.0.1"); await once(reservation, "listening");
const port = reservation.address().port; await new Promise(resolve => reservation.close(resolve));
const base = `http://localhost:${port}`;
const next = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  cwd: new URL("../", import.meta.url), env: { ...process.env, NODE_ENV: "production", GENKI_WEB_ORIGIN: "", GENKI_API_URL: `http://127.0.0.1:${backend.address().port}/api`, OAUTH_GEMINI_REDIRECT_URI: "" },
  stdio: ["ignore", "pipe", "pipe"],
});
let logs = ""; next.stdout.on("data", chunk => { logs += chunk; }); next.stderr.on("data", chunk => { logs += chunk; });
let browser;
try {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (next.exitCode !== null) throw new Error(logs);
    try { if ((await fetch(`${base}/auth`)).ok) break; } catch { /* wait for startup */ }
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  const jsonPost = (action, body, extraHeaders = {}) => fetch(`${base}/api/oauth/${action}`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: base, ...extraHeaders }, body: JSON.stringify(body),
  });
  const id = "a".repeat(43);
  const jar = "__Host-genki-access=website-access; __Host-genki-refresh=website-refresh";
  const before = calls.length;
  assert.equal((await jsonPost("decision", { requestId: id, approve: true, accountId: user.id }, { Origin: "https://attacker.example", Cookie: jar })).status, 403);
  assert.equal((await jsonPost("request", { requestId: "invalid" }, { Cookie: jar })).status, 400);
  assert.equal(calls.length, before);
  assert.equal((await jsonPost("request", { requestId: id })).status, 401);
  const detail = await jsonPost("request", { requestId: id }, { Cookie: jar }); assert.equal(detail.status, 200);
  assert.equal(detail.headers.get("cache-control"), "no-store");
  assert.ok(!(await detail.text()).includes(session.accessToken));
  const decisions = () => calls.filter(call => call.path === "/oauth/decision");
  const beforeMismatch = decisions().length;
  assert.equal((await jsonPost("decision", { requestId: id, approve: true, accountId: "different-account" }, { Cookie: jar })).status, 409);
  assert.equal(decisions().length, beforeMismatch);
  for (const callback of ["https://attacker.example/steal?code=test",
    "https://oauth-redirect.googleusercontent.com.evil.example/r/test?code=test",
    "https://evil.googleusercontent.com/r/test?code=test",
    "https://oauth-redirect.googleusercontent.com/r/test/extra?code=test",
    "https://attacker@oauth-redirect.googleusercontent.com/r/test?code=test",
    "https://oauth-redirect.googleusercontent.com/r/test?code=test#fragment"]) {
    maliciousRedirect = callback;
    const unsafe = await jsonPost("decision", { requestId: id, approve: true, accountId: user.id }, { Cookie: jar });
    assert.equal(unsafe.status, 502); assert.ok(!(await unsafe.text()).includes(callback));
  }
  maliciousRedirect = "";
  gemini = true;
  assert.equal((await jsonPost("request", { requestId: id }, { Cookie: jar })).status, 200);
  for (const host of ["oauth-redirect", "oauth-redirect-sandbox", "oauth-redirect-test"]) {
    for (const path of ["r", "a"]) {
      maliciousRedirect = `https://${host}.googleusercontent.com/${path}/test?code=test&state=test`;
      assert.equal((await jsonPost("decision", { requestId: id, approve: true, accountId: user.id }, { Cookie: jar })).status, 200);
    }
  }
  maliciousRedirect = "";
  gemini = false;
  unavailable = true;
  unavailableStatus = 404;
  const disabled = await jsonPost("request", { requestId: id }, { Cookie: jar });
  assert.equal(disabled.status, 404);
  assert.match((await disabled.json()).message, /not available on the Genki server/);
  unavailableStatus = 401;
  const invalidSession = await jsonPost("request", { requestId: id }, { Cookie: jar });
  assert.equal(invalidSession.status, 401);
  assert.match((await invalidSession.json()).message, /session has expired/);
  assert.equal(invalidSession.headers.getSetCookie().length, 2);
  unavailableStatus = 503;
  const refreshedError = await jsonPost("request", { requestId: id }, { Cookie: "__Host-genki-access=expired; __Host-genki-refresh=website-refresh" });
  assert.equal(refreshedError.status, 503); assert.equal(refreshedError.headers.getSetCookie().length, 2); unavailable = false;
  console.log("PASS: consent proxy rejects CSRF, invalid requests, changed accounts and unsafe callbacks; rotated session cookies survive upstream errors");

  browser = await chromium.launch({ channel: process.env.GENKI_TEST_BROWSER || "msedge", headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const browserBodies = [];
  page.on("response", async response => { if (response.url().startsWith(`${base}/api/`)) browserBodies.push(await response.text().catch(() => "")); });
  await page.route("https://claude.ai/api/mcp/auth_callback**", route => route.fulfill({ contentType: "text/html", body: "<h1>Local Claude callback</h1>" }));
  await page.goto(`${base}/oauth/consent?request_id=${id}`);
  await page.getByRole("link", { name: "Sign in to Genki", exact: true }).click();
  await page.waitForURL(url => url.pathname === "/auth" && url.searchParams.get("oauth_request") === id);
  assert.equal(new URL(page.url()).searchParams.get("oauth_request"), id);
  await page.getByRole("textbox", { name: "Email address" }).fill(user.email);
  await page.getByRole("button", { name: "Continue with email" }).click();
  await page.getByRole("textbox", { name: "Sign-in code" }).fill("654321");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await page.getByRole("button", { name: "Allow access", exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/oauth/consent");
  assert.equal(new URL(page.url()).searchParams.get("request_id"), id);
  assert.ok(await page.getByText(user.email, { exact: true }).isVisible());
  assert.ok(await page.getByRole("list", { name: "Requested permissions" }).isVisible());
  assert.ok(await page.getByText("This connection can read the information listed above. It cannot change your Genki records.", { exact: true }).isVisible());
  const beforeApproval = decisions().length;
  assert.ok((await page.evaluate(() => document.cookie)).indexOf(session.accessToken) === -1);
  assert.ok((await context.cookies()).filter(cookie => cookie.name.startsWith("__Host-genki-")).every(cookie => cookie.httpOnly && cookie.secure));
  await mkdir(new URL("../.test-artifacts/", import.meta.url), { recursive: true });
  await page.screenshot({ path: fileURLToPath(new URL("../.test-artifacts/consent-desktop.png", import.meta.url)), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: fileURLToPath(new URL("../.test-artifacts/consent-mobile.png", import.meta.url)), fullPage: true });
  assert.ok(await page.getByRole("button", { name: "Allow access", exact: true }).isVisible());
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  assert.equal(decisions().length, beforeApproval);
  await page.getByRole("button", { name: "Allow access", exact: true }).click();
  await page.waitForURL("https://claude.ai/api/mcp/auth_callback**");
  assert.equal(new URL(page.url()).searchParams.get("code"), "local-authorization-code");
  assert.equal(decisions().at(-1).body.approve, true);
  await page.goto(`${base}/oauth/consent?request_id=${"w".repeat(43)}`);
  await page.getByText("Add foods to your diary", { exact: true }).waitFor();
  assert.ok(await page.getByText("This connection can add food entries to your diary when you ask Claude. It cannot edit or delete existing entries.", { exact: true }).isVisible());
  const beforeWriteApproval = decisions().length;
  await page.getByRole("button", { name: "Allow access", exact: true }).click();
  await page.waitForURL("https://claude.ai/api/mcp/auth_callback**");
  assert.equal(decisions().length, beforeWriteApproval + 1);
  assert.equal(decisions().at(-1).body.requestId, "w".repeat(43));
  await page.goto(`${base}/oauth/consent?request_id=${"b".repeat(43)}`);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.waitForURL("https://claude.ai/api/mcp/auth_callback**");
  assert.equal(new URL(page.url()).searchParams.get("error"), "access_denied");
  assert.equal(new URL(page.url()).searchParams.has("code"), false);
  assert.equal(decisions().at(-1).body.approve, false);
  await page.goto(`${base}/oauth/consent?request_id=${"h".repeat(43)}`);
  await page.getByText("Add water to your diary", { exact: true }).waitFor();
  assert.ok(await page.getByText("This connection can add water entries to your diary when you ask Claude. It cannot edit or delete existing entries.", { exact: true }).isVisible());
  await page.getByRole("button", { name: "Allow access", exact: true }).click();
  await page.waitForURL("https://claude.ai/api/mcp/auth_callback**");
  assert.equal(decisions().at(-1).body.requestId, "h".repeat(43));
  chatgpt = true;
  await page.route(`${chatgptCallback}**`, route => route.fulfill({ contentType: 'text/html', body: '<h1>Local ChatGPT callback</h1>' }));
  for (const approve of [true, false]) {
    await page.goto(`${base}/oauth/consent?request_id=${"w".repeat(43)}`);
    await page.getByRole('heading', { name: 'Connect Genki to ChatGPT', exact: true }).waitFor();
    await page.getByText('This connection can add food entries to your diary when you ask ChatGPT. It cannot edit or delete existing entries.', { exact: true }).waitFor();
    await page.getByRole('button', { name: approve ? 'Allow access' : 'Cancel', exact: true }).click();
    await page.waitForURL(`${chatgptCallback}**`);
    assert.equal(new URL(page.url()).searchParams.get(approve ? 'code' : 'error'), approve ? 'local-authorization-code' : 'access_denied');
  }
  console.log('PASS: ChatGPT consent displays the correct client and approval/cancellation both return to ChatGPT');
  chatgpt = false;
  gemini = true;
  await page.route(`${geminiCallback}**`, route => route.fulfill({ contentType: 'text/html', body: '<h1>Local Gemini callback</h1>' }));
  for (const approve of [true, false]) {
    await page.goto(`${base}/oauth/consent?request_id=${"w".repeat(43)}`);
    await page.getByRole('heading', { name: 'Connect Genki to Gemini', exact: true }).waitFor();
    await page.getByRole('button', { name: approve ? 'Allow access' : 'Cancel', exact: true }).click();
    await page.waitForURL(`${geminiCallback}**`);
    assert.equal(new URL(page.url()).searchParams.get(approve ? 'code' : 'error'), approve ? 'local-authorization-code' : 'access_denied');
  }
  console.log('PASS: Gemini consent and approval/cancellation work without callback environment configuration');
  gemini = false;
  await page.goto(`${base}/oauth/consent?request_id=${"e".repeat(43)}`);
  await page.getByRole("alert").waitFor();
  assert.equal(await page.getByRole("button", { name: "Allow access", exact: true }).count(), 0);
  for (const body of browserBodies) { assert.ok(!body.includes(session.accessToken)); assert.ok(!body.includes(session.refreshToken)); }
  console.log("PASS: browser OTP returns to consent, permissions require explicit approval, Cancel returns access_denied, expired requests cannot approve, and browser responses contain no login tokens");
  console.log("PASS: desktop/mobile consent screenshots saved under .test-artifacts");
} finally {
  if (browser) await browser.close();
  next.kill();
  await new Promise(resolve => backend.close(resolve));
}
