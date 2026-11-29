# LIFE OS

A personal operating system built with Next.js, Supabase Auth and Postgres. Designed for a calm daily overview across tasks, habits, sleep, BDS study, workouts and goals.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth (email/password)
- Supabase Postgres with Row Level Security
- Responsive dashboard UI

## Setup
1. Create a Supabase project.
2. Run the SQL schema supplied for LIFE OS in the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to Vercel (and `.env.local` locally).
4. Install dependencies and run `npm run dev`.

## Security
Every user-owned table has Row Level Security policies restricting access to `auth.uid()`. Only the publishable key is used in the browser. Never expose a Supabase secret/service-role key in frontend code.

## Modules
Overview, daily tasks, habits, sleep logs, BDS study sessions, workouts and goals.
