import { NextRequest, NextResponse } from "next/server";
import { sealSession, sessionCookieName } from "@/lib/session";

export const dynamic = "force-dynamic";

function extractPageId(input: string) {
  let url: URL;
  try { url = new URL(input.trim()); } catch { return null; }
  const host = url.hostname.toLowerCase();
  if (!(host === "notion.so" || host.endsWith(".notion.so") || host.endsWith(".notion.site"))) return null;
  const match = (url.pathname + url.search).match(/[0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return match ? match[0].replace(/-/g, "") : null;
}

export async function POST(request: NextRequest) {
  const token = process.env.NOTION_TOKEN;
  if (!token) return NextResponse.json({ error: "LIFE OS admin setup is incomplete. Add NOTION_TOKEN securely in Vercel environment variables." }, { status: 503 });
  let body: { pageUrl?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter a valid Notion page URL." }, { status: 400 }); }
  const pageId = body.pageUrl ? extractPageId(body.pageUrl) : null;
  if (!pageId) return NextResponse.json({ error: "That link does not look like a valid Notion page URL. Copy the link using Share → Copy link." }, { status: 400 });
  try {
    const response = await fetch("https://api.notion.com/v1/pages/" + pageId, {
      headers: { Authorization: "Bearer " + token, "Notion-Version": process.env.NOTION_VERSION || "2022-06-28" },
      cache: "no-store"
    });
    const page = await response.json();
    if (!response.ok) {
      const message = response.status === 404
        ? "LIFE OS could not access that page. Share the page with your Notion integration, then try again."
        : page.message || "Notion could not verify this page.";
      return NextResponse.json({ error: message }, { status: response.status });
    }
    const titleProp = Object.values(page.properties || {}).find((p: any) => p.type === "title") as any;
    const pageTitle = titleProp?.title?.map((part: any) => part.plain_text).join("") || "Notion workspace";
    const result = NextResponse.json({ connected: true, workspaceName: pageTitle });
    result.cookies.set(sessionCookieName, sealSession({
      accessToken: token,
      workspaceName: pageTitle,
      workspaceId: pageId,
      botId: ""
    }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return result;
  } catch {
    return NextResponse.json({ error: "Could not reach Notion. Please try again." }, { status: 502 });
  }
}
