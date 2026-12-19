# Bac-Info 3al-Tayer

Education platform for Tunisian Bac Informatique students: video courses organised by subject and trimester, per-student progress tracking, and an admin dashboard to approve, block or delete accounts.

Built with **Next.js (App Router), React, TypeScript, Supabase, Express and Cypress**.

| Login | Student dashboard |
|---|---|
| ![Login](docs/1-login.png) | ![Home](docs/2-accueil.png) |

| Subject page | Admin dashboard |
|---|---|
| ![Subject](docs/3-matiere.png) | ![Admin](docs/4-admin.png) |

## Features
- Sign up / log in with Supabase Auth; new accounts stay `pending` until an admin validates them
- Student dashboard: 5 subjects, 190+ videos, mark videos as watched, progress per subject
- Admin dashboard: search users, validate / block / delete, see each student's progress
- Row Level Security: a student can only read and write their own data
- Admin actions go through an Express API that verifies the Supabase JWT and the `admin` role
- Cypress e2e tests for auth and route protection, Node tests for the API

## Structure
```
web/        Next.js app (pages, components, Cypress tests)
api/        Express API (admin endpoints) + tests
supabase/   schema.sql (tables, trigger, RLS policies)
```

## Setup
1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. `cp web/.env.example web/.env.local` and `cp api/.env.example api/.env`, then fill in your keys.
3. `npm install`
4. Sign up once, then make yourself admin with the SQL query at the bottom of `schema.sql`.

## Run
```bash
npm run dev:api   # http://localhost:4000
npm run dev:web   # http://localhost:3000
```

## Tests
```bash
npm run test:api
npm run cy:run    # the web app must be running on port 3000
```

> Never commit `.env` files. The Supabase service role key must only live in `api/.env`.
