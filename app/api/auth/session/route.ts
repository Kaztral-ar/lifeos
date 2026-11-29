import { NextResponse } from "next/server";
import { getNotionSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getNotionSession();
  return NextResponse.json(session ? { connected: true, workspaceName: session.workspaceName } : { connected: false });
}
