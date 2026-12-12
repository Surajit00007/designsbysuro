# Designs By Suro

Next.js storefront and admin app for Designs By Suro. It uses the App Router,
server-rendered pages, API routes, and Prisma with PostgreSQL.

## Local development

1. Copy `.env.example` to `.env.local` and set the values for the services you
   use.
2. Install dependencies and start the dev server:

```bash
npm ci
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Deploy to Netlify

Connect this repository to Netlify and deploy the `master` branch. Netlify
detects Next.js and configures its Next.js runtime for the app's server-rendered
pages and API routes. The included `netlify.toml` sets the build command and
Node.js version; do not enable static export.

Configure these environment variables in the Netlify site settings before
deploying:

- `DATABASE_URL`: connection string for a hosted PostgreSQL database.
- `NEXTAUTH_SECRET`: a strong, unique secret for Auth.js sessions.
- `NEXTAUTH_URL`: the deployed site's canonical HTTPS URL.
- `ADMIN_EMAILS`: comma-separated email addresses allowed into the admin area.

The database schema is in `prisma/schema.prisma`. For a new database, apply it
with `npx prisma db push` using the production `DATABASE_URL` before using
database-backed features. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if
Google sign-in is enabled.

Other integrations are optional and can be configured as needed: `UPSTASH_*`
for Redis rate limiting, `R2_*` for Cloudflare R2 storage,
`RAZORPAY_*` for payments, `WHATSAPP_*` for WhatsApp messaging, and
`PINTEREST_ACCESS_TOKEN` for the Pinterest Pins feed. See `.env.example` for the
complete list. Never commit `.env` or `.env.local`; add secrets only through
Netlify's environment variable settings.

The storefront Pinterest feed reads public boards for `surajit_unfiltered` and
displays only Pins owned by that account that are not saved from another Pin.
Set `PINTEREST_ACCESS_TOKEN` to a valid OAuth access token with
`user_accounts:read`, `boards:read`, and `pins:read` scopes in Netlify. The
token must belong to `surajit_unfiltered`; the feed stays hidden until a token
is configured.

## Checks

```bash
npm test
npm run lint
npm run build
```
