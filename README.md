# SC-401 Study

A mobile-first **study / quiz Progressive Web App** for Microsoft exam
**SC-401 — Administering Information Security in Microsoft 365**. Multiple-choice
quizzes and code-review drills across the three SC-401 skill areas, with spaced
repetition, a daily review queue, progress dashboards, auth, and a cosmetic Pro
tier. Works offline once installed.

The taxonomy (domains, topics, weights, learning paths) in `exams.config.json`
and throughout the app is set for SC-401, but the **question bank is still
empty** — authoring the questions is the main remaining task. The three domains:

| Slug | Domain | Weight |
|---|---|---|
| `information-protection` | Information Protection | 30–35% |
| `dlp-retention` | Data Loss Prevention & Retention | 30–35% |
| `risk-management` | Risks, Alerts & Activities | 30–35% |

---

## Tech stack

- **Frontend:** React + TypeScript + Vite, Tailwind CSS, React Router, Zustand.
- **PWA:** `vite-plugin-pwa` (Workbox) — offline shell + cached question reads.
- **Backend:** Supabase (Postgres + Auth + Edge Functions).
- **Billing (optional):** Stripe, via Supabase Edge Functions.
- **Tooling:** Node 20 + TypeScript scripts in `tools/` (seed, validate, author).
- **CI:** GitHub Actions — data-layer tests + Lighthouse budget.

---

## Repository layout

```
frontend/              React + Vite app (the PWA)
  src/
    pages/             Route screens (Home, Learn, Quiz, Progress, …)
    components/        Shared UI
    lib/               Domain-agnostic logic
      questions/       Question types + Domain taxonomy (placeholder)
      dashboard/       Progress aggregation
      store/           Zustand store + preferences
      storage/         localStorage namespace
      theme/, pwa/, auth/, billing/, admin/, history/
supabase/
  migrations/          SQL schema (questions, profiles, sessions, RLS, …)
  functions/           Edge Functions (Stripe, account deletion)
  seed/content/        Question bank JSON (empty)
tools/
  seed/                Seed + validate the bank into Supabase
  author/              Optional LLM-assisted item authoring
template/
  seed-content/        Empty seed stubs + schema docs
tests/                 Contract / integration / load tests
exams.config.json      Subject taxonomy (placeholder)
```

---

## Adapting it to a subject

The subject-specific surface is small and concentrated:

| Layer | File(s) | What changes |
|---|---|---|
| Taxonomy | `exams.config.json` | Code, domains, topics, weights, targets |
| Type union | `frontend/src/lib/questions/types.ts` | `Domain` union + `DOMAIN_LABELS` + `LEARNING_PATHS` |
| DB constraint | `supabase/migrations/0001_questions.sql` | `questions_domain_chk` slug list |
| Dashboard | `frontend/src/lib/dashboard/{aggregate,useDomainCounts}.ts` | Domain slug lists |
| Admin schemas | `frontend/src/lib/admin/schemas/*.json` | Domain enum |
| Content | `supabase/seed/content/*.json` | Your questions (the biggest task) |
| Branding | `frontend/index.html`, `frontend/vite.config.ts`, `frontend/src/pages/HomePage.tsx` | App name + hero copy |
| Legal | `frontend/src/lib/legal.ts`, `PrivacyPolicyPage.tsx`, `TermsOfServicePage.tsx` | Operator name, jurisdiction, contact |

Keep the domain **slugs** identical across the type union, the DB constraint,
the dashboard lists, the admin schemas, and `exams.config.json`.

Everything else is subject-agnostic: auth (magic link), the study-mode UIs,
spaced repetition, the progress dashboard, the Pro tier, the PWA shell, and the
theme system all adapt to whatever domains exist.

---

## Development workflow

```bash
# 1. Install deps
pnpm -C frontend install
pnpm -C tools install

# 2. Configure env
cp frontend/.env.example frontend/.env.local   # fill in Supabase URL + anon key

# 3. Boot local Supabase, apply migrations
supabase start
supabase db reset

# 4. (Optional) seed the bank once you've authored content
pnpm -C tools seed:validate
pnpm -C tools seed

# 5. Run the app
pnpm -C frontend dev        # http://127.0.0.1:5173
```

Tests:

```bash
pnpm -C frontend test
pnpm -C tools test          # needs local Supabase running + bank seeded
```

---

## Deployment

- **Supabase:** create a project, `supabase link`, `supabase db push --linked`.
- **Vercel:** `vercel.json` builds `frontend/` and publishes `frontend/dist`
  with an SPA rewrite. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
  for both Production and Preview.
- **Stripe (optional):** only needed if you activate the Pro tier. Set the
  Stripe secrets on the Supabase project and deploy the edge functions.

---

## Environment variables

Frontend (`frontend/.env.local`, baked in at build time):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Seed tooling (`tools/.env.local`) uses the Supabase **service-role** key —
never put it in the frontend.

---

## License

Add your license here.
