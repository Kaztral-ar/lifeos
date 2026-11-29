import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientId = process.env.NOTION_OAUTH_CLIENT_ID;
  const appUrl = process.env.APP_URL;
  if (!clientId || !appUrl) {
    const response = NextResponse.redirect(new URL("/?connection=setup", request.url));
    return response;
  }
  const redirectUri = process.env.NOTION_REDIRECT_URI || new URL("/api/auth/notion/callback", appUrl).toString();
  const state = randomBytes(24).toString("hex");
  const url = new URL("https://api.notion.com/v1/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("owner", "user");
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  response.cookies.set("lifeos_oauth_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600 });
  return response;
}
