import { NextResponse } from "next/server";
import { createPage, updatePage } from "@/lib/notion";

export async function POST(request: Request) {
  try {
    const { title, due, category = "Personal", priority = "Medium" } = await request.json();
    if (!title?.trim()) return NextResponse.json({ error: "Task title is required." }, { status: 400 });
    const page = await createPage(process.env.NOTION_TASKS_DB!, {
      Name: { title: [{ text: { content: title.trim() } }] },
      Due: { date: { start: due } },
      Completed: { checkbox: false },
      Category: { select: { name: category } },
      Priority: { select: { name: priority } }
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
