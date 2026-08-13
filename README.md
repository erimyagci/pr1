# AI Digital Employee

Multi-tenant SaaS MVP for an AI-powered sales and appointment employee for
SME service businesses (initial vertical: dental & aesthetic clinics).

This is **Phase 1 — SaaS Foundation**: landing page, authentication,
tenant/company creation, onboarding, the authenticated app shell, and the
initial database schema. AI conversation handling, CRM data, and channel
integrations are not implemented yet — see "Next steps" below.

## Stack

- Next.js 16 (App Router, TypeScript, Turbopack)
- Tailwind CSS v4
- Prisma ORM + PostgreSQL
- NextAuth (Auth.js) v5, credentials provider, JWT sessions

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and point `DATABASE_URL` at a PostgreSQL
   database. Generate a real `AUTH_SECRET` for anything beyond local dev
   (`openssl rand -base64 32`).

3. Apply the database schema:

   ```bash
   npx prisma migrate dev
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000). Sign up to create a
   company (tenant) and your first user, complete the onboarding wizard, and
   land on the application dashboard.

## Project structure

```
prisma/schema.prisma        Database schema (all tables, multi-tenant)
src/auth.ts                 NextAuth config (Node runtime, Prisma-backed)
src/auth.config.ts          Edge-safe auth config shared with the proxy/middleware
src/proxy.ts                Route protection (redirects unauthenticated/authenticated users)
src/lib/                    Prisma client, session helpers, zod schemas
src/app/page.tsx            Public marketing landing page
src/app/(auth)/             Login, signup, forgot/reset password
src/app/onboarding/         Company + AI Employee setup wizard
src/app/(app)/              Authenticated app shell (sidebar) and all main pages
src/app/api/                Auth, onboarding and account API routes
src/components/             Reusable UI, marketing, onboarding and app components
```

## Multi-tenancy

Every business-data table carries a `tenantId`. All server-side data access
goes through `requireOnboardedSession()` / `auth()`, which reads the tenant
id out of the signed session — application code always scopes Prisma queries
by that `tenantId`, so one company can never read or write another's data.

## Next steps

- **Phase 2 — CRM Foundation**: Leads/Customers CRUD, conversations inbox UI, dashboard charts wired to real data.
- **Phase 3 — AI Employee**: LLM integration, tool-calling architecture, knowledge retrieval.
- **Phase 4+**: Appointment booking flow, Knowledge Base content management, human handoff, WhatsApp integration, analytics.

See the master build prompt for the full phased roadmap.
