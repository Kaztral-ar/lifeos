import { NextResponse } from "next/server";
import { createPage, updatePage } from "@/lib/notion";

export async function POST(request: Request) {
  try {
    const { habitId, habitName, date, completed } = await request.json();
    const databaseId = process.env.NOTION_HABIT_CHECKINS_DB!;
    if (!habitId || !date) return NextResponse.json({ error: "Habit and date are required." }, { status: 400 });
    const page = await createPage(databaseId, {
      Name: { title: [{ text: { content: `${habitName} — ${date}` } }] },
      Date: { date: { start: date } },
      Habit: { relation: [{ id: habitId }] },
      Completed: { checkbox: Boolean(completed) }
    });
    return NextResponse.json({ id: page.id });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  try {
    const { id, completed } = await request.json();
    await updatePage(id, { Completed: { checkbox: Boolean(completed) } });
    return NextResponse.json({ ok: true });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
