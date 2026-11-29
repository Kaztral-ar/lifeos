"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowUpRight, BookOpen, Check, CheckCircle2, Clock3, Moon, Plus, RefreshCw, Sparkles, Target, TrendingUp, LogOut } from "lucide-react";

type Task = { id: string; title: string; completed: boolean; priority: string; category: string };
type Habit = { id: string; title: string; category: string; completed: boolean; checkinId: string | null };
type Dashboard = { date: string; tasks: Task[]; habits: Habit[]; sleep: null | { duration: number; bedtime: string; wakeTime: string }; studyMinutes: number; progress: number; completed: number; total: number };
const prettyDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

export default function Home() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [workspace, setWorkspace] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [sleepOpen, setSleepOpen] = useState(false);
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState("Good");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/dashboard");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load your dashboard.");
      setData(result);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch("/api/auth/session").then(r => r.json()).then(s => { setConnected(s.connected); setWorkspace(s.workspaceName || ""); if (s.connected) load(); }).catch(() => setConnected(false)); }, [load]);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("connection") === "setup") setError("Notion sign-in is not configured yet. Add NOTION_OAUTH_CLIENT_ID, NOTION_OAUTH_CLIENT_SECRET, APP_URL and AUTH_SECRET in Vercel → Project Settings → Environment Variables, then redeploy."); }, []);
  async function connectNotion(e: React.FormEvent) {
    e.preventDefault(); setConnecting(true); setError("");
    try {
      const response = await fetch("/api/connect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pageUrl }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to connect this Notion page.");
      setConnected(true); setWorkspace(result.workspaceName || "Notion workspace"); await load();
    } catch (e: any) { setError(e.message); }
    finally { setConnecting(false); }
  }
  const progress = data?.progress || 0;
  const taskCount = data?.tasks.length || 0;
  const habitCount = data?.habits.length || 0;

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim() || !data) return;
    const response = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: taskTitle, due: data.date }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error); return; }
    setTaskTitle(""); await load();
  }
  async function toggleTask(task: Task) {
    const response = await fetch("/api/tasks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: task.id, completed: !task.completed }) });
    if (!response.ok) { const r = await response.json(); setError(r.error); return; }
    await load();
  }
  async function toggleHabit(habit: Habit) {
    const method = habit.checkinId ? "PATCH" : "POST";
    const body = habit.checkinId ? { id: habit.checkinId, completed: !habit.completed } : { habitId: habit.id, habitName: habit.title, date: data?.date, completed: true };
    const response = await fetch("/api/habits", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) { const r = await response.json(); setError(r.error); return; }
    await load();
  }
  async function saveSleep(e: React.FormEvent) {
    e.preventDefault(); if (!data) return;
    const date = data.date;
    const wakeDate = new Date(`${date}T${wakeTime}:00`);
    const bedtimeDate = new Date(`${date}T${bedtime}:00`);
    if (bedtimeDate >= wakeDate) bedtimeDate.setDate(bedtimeDate.getDate() - 1);
    const response = await fetch("/api/sleep", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date, bedtime: bedtimeDate.toISOString(), wakeTime: wakeDate.toISOString(), quality }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error); return; }
    setSleepOpen(false); await load();
  }
  const remaining = Math.max(0, (data?.total || 0) - (data?.completed || 0));
  if (connected === null) return <main className="auth-shell"><div className="auth-card"><span className="brand-mark"><Sparkles size={19}/></span><h1>Loading LIFE OS</h1><p>Checking your Notion connection…</p></div></main>;
  if (!connected) return <main className="auth-shell"><div className="auth-card"><span className="brand-mark"><Sparkles size={19}/></span><div className="eyebrow">YOUR PERSONAL COMMAND CENTRE</div><h1>Life, in one place<span>.</span></h1><p>Paste your LIFE OS Notion page link. We’ll verify access and sync your dashboard.</p>{error && <div className="alert"><strong>Connection issue</strong><span>{error}</span></div>}<form className="connect-form" onSubmit={connectNotion}><label htmlFor="notion-page-url">Notion page URL</label><input id="notion-page-url" type="url" value={pageUrl} onChange={e=>setPageUrl(e.target.value)} placeholder="https://www.notion.so/your-workspace/LIFE-OS-..." required/><button className="notion-login" type="submit" disabled={connecting}>{connecting ? "Connecting…" : "Connect & Sync"} <ArrowUpRight size={16}/></button></form><small className="auth-note">Before connecting, open your LIFE OS page in Notion → Share → Invite your integration. Your page and databases remain in your Notion workspace.</small></div></main>;
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Sparkles size={19}/></span><span>LIFE OS</span></div>
      <div className="side-label">WORKSPACE</div>
      <a className="nav active"><Activity size={17}/> Overview</a><a className="nav"><CheckCircle2 size={17}/> Daily tasks</a><a className="nav"><Target size={17}/> Habits</a><a className="nav"><Moon size={17}/> Sleep</a><a className="nav"><BookOpen size={17}/> Study</a>
      <div className="sidebar-bottom"><div className="notion-dot"/> Powered by Notion</div>
    </aside>
    <section className="main">
      <header className="topbar"><div><div className="eyebrow">YOUR PERSONAL COMMAND CENTRE</div><div className="top-title">Overview</div><div className="workspace-label">Connected · {workspace}</div></div><div className="top-actions"><button className="icon-button" onClick={load} aria-label="Refresh"><RefreshCw size={17} className={loading ? "spin" : ""}/></button><button className="icon-button" onClick={async()=>{await fetch("/api/auth/notion",{method:"DELETE"});setConnected(false);setData(null);setWorkspace("");}} aria-label="Disconnect Notion" title="Disconnect Notion"><LogOut size={16}/></button></div></header>
      {error && <div className="alert"><strong>Connection issue</strong><span>{error}</span><small>Check your environment values and confirm your Notion integration has access to every LIFE OS database.</small></div>}
      <div className="welcome"><div><div className="eyebrow">{data ? prettyDate(data.date).toUpperCase() : "YOUR DAY, IN FOCUS"}</div><h1>Make today count<span>.</span></h1><p>A little progress, repeated daily, changes everything.</p></div><div className="welcome-icon"><Sparkles size={28}/></div></div>
      <div className="stats">
        <article className="stat-card"><div className="stat-head">Daily completion <CheckCircle2 size={17}/></div><div className="stat-value">{progress}<small>%</small></div><div className="meter"><span style={{width:`${progress}%`}}/></div><div className="stat-foot">{data?.completed || 0} done · {remaining} left</div></article>
        <article className="stat-card"><div className="stat-head">Sleep last logged <Moon size={17}/></div><div className="stat-value">{data?.sleep ? data.sleep.duration.toFixed(1) : "—"}<small>{data?.sleep ? " hrs" : ""}</small></div><div className="stat-foot">{data?.sleep ? "Sleep record saved" : "No sleep entry for today"}</div></article>
        <article className="stat-card"><div className="stat-head">Habits today <Target size={17}/></div><div className="stat-value">{data?.habits.filter(h=>h.completed).length || 0}<small>/{habitCount}</small></div><div className="stat-foot">Daily habit check-ins</div></article>
        <article className="stat-card"><div className="stat-head">Study time <BookOpen size={17}/></div><div className="stat-value">{Math.floor((data?.studyMinutes || 0)/60)}<small>h {(data?.studyMinutes || 0)%60}m</small></div><div className="stat-foot">Logged study sessions</div></article>
      </div>
      <div className="content-grid">
        <section className="panel tasks-panel"><div className="panel-head"><div><div className="panel-title">Today's checklist</div><div className="panel-subtitle">Keep the important things moving</div></div><span className="count-pill">{data?.completed || 0}/{data?.total || 0}</span></div>
          <form className="add-task" onSubmit={addTask}><input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="Add a task for today…"/><button type="submit" aria-label="Add task"><Plus size={18}/></button></form>
          <div className="task-list">{(data?.tasks || []).map(task=><button key={task.id} className={`task-row ${task.completed ? "done" : ""}`} onClick={()=>toggleTask(task)}><span className="check-circle">{task.completed ? <Check size={13}/> : null}</span><span className="task-name">{task.title}</span><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></button>)}{!taskCount && <div className="empty">No tasks planned yet. Add your first task above.</div>}</div>
        </section>
        <section className="panel habits-panel"><div className="panel-head"><div><div className="panel-title">Daily habits</div><div className="panel-subtitle">Small actions, strong routines</div></div><span className="count-pill">{data?.habits.filter(h=>h.completed).length || 0}/{habitCount}</span></div>
          <div className="habit-list">{(data?.habits || []).map(habit=><button key={habit.id} className={`habit-row ${habit.completed ? "done" : ""}`} onClick={()=>toggleHabit(habit)}><span className="check-circle">{habit.completed ? <Check size={13}/> : null}</span><span className="habit-copy"><strong>{habit.title}</strong><small>{habit.category}</small></span></button>)}{!habitCount && <div className="empty">Your active habits will appear here.</div>}</div>
        </section>
      </div>
      <div className="bottom-grid">
        <section className="panel sleep-panel"><div className="panel-head"><div><div className="panel-title">Sleep tracker</div><div className="panel-subtitle">Protect your recovery</div></div><Moon size={18}/></div>
          {data?.sleep ? <div className="sleep-result"><strong>{data.sleep.duration.toFixed(1)} hours</strong><span>Last recorded sleep</span></div> : <div className="sleep-empty">Log your bedtime and wake-up time to start tracking sleep.</div>}
          <button className="secondary-button" onClick={()=>setSleepOpen(!sleepOpen)}>{sleepOpen ? "Close form" : "Log sleep"} <ArrowUpRight size={15}/></button>
          {sleepOpen && <form className="sleep-form" onSubmit={saveSleep}><label>Bedtime<input type="time" value={bedtime} onChange={e=>setBedtime(e.target.value)}/></label><label>Wake-up time<input type="time" value={wakeTime} onChange={e=>setWakeTime(e.target.value)}/></label><label>Sleep quality<select value={quality} onChange={e=>setQuality(e.target.value)}><option>Great</option><option>Good</option><option>Fair</option><option>Poor</option></select></label><button className="primary-button" type="submit">Save sleep log</button></form>}
        </section>
        <section className="panel focus-panel"><div className="panel-head"><div><div className="panel-title">Today's focus</div><div className="panel-subtitle">Your progress at a glance</div></div><TrendingUp size={18}/></div><div className="focus-number">{progress}%</div><div className="focus-caption">of your planned actions completed</div><div className="focus-tip"><Clock3 size={16}/><span>Consistency beats intensity. Aim for a steady day, not a perfect one.</span></div></section>
      </div>
      <footer>Built around your life. Your records stay in your Notion workspace.</footer>
    </section>
  </main>;
}
