# LIFE OS

A clean, light-mode personal dashboard connected to your Notion workspace.

## Features
- Continue with Notion OAuth sign-in
- Daily task checklist and completion percentage
- Active habits with per-day check-ins
- Sleep log with automatic duration calculation
- Study-time summary
- Responsive dashboard
- Encrypted, HTTP-only session cookie; Notion access tokens never enter browser JavaScript

## Notion OAuth setup

1. Open [Notion integrations](https://www.notion.so/profile/integrations) and create a **Public** integration.
2. In **OAuth Domain & URIs**, add this redirect URI:
   `https://YOUR-VERCEL-DOMAIN/api/auth/notion/callback`
3. Copy the OAuth client ID and client secret.
4. Add the environment variables listed in `.env.example` to Vercel. Set `APP_URL` to your exact production URL and generate a long random `AUTH_SECRET`.
5. Deploy, then click **Continue with Notion** and approve access to the LIFE OS page and its databases.

For local development, set `APP_URL=http://localhost:3000` and register `http://localhost:3000/api/auth/notion/callback` as an additional redirect URI.

## Database access

The current dashboard uses the LIFE OS database IDs configured in the environment variables. During Notion authorization, select/share the workspace pages that contain those databases (including the LIFE OS parent page). A successful login alone does not grant access to pages the user did not approve.

The encrypted session is stored in an HTTP-only, secure cookie. This starter stores the authorized Notion session in that browser's cookie; it does not yet provide multi-device account synchronization or a shared user database.

## Local development

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy

Import this repository into Vercel and add the environment variables from `.env.example`. Never commit OAuth secrets or `AUTH_SECRET`.

Existing BDS notes and exam trackers are not modified by this project.
