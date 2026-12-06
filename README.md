This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/create-next-app).

## Standalone repository

This folder runs independently of the Genki monorepo. It has local TypeScript
and ESLint configuration and no `@repo/*` package dependencies.

Run these commands from this folder:

```sh
pnpm install
pnpm dev
```

The local `pnpm-workspace.yaml` keeps pnpm from using a workspace in a parent
directory. Commit it along with `pnpm-lock.yaml`. When copying or cloning this
project, install dependencies again; do not copy `node_modules` or `.next`.

## Search metadata

`lib/seo.ts` defines the production URL (`https://www.genkifit.online`) and
metadata for public pages. Update it when changing the public domain or adding
a page, and use `pageMetadata()` in that page's route. The same list generates
`/sitemap.xml`; `/robots.txt` advertises that sitemap. Authentication and OAuth
pages remain `noindex` and are omitted from the sitemap. They are crawlable so
search engines can read their `noindex` tags.

`app/opengraph-image.tsx` renders the shared 1200 × 630 social preview locally,
without fetching remote assets. Public routes set their own canonical URL,
Open Graph title and description, and Twitter card metadata. The home page
also includes WebSite and Android SoftwareApplication JSON-LD.

After deploying, submit `https://www.genkifit.online/sitemap.xml` in Google
Search Console. Search engines decide when to crawl and update results.

## Account sign-in

The **Sign in** navigation link opens `/auth`. Users request an email code,
verify it, restore their session on returning, and sign out using the same
Genki backend and Supabase accounts as the mobile app. New email addresses
follow the backend's existing signup behavior.

The Next.js server forwards only supported authentication operations through
`/api/auth/[action]`. Access and refresh tokens stay in HTTP-only, SameSite=Lax
cookies, with Secure and `__Host-` names in production. Responses contain user
details, never tokens. POST requests require a matching Origin. Session checks
validate the access token with the backend and refresh expired sessions.

The default backend is `https://genki-2.onrender.com/api`. To override it,
set this **server-only** variable in `.env.local` or your hosting settings:

```dotenv
GENKI_API_URL=https://genki-2.onrender.com/api
```

Same-origin checks use the website's incoming Host, so local access through
`localhost`, `127.0.0.1`, or a LAN IP works even when Next.js binds to `0.0.0.0`.
If a hosting proxy rewrites the Host or protocol, set `GENKI_WEB_ORIGIN` to the
website's exact public origin (for example `https://genki.example.com`, without
a path). This is the **website** URL, not `GENKI_API_URL`. Leave it unset for
local development unless you need a fixed canonical origin. Cross-site POSTs
remain blocked.

No Supabase keys are needed in the website. `EXPO_PUBLIC_API_URL` configures the
mobile app; the website uses `GENKI_API_URL`. Deploy with a Next.js server runtime,
not a static export. Requests go from the website server to the backend, so
browser CORS changes are not required. The backend's current per-IP auth limits
are shared by requests from the same website server's egress IP; account for
this before a larger rollout. Do not forward arbitrary client IP headers or
loosen proxy trust to bypass these limits.

Use real OTP email delivery with `AUTH_TEST_MODE=false` on the production
backend. Website sign-in alone does not grant access to an external client.

## Claude and ChatGPT connections

The website supports `/oauth/consent?request_id=...` and preserves the request
through OTP sign-in. It accepts the backend's `nutrition:read`, `activity:read`,
`nutrition:write` and `water:write` scopes, displays their permissions, and requires
an explicit Allow before granting access. Food logging permission is shown as **Add foods to
your diary**. Water logging permission is shown as **Add water to your diary**.
The consent note reflects whether the connection can add food, water, or both.
Unknown scopes remain blocked.

For the deployed website, set `GENKI_API_URL=https://genki-2.onrender.com/api`
and `GENKI_WEB_ORIGIN=https://www.genkifit.online` in the hosting dashboard.
ChatGPT uses `https://chatgpt.com/connector_platform_oauth_redirect` by default.
If using a legacy ChatGPT callback-ID URL, set `OAUTH_CHATGPT_REDIRECT_URI`
to the same exact URL configured on the backend. See `.env.example`.
Deploy this standalone repository after synchronizing consent changes from
`genki/apps/web`; keep its standalone package and tooling configuration.
The backend supplies OAuth and MCP endpoints and needs its own deployment
and database migrations, documented in `genki/apps/backend/OAUTH.md` in the
original monorepo.

After deploying a consent update, start a fresh connection from Claude or ChatGPT.
Pending requests expire after ten minutes and are single-use.
Run `pnpm test:consent` after building to check consent and OTP continuation
against a local mock backend.

Run `node scripts/test-auth.mjs` after `pnpm build` to exercise the production
website routes against a local mock backend without sending real email or
modifying hosted accounts.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
