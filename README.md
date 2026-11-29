# LIFE OS

A clean, light-mode personal dashboard that reads and writes directly to your Notion databases.

## Included
- Daily task checklist and completion percentage
- Active habits with per-day check-ins
- Sleep log with automatic duration calculation
- Study-time summary
- Mobile-responsive dashboard
- Server-side Notion API calls (the secret is never exposed to the browser)

## Setup
Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Create a Notion internal integration, connect it to the LIFE OS databases, and set `NOTION_TOKEN` in `.env.local`. Never commit secrets. See `.env.example` for database IDs and the project setup guide below.

## Deploy
Import this repository into Vercel and add every variable from `.env.example` in Project Settings → Environment Variables.

Existing BDS notes and exam trackers are not modified by this project.
