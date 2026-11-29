import { NextRequest, NextResponse } from "next/server";
import { getNotionSession, sealSession, sessionCookieName } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const appUrl = process.env.APP_URL;
  const fail = (reason: string) => NextResponse.redirect(new URL("/?notion=error&reason=" + encodeURIComponent(reason), appUrl || request.url));
  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get("lifeos_oauth_state")?.value;
  if (request.nextUrl.searchParams.get("error")) return fail("Notion authorization was cancelled.");
  if (!code || !returnedState || !expectedState || returnedState !== expectedState) return fail("The authorization request could not be verified. Please try again.");
  const clientId = process.env.NOTION_OAUTH_CLIENT_ID;
  const clientSecret = process.env.NOTION_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret || !appUrl) return fail("Notion OAuth credentials or APP_URL are missing.");
  const redirectUri = process.env.NOTION_REDIRECT_URI || new URL("/api/auth/notion/callback", appUrl).toString();
  try {
    const credentials = Buffer.from(clientId + ":" + clientSecret).toString("base64");
    const response = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: { Authorization: "Basic " + credentials, "Content-Type": "application/json", "Notion-Version": "2022-06-28" },
      body: JSON.stringify({ grant_type: "authorization_code", code, redirect_uri: redirectUri }),
      cache: "no-store"
    });
    const data = await response.json();
    if (!response.ok || !data.access_token) return fail(data.error_description || data.message || "Notion token exchange failed.");
    const owner = data.owner?.user || {};
    const session = {
      accessToken: data.access_token,
      workspaceName: data.workspace_name || "Connected Notion workspace",
      workspaceId: data.workspace_id || "",
      botId: data.bot_id || owner.id || ""
    };
    const result = NextResponse.redirect(new URL("/", appUrl));
    result.cookies.set(sessionCookieName, sealSession(session), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    result.cookies.delete("lifeos_oauth_state");
    return result;
  } catch {
    return fail("Unable to complete the Notion connection. Please try again.");
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(sessionCookieName);
  return response;
}
