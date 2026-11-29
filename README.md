# LIFE OS

A clean, light-mode personal dashboard connected to your Notion workspace.

## Features
- Connect by pasting your LIFE OS Notion page URL
- Verify page access and sync the dashboard
- Daily task checklist and completion percentage
- Active habits with per-day check-ins
- Sleep log with automatic duration calculation
- Study-time summary
- Responsive dashboard
- Encrypted, HTTP-only session cookie; integration token never enters browser JavaScript

## Connect your Notion page

1. Open [Notion integrations](https://www.notion.so/profile/integrations) and create an **Internal integration**.
2. Grant the integration **Read content**, **Update content**, and **Insert content** capabilities.
3. Copy its internal integration secret and add it as `NOTION_TOKEN` in Vercel environment variables. Also add `AUTH_SECRET` (a random secret of at least 32 characters).
4. Open your LIFE OS root page in Notion, choose **Share → Invite**, and invite the integration you created. If a database is not nested under that page, share that database separately.
5. Redeploy the Vercel project.
6. Open LIFE OS, paste the root page URL, and click **Connect & Sync**.

The URL does not grant access by itself. The integration must be explicitly shared with the page. The integration token stays on the server and is stored in an encrypted, HTTP-only browser session after page access is verified.

## Database access

The dashboard reads and updates the LIFE OS database IDs configured in the environment variables. Existing BDS notes and exam trackers are not modified.

## Local development

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy

Import this repository into Vercel and add the environment variables from `.env.example`. Never commit `NOTION_TOKEN` or `AUTH_SECRET`.
