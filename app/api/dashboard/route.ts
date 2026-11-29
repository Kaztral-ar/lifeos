import { NextResponse } from "next/server";
import { queryDb, titleOf, dateOf, checkedOf, selectOf, numberOf, relationIds, todayLocal } from "@/lib/notion";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ids = {
      tasks: process.env.NOTION_TASKS_DB!,
      habits: process.env.NOTION_HABITS_DB!,
      checkins: process.env.NOTION_HABIT_CHECKINS_DB!,
      sleep: process.env.NOTION_SLEEP_LOGS_DB!,
      study: process.env.NOTION_STUDY_LOGS_DB!
    };
    if (Object.values(ids).some(x => !x)) throw new Error("One or more database IDs are missing from .env.local.");
    const today = todayLocal();
    const [taskRows, habitRows, checkinRows, sleepRows, studyRows] = await Promise.all([
      queryDb(ids.tasks, { property: "Due", date: { equals: today } }),
      queryDb(ids.habits, { property: "Active", checkbox: { equals: true } }),
      queryDb(ids.checkins, { property: "Date", date: { equals: today } }),
      queryDb(ids.sleep, { property: "Date", date: { equals: today } }),
      queryDb(ids.study, { property: "Date", date: { equals: today } })
    ]);
    const checkins = checkinRows.results.map((p: any) => ({
      id: p.id, title: titleOf(p), completed: checkedOf(p, "Completed"), habitIds: relationIds(p, "Habit")
    }));
    const habits = habitRows.results.map((p: any) => {
      const checkin = checkins.find((c: any) => c.habitIds.includes(p.id));
      return { id: p.id, title: titleOf(p), category: selectOf(p, "Category"), completed: Boolean(checkin?.completed), checkinId: checkin?.id || null };
    });
    const tasks = taskRows.results.map((p: any) => ({
      id: p.id, title: titleOf(p), completed: checkedOf(p, "Completed"), priority: selectOf(p, "Priority"), category: selectOf(p, "Category")
    }));
    const total = tasks.length + habits.length;
    const done = tasks.filter((x: any) => x.completed).length + habits.filter((x: any) => x.completed).length;
    const sleep = sleepRows.results[0] ? {
      duration: numberOf(sleepRows.results[0], "Duration (hours)"),
      bedtime: dateOf(sleepRows.results[0], "Bedtime"),
      wakeTime: dateOf(sleepRows.results[0], "Wake time")
    } : null;
    const studyMinutes = studyRows.results.reduce((sum: number, p: any) => sum + numberOf(p, "Duration (minutes)"), 0);
    return NextResponse.json({ date: today, tasks, habits, sleep, studyMinutes, progress: total ? Math.round(done / total * 100) : 0, completed: done, total });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
