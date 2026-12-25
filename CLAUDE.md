# Project notes

A mobile-first study / quiz Progressive Web App built with React + Vite and
Supabase, for Microsoft exam **SC-401 — Administering Information Security in
Microsoft 365**. The taxonomy is set for SC-401's three skill areas
(`information-protection`, `dlp-retention`, `risk-management`); the question
bank is still empty. See `README.md` for the stack and layout.

When adding or changing domains, keep the slugs identical across
`exams.config.json`, `frontend/src/lib/questions/types.ts` (the `Domain` union,
`DOMAIN_LABELS`, `LEARNING_PATHS`), the `questions_domain_chk` constraint in
`supabase/migrations/0001_questions.sql`, the dashboard domain lists, and the
admin JSON schemas — TypeScript's `Record<Domain, …>` will flag most drift.
