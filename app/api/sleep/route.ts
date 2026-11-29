import { NextResponse } from "next/server";
import { createPage } from "@/lib/notion";

export async function POST(request: Request) {
  try {
    const { date, bedtime, wakeTime, quality = "Good", notes = "" } = await request.json();
    if (!date || !bedtime || !wakeTime) return NextResponse.json({ error: "Date, bedtime and wake time are required." }, { status: 400 });
    const start = new Date(bedtime);
    let end = new Date(wakeTime);
    if (end <= start) end.setDate(end.getDate() + 1);
    const duration = Math.round(((end.getTime() - start.getTime()) / 3600000) * 100) / 100;
    const page = await createPage(process.env.NOTION_SLEEP_LOGS_DB!, {
      Name: { title: [{ text: { content: `Sleep — ${date}` } }] },
      Date: { date: { start: date } },
      Bedtime: { date: { start: start.toISOString() } },
      "Wake time": { date: { start: end.toISOString() } },
      "Duration (hours)": { number: duration },
      Quality: { select: { name: quality } },
      Notes: { rich_text: notes ? [{ text: { content: notes } }] : [] }
    });
    return NextResponse.json({ id: page.id, duration });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
