"use client";
import {useEffect,useRef,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import studyTopics from "@/data/study-topics.json";
import {Activity,BookOpen,Check,CheckCircle2,ChevronRight,Flame,Goal,LayoutDashboard,Moon,Plus,Sparkles,Target,Trash2,CalendarDays,ChevronLeft,Wallet} from "lucide-react";
const db=createClient();
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const starters=[["Morning face cleanse","Morning",7],["Brush teeth twice daily","Self-care",7],["Morning shower","Morning",7],["Eat breakfast","Nutrition",7],["Stay hydrated (2–3 L)","Health",7],["Focused BDS study","Study",6],["Eat lunch","Nutrition",7],["Afternoon face cleanse","Afternoon",7],["Coding & gaming","Personal",5],["Eat dinner","Nutrition",7],["Night face cleanse","Night",7],["Plan tomorrow","Personal",7]] as const;
const sections=["Overview","Tasks","Habits","Study","Sleep","Goals","Spend"] as const;
type SectionName=(typeof sections)[number];
export default function Home(){
 const [error,Err]=useState(""),[section,Sec]=useState<SectionName>("Overview"),[sectionReady,SetSectionReady]=useState(false);
 useEffect(()=>{const saved=window.localStorage.getItem("lifeos-active-section");if(saved&&sections.includes(saved as SectionName))Sec(saved as SectionName);SetSectionReady(true)},[]);
 useEffect(()=>{if(sectionReady)window.localStorage.setItem("lifeos-active-section",section)},[section,sectionReady]);
 const [tasks,T]=useState<any[]>([]),[tomorrowTasks,TomorrowTasks]=useState<any[]>([]),[tomorrowTask,SetTomorrowTask]=useState(""),[habits,H]=useState<any[]>([]),[checks,C]=useState<any[]>([]),[sleepLogs,Sl]=useState<any[]>([]),[study,St]=useState<any[]>([]),[goals,G]=useState<any[]>([]),[transactions,Money]=useState<any[]>([]),[studyChecklist,SetStudyChecklist]=useState<any[]>([]);
 const [deleteTarget,SetDeleteTarget]=useState<any>(null),[editTarget,SetEditTarget]=useState<any>(null),[editValues,SetEditValues]=useState<any>({});
 const [selectedDate,SelectDate]=useState(today());
 const [clockNow,SetClockNow]=useState(()=>new Date());
 useEffect(()=>{const timer=window.setInterval(()=>SetClockNow(new Date()),1000);return ()=>window.clearInterval(timer)},[]);
 const [task,Q]=useState(""),[subject,Su]=useState("Anatomy"),[topic,To]=useState(""),[mins,Mi]=useState("45"),[manualSubject,SetManualSubject]=useState(""),[manualHeading,SetManualHeading]=useState("Essay Questions · 10 marks"),[manualTopic,SetManualTopic]=useState(""),[studyJson,SetStudyJson]=useState(""),[showStudyJson,SetShowStudyJson]=useState(false),[activeStudySubject,SetActiveStudySubject]=useState(""),[subjectTopicHeading,SetSubjectTopicHeading]=useState("Topics"),[subjectTopicName,SetSubjectTopicName]=useState(""),[subjectJsonTarget,SetSubjectJsonTarget]=useState(""),[subjectJsonDraft,SetSubjectJsonDraft]=useState(""),[bedtime,Bed]=useState("23:00"),[wake,Wake]=useState("07:00"),[quality,Qu]=useState("Good"),[goal,Go]=useState(""),[goalDate,SetGoalDate]=useState(today()),[moneyType,SetMoneyType]=useState("expense"),[moneyAmount,SetMoneyAmount]=useState(""),[moneyCategory,SetMoneyCategory]=useState("Food & dining"),[moneyDescription,SetMoneyDescription]=useState(""),[moneyMerchant,SetMoneyMerchant]=useState("");

 async function load(){const d=selectedDate,tomorrowDate=(()=>{const x=new Date(today()+"T12:00:00");x.setDate(x.getDate()+1);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")})(),currentMonthDate=new Date(today()+"T12:00:00"),rangeStart=new Date(currentMonthDate.getFullYear(),currentMonthDate.getMonth()-11,1),rangeEnd=new Date(currentMonthDate.getFullYear(),currentMonthDate.getMonth()+1,0),fmt=(x:Date)=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-"),monthStart=fmt(rangeStart),monthEnd=fmt(rangeEnd);const [a,planned,b,c,d1,e,f,g]=await Promise.all([db.from("tasks").select("*").eq("due_date",d).order("created_at"),db.from("tasks").select("*").eq("due_date",tomorrowDate).order("created_at"),db.from("habits").select("*").eq("active",true).order("created_at",{ascending:true}),db.from("habit_checkins").select("*").eq("checkin_date",d),db.from("sleep_logs").select("*").eq("sleep_date",d).order("bedtime",{ascending:true}),db.from("study_logs").select("*").eq("studied_at",d),db.from("goals").select("*").eq("status","active"),db.from("money_transactions").select("*").gte("transaction_date",monthStart).lte("transaction_date",monthEnd).order("transaction_date",{ascending:false}).order("created_at",{ascending:false})]);if(a.error||planned.error||b.error||c.error||d1.error||e.error||f.error||g.error){Err(a.error?.message||planned.error?.message||b.error?.message||c.error?.message||d1.error?.message||e.error?.message||f.error?.message||g.error?.message||"Unable to load LIFE OS data.");return}T(a.data||[]);TomorrowTasks(planned.data||[]);H(b.data||[]);C(c.data||[]);Sl(d1.data||[]);St(e.data||[]);G(f.data||[]);Money(g.data||[]);const checklistResult=await db.from("study_topic_checklist").select("*");if(checklistResult.error)Err(checklistResult.error.message);else SetStudyChecklist(checklistResult.data||[])}
 useEffect(()=>{load()},[selectedDate]);
 useEffect(()=>{(async()=>{const {data}=await db.from("habits").select("id").eq("active",true).limit(1);if(!data?.length){await db.from("habits").insert(starters.map(([title,category,target_days])=>({title,category,target_days})));load()}})()},[]);
 async function addTask(e:React.FormEvent){e.preventDefault();if(!task.trim())return;const r=await db.from("tasks").insert({title:task,due_date:selectedDate});if(r.error)Err(r.error.message);else{Q("");load()}}
 async function addTomorrowTask(e:React.FormEvent){e.preventDefault();if(!tomorrowTask.trim())return;const x=new Date(today()+"T12:00:00");x.setDate(x.getDate()+1);const due_date=[x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-");const r=await db.from("tasks").insert({title:tomorrowTask.trim(),due_date});if(r.error)Err(r.error.message);else{SetTomorrowTask("");load()}}
 async function toggleTask(x:any){const r=await db.from("tasks").update({completed:!x.completed,completed_at:!x.completed?new Date().toISOString():null}).eq("id",x.id);if(r.error)Err(r.error.message);else load()}
 async function deleteItem(){if(!deleteTarget)return;if(deleteTarget.type==="studySubject"){await deleteStudySubject(deleteTarget.subject);return}let r;if(deleteTarget.type==="task"){r=await db.from("tasks").delete().eq("id",deleteTarget.id)}else if(deleteTarget.type==="studyTopic"){r=await db.from("study_topic_checklist").delete().eq("id",deleteTarget.id)}else if(deleteTarget.type==="sleep"){r=await db.from("sleep_logs").delete().eq("id",deleteTarget.id)}else if(deleteTarget.type==="goal"){r=await db.from("goals").delete().eq("id",deleteTarget.id)}else if(deleteTarget.type==="money"){r=await db.from("money_transactions").delete().eq("id",deleteTarget.id)}else if(deleteTarget.type==="study"){r=await db.from("study_logs").delete().eq("id",deleteTarget.id)}else{const checksResult=await db.from("habit_checkins").delete().eq("habit_id",deleteTarget.id);if(checksResult.error){Err(checksResult.error.message);return}r=await db.from("habits").delete().eq("id",deleteTarget.id)}if(r.error)Err(r.error.message);else{SetDeleteTarget(null);load()}}
 function openEdit(type:string,item:any){
  const values:any={...item};
  if(type==="sleep"){values.sleep_date=item.sleep_date||selectedDate;values.bedtime=new Date(item.bedtime).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Kolkata"});values.wake_time=new Date(item.wake_time).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Kolkata"})}
  if(type==="money"){values.amount=String(item.amount);values.transaction_date=item.transaction_date}
  if(type==="study")values.duration_minutes=String(item.duration_minutes);if(type==="studyTopic"){const parsed=splitStudyTopic(item.topic);values.subject=item.subject;values.heading=parsed.heading;values.topic=parsed.name;}
  if(type==="habit")values.target_days=String(item.target_days);
  if(type==="task")values.due_date=item.due_date;
  if(type==="goal")values.target_date=item.target_date||"";
  if(type==="study")values.studied_at=item.studied_at;
  SetEditTarget({type,item});SetEditValues(values);
 }
 async function saveEdit(e:React.FormEvent){
  e.preventDefault();if(!editTarget)return;
  const {type,item}=editTarget,v=editValues;let table="",patch:any={};
  if(type==="task"){table="tasks";patch={title:v.title,due_date:v.due_date}}
  else if(type==="habit"){table="habits";patch={title:v.title,category:v.category,target_days:Number(v.target_days)}}
  else if(type==="study"){table="study_logs";patch={subject:v.subject,topic:v.topic,duration_minutes:Number(v.duration_minutes),studied_at:v.studied_at}}else if(type==="studyTopic"){table="study_topic_checklist";patch={subject:v.subject.trim(),topic:v.heading.trim()+"|||"+v.topic.trim()}}
  else if(type==="sleep"){table="sleep_logs";const bed=new Date(v.sleep_date+"T"+v.bedtime+":00+05:30"),wakeAt=new Date(v.sleep_date+"T"+v.wake_time+":00+05:30");if(wakeAt<=bed)wakeAt.setDate(wakeAt.getDate()+1);patch={sleep_date:v.sleep_date,bedtime:bed.toISOString(),wake_time:wakeAt.toISOString()}}
  else if(type==="goal"){table="goals";patch={title:v.title,target_date:v.target_date||null}}
  else if(type==="money"){table="money_transactions";const amount=Number(v.amount);if(!Number.isFinite(amount)||amount<=0){Err("Enter an amount greater than zero.");return}patch={transaction_type:v.transaction_type,amount,category:v.category,merchant:v.merchant||"",description:v.description||"",transaction_date:v.transaction_date}}
  const result=await db.from(table).update(patch).eq("id",item.id);
  if(result.error)Err(result.error.message);else{SetEditTarget(null);load()}
 }
 async function toggleHabit(x:any){const old=checks.find(c=>c.habit_id===x.id);const r=old?await db.from("habit_checkins").update({completed:!old.completed}).eq("id",old.id):await db.from("habit_checkins").insert({habit_id:x.id,checkin_date:selectedDate});if(r.error)Err(r.error.message);else load()}
 function getSleepAssessment(bed:string,wak:string,date=selectedDate){const d=date;const b=new Date(d+"T"+bed),w=new Date(d+"T"+wak);if(w<=b)w.setDate(w.getDate()+1);const duration=Math.max(0,(w.getTime()-b.getTime())/3600000);const label=duration<6?"Insufficient":duration<7?"A little short":duration<=9?"Good range":"Long sleep";const note=duration<6?"Below the recommended range for most adults.":duration<7?"A little below the usual adult target.":duration<=9?"Within the usual 7–9 hour adult sleep range.":"More than 9 hours; consider how rested you feel.";return {duration,label,note,bedAt:b,wakeAt:w}}
 async function saveSleep(e:React.FormEvent){e.preventDefault();const d=selectedDate,assessment=getSleepAssessment(bedtime,wake,d);const r=await db.from("sleep_logs").insert({sleep_date:d,bedtime:assessment.bedAt.toISOString(),wake_time:assessment.wakeAt.toISOString(),quality:assessment.label});if(r.error)Err(r.error.message);else load()}
 async function saveStudy(e:React.FormEvent){e.preventDefault();const r=await db.from("study_logs").insert({subject,topic,duration_minutes:Number(mins),studied_at:today()});if(r.error)Err(r.error.message);else{To("");load()}}
 const DELETED_SUBJECT_MARKER="__LIFEOS_SUBJECT_DELETED__";
 function splitStudyTopic(value:string){const parts=value.split("|||");return parts.length>1?{heading:parts[0],name:parts.slice(1).join("|||")}:{heading:"Topics",name:value}}
 async function deleteStudySubject(subjectName:string){const removed=await db.from("study_topic_checklist").delete().eq("subject",subjectName);if(removed.error){Err(removed.error.message);return}const marker=await db.from("study_topic_checklist").insert({subject:subjectName,topic:DELETED_SUBJECT_MARKER,completed:false,completed_at:null});if(marker.error){Err(marker.error.message);return}SetStudyChecklist(old=>[...old.filter(x=>x.subject!==subjectName),{subject:subjectName,topic:DELETED_SUBJECT_MARKER,completed:false}]);SetDeleteTarget(null)}
 async function toggleStudyTopic(topicSubject:string,topicName:string,completed:boolean){const result=await db.from("study_topic_checklist").upsert({subject:topicSubject,topic:topicName,completed,completed_at:completed?new Date().toISOString():null},{onConflict:"subject,topic"}).select().single();if(result.error)Err(result.error.message);else SetStudyChecklist(old=>[...old.filter(x=>!(x.subject===topicSubject&&x.topic===topicName)),result.data])}
 async function saveSubjectTopic(e:React.FormEvent){e.preventDefault();const subjectName=activeStudySubject.trim(),heading=subjectTopicHeading.trim()||"Topics",name=subjectTopicName.trim();if(!subjectName||!name)return;const stored=heading+"|||"+name;const unhide=await db.from("study_topic_checklist").delete().eq("subject",subjectName).eq("topic",DELETED_SUBJECT_MARKER);if(unhide.error){Err(unhide.error.message);return}const result=await db.from("study_topic_checklist").upsert({subject:subjectName,topic:stored,completed:false,completed_at:null},{onConflict:"subject,topic",ignoreDuplicates:true}).select().maybeSingle();if(result.error)Err(result.error.message);else{if(result.data)SetStudyChecklist(old=>[...old.filter(x=>x.id!==result.data.id),result.data]);else await load();SetSubjectTopicName("");}}
 async function importSubjectJson(e:React.FormEvent){e.preventDefault();const subjectName=subjectJsonTarget;try{const parsed=JSON.parse(subjectJsonDraft);if(!subjectName)throw new Error("Choose a subject first.");const rows:any[]=[];if(Array.isArray(parsed)){if(!parsed.every(x=>typeof x==="string"&&x.trim()))throw new Error("JSON array must contain topic strings.");for(const name of parsed)rows.push({subject:subjectName,topic:"Topics|||"+name.trim(),completed:false,completed_at:null});}else if(parsed&&typeof parsed==="object"){for(const [heading,topics] of Object.entries(parsed)){if(!Array.isArray(topics)||!topics.every(x=>typeof x==="string"&&x.trim()))throw new Error("Each heading must contain an array of topic strings.");for(const name of topics as string[])rows.push({subject:subjectName,topic:heading.trim()+"|||"+name.trim(),completed:false,completed_at:null});}}else throw new Error("Use a JSON array or an object of section headings and topic arrays.");if(!rows.length)throw new Error("No topics found in this JSON.");const unhide=await db.from("study_topic_checklist").delete().eq("subject",subjectName).eq("topic",DELETED_SUBJECT_MARKER);if(unhide.error)throw unhide.error;const result=await db.from("study_topic_checklist").upsert(rows,{onConflict:"subject,topic",ignoreDuplicates:true}).select();if(result.error)throw result.error;SetStudyChecklist(old=>[...old.filter(x=>x.subject!==subjectName||x.topic!==DELETED_SUBJECT_MARKER),...(result.data||[])]);SetSubjectJsonDraft("");SetSubjectJsonTarget("");}catch(error:any){Err(error?.message||"Invalid study JSON.");}}
 async function addStudyTopic(e:React.FormEvent){e.preventDefault();const s=manualSubject.trim(),h=manualHeading.trim(),t=manualTopic.trim();if(!s||!h||!t)return;const stored=h+"|||"+t;const unhide=await db.from("study_topic_checklist").delete().eq("subject",s).eq("topic",DELETED_SUBJECT_MARKER);if(unhide.error){Err(unhide.error.message);return}const existing=await db.from("study_topic_checklist").select("id").eq("subject",s).eq("topic",stored).maybeSingle();if(existing.error){Err(existing.error.message);return}if(existing.data){Err("This topic already exists under that heading.");return}const result=await db.from("study_topic_checklist").insert({subject:s,topic:stored,completed:false,completed_at:null}).select().single();if(result.error)Err(result.error.message);else{SetStudyChecklist(old=>[...old,result.data]);SetManualTopic("");}}
 async function importStudyTopics(e:React.FormEvent){e.preventDefault();try{const parsed=JSON.parse(studyJson);if(!parsed||Array.isArray(parsed)||typeof parsed!=="object")throw new Error("JSON must be an object with subject names as keys.");const rows:any[]=[];for(const [s,sections] of Object.entries(parsed)){if(!s.trim()||!sections||typeof sections!=="object"||Array.isArray(sections))throw new Error("Each subject must contain section headings and topic arrays.");for(const [heading,topics] of Object.entries(sections as Record<string,unknown>)){if(!Array.isArray(topics)||!topics.every(x=>typeof x==="string"&&x.trim()))throw new Error("Every section must contain an array of non-empty topic strings.");for(const name of topics as string[])rows.push({subject:s.trim(),topic:heading.trim()+"|||"+name.trim(),completed:false,completed_at:null});}}if(!rows.length)throw new Error("No topics found in this JSON.");const subjectNames=Object.keys(parsed).map(x=>x.trim());const unhide=await db.from("study_topic_checklist").delete().in("subject",subjectNames).eq("topic",DELETED_SUBJECT_MARKER);if(unhide.error)throw unhide.error;const result=await db.from("study_topic_checklist").upsert(rows,{onConflict:"subject,topic",ignoreDuplicates:true}).select();if(result.error)throw result.error;await load();SetStudyJson("");SetShowStudyJson(false);}catch(error:any){Err(error?.message||"Invalid study JSON.");}}
 async function saveGoal(e:React.FormEvent){
  e.preventDefault();
  if(!goal.trim())return;
  const r=await db.from("goals").insert({title:goal,target_date:goalDate||null});
  if(r.error)Err(r.error.message);
  else{Go("");load()}
}
async function saveMoney(e:React.FormEvent){
  e.preventDefault();
  const amount=Number(moneyAmount);
  if(!Number.isFinite(amount)||amount<=0){Err("Enter an amount greater than zero.");return}
  const r=await db.from("money_transactions").insert({transaction_type:moneyType,amount,category:moneyCategory,merchant:moneyMerchant.trim(),description:moneyDescription.trim(),transaction_date:today()});
  if(r.error)Err(r.error.message);
  else{SetMoneyAmount("");SetMoneyDescription("");SetMoneyMerchant("");load()}
}
 const done=tasks.filter(x=>x.completed).length+checks.filter(x=>x.completed).length,total=tasks.length+habits.length,pct=total?Math.round(done/total*100):0,minutes=study.reduce((n,x)=>n+x.duration_minutes,0),hours=sleepLogs.reduce((sum,x)=>sum+(new Date(x.wake_time).getTime()-new Date(x.bedtime).getTime())/3600000,0),sleep=sleepLogs[sleepLogs.length-1];
 return <div className="app"><aside className="sidebar"><div className="brand"><span className="logo"><Sparkles size={18}/></span><b>LIFE<span>OS</span></b></div><p className="sidecaption">WORKSPACE</p><div className="desktop-nav">{sections.map(n=>{const i=sections.indexOf(n),Icon=[LayoutDashboard,CheckCircle2,Target,BookOpen,Moon,Goal,Wallet][i];return <button key={n} onClick={()=>Sec(n)} className={"nav "+(section===n?"selected":"")}><Icon size={17}/><span>{n}</span>{section===n&&<ChevronRight size={15}/>}</button>})}</div><div className="mobile-nav">{sections.map(n=>{const i=sections.indexOf(n),Icon=[LayoutDashboard,CheckCircle2,Target,BookOpen,Moon,Goal,Wallet][i];return <button key={n} onClick={()=>Sec(n)} className={"nav "+(section===n?"selected":"")}><Icon size={17}/><span>{n}</span></button>})}</div></aside>
 <main className="main"><header className="top"><div><p className="kicker">YOUR PERSONAL OPERATING SYSTEM</p><h2>{section}</h2></div><div className="top-date"><span>{new Date(today()+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</span><small>{clockNow.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})}</small><button className="iconbtn" onClick={load} aria-label="Refresh data"><Activity size={17}/></button></div></header>{error&&<div className="errorbar">{error}<button onClick={()=>Err("")}>×</button></div>}{editTarget&&<div className="modalbackdrop" onClick={()=>SetEditTarget(null)}><section className="delete-modal edit-modal" role="dialog" aria-modal="true" aria-labelledby="edit-title" onClick={e=>e.stopPropagation()}><div className="delete-icon edit-icon"><BookOpen size={21}/></div><p className="modal-eyebrow">EDIT {editTarget.type.toUpperCase()}</p><h3 id="edit-title">Update {editTarget.type==="money"?"transaction":editTarget.type==="sleep"?"sleep session":editTarget.type==="study"?"study session":editTarget.type}</h3><form className="edit-form" onSubmit={saveEdit}>
{editTarget.type==="task"&&<><label>Task<input required value={editValues.title||""} onChange={e=>SetEditValues({...editValues,title:e.target.value})}/></label><label>Due date<input type="date" required value={editValues.due_date||""} onChange={e=>SetEditValues({...editValues,due_date:e.target.value})}/></label></>}
{editTarget.type==="habit"&&<><label>Habit<input required value={editValues.title||""} onChange={e=>SetEditValues({...editValues,title:e.target.value})}/></label><label>Category<input value={editValues.category||""} onChange={e=>SetEditValues({...editValues,category:e.target.value})}/></label><label>Target days per week<input type="number" min="1" max="7" value={editValues.target_days||"7"} onChange={e=>SetEditValues({...editValues,target_days:e.target.value})}/></label></>}
{editTarget.type==="study"&&<><label>Subject<select required value={editValues.subject||""} onChange={e=>SetEditValues({...editValues,subject:e.target.value,topic:""})}><option value="">Choose subject</option>{Object.keys(studyTopics).map(name=><option key={name} value={name}>{name}</option>)}</select></label><label>Topic<select required value={editValues.topic||""} onChange={e=>SetEditValues({...editValues,topic:e.target.value})}><option value="">Choose topic</option>{((studyTopics as Record<string,string[]>)[editValues.subject]||[]).map(name=><option key={name} value={name}>{name}</option>)}{editValues.topic&&!((studyTopics as Record<string,string[]>)[editValues.subject]||[]).includes(editValues.topic)&&<option value={editValues.topic}>{editValues.topic}</option>}</select></label><label>Duration (minutes)<input type="number" min="1" required value={editValues.duration_minutes||""} onChange={e=>SetEditValues({...editValues,duration_minutes:e.target.value})}/></label><label>Study date<input type="date" required value={editValues.studied_at||""} onChange={e=>SetEditValues({...editValues,studied_at:e.target.value})}/></label></>}
{editTarget.type==="studyTopic"&&<><label>Subject<input required value={editValues.subject||""} onChange={e=>SetEditValues({...editValues,subject:e.target.value})}/></label><label>Section heading<input required value={editValues.heading||""} onChange={e=>SetEditValues({...editValues,heading:e.target.value})}/></label><label>Topic<input required value={editValues.topic||""} onChange={e=>SetEditValues({...editValues,topic:e.target.value})}/></label></>}
{editTarget.type==="sleep"&&<><label>Sleep date<input type="date" required value={editValues.sleep_date||""} onChange={e=>SetEditValues({...editValues,sleep_date:e.target.value})}/></label><label>Bedtime<input type="time" required value={editValues.bedtime||""} onChange={e=>SetEditValues({...editValues,bedtime:e.target.value})}/></label><label>Wake-up time<input type="time" required value={editValues.wake_time||""} onChange={e=>SetEditValues({...editValues,wake_time:e.target.value})}/></label></>}
{editTarget.type==="goal"&&<><label>Goal<input required value={editValues.title||""} onChange={e=>SetEditValues({...editValues,title:e.target.value})}/></label><label>Target date<input type="date" value={editValues.target_date||""} onChange={e=>SetEditValues({...editValues,target_date:e.target.value})}/></label></>}
{editTarget.type==="money"&&<><label>Type<select value={editValues.transaction_type||"expense"} onChange={e=>SetEditValues({...editValues,transaction_type:e.target.value})}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Amount (₹)<input type="number" min="0.01" step="0.01" required value={editValues.amount||""} onChange={e=>SetEditValues({...editValues,amount:e.target.value})}/></label><label>Category<input required value={editValues.category||""} onChange={e=>SetEditValues({...editValues,category:e.target.value})}/></label><label>Merchant<input value={editValues.merchant||""} onChange={e=>SetEditValues({...editValues,merchant:e.target.value})}/></label><label>Description<input value={editValues.description||""} onChange={e=>SetEditValues({...editValues,description:e.target.value})}/></label><label>Date<input type="date" required value={editValues.transaction_date||""} onChange={e=>SetEditValues({...editValues,transaction_date:e.target.value})}/></label></>}
<div className="modal-actions"><button type="button" className="cancel-delete" onClick={()=>SetEditTarget(null)}>Cancel</button><button type="submit" className="confirm-edit">Save changes</button></div></form></section></div>}{deleteTarget&&<div className="modalbackdrop" onClick={()=>SetDeleteTarget(null)}><section className="delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title" onClick={e=>e.stopPropagation()}><div className="delete-icon"><Trash2 size={22}/></div><p className="modal-eyebrow">DELETE {deleteTarget.type==="studySubject"?"SUBJECT":deleteTarget.type==="studyTopic"?"STUDY TOPIC":deleteTarget.type==="task"?"TASK":deleteTarget.type==="sleep"?"SLEEP LOG":deleteTarget.type==="goal"?"GOAL":deleteTarget.type==="money"?"TRANSACTION":deleteTarget.type==="study"?"STUDY SESSION":"HABIT"}</p><h3 id="delete-title">Remove this {deleteTarget.type==="studySubject"?"subject and all its topics":deleteTarget.type==="studyTopic"?"study topic":deleteTarget.type==="sleep"?"sleep log":deleteTarget.type==="goal"?"goal":deleteTarget.type==="money"?"transaction":deleteTarget.type==="study"?"study session":deleteTarget.type}?</h3><p className="modal-copy">“{deleteTarget.title}” will be permanently deleted. This action can’t be undone.</p><div className="modal-actions"><button className="cancel-delete" onClick={()=>SetDeleteTarget(null)}>Keep {deleteTarget.type==="studySubject"?"subject":deleteTarget.type==="studyTopic"?"topic":deleteTarget.type==="sleep"?"sleep log":deleteTarget.type}</button><button className="confirm-delete" onClick={deleteItem}>Delete {deleteTarget.type==="studySubject"?"subject":deleteTarget.type==="studyTopic"?"topic":deleteTarget.type==="sleep"?"sleep log":deleteTarget.type}</button></div></section></div>}
 {section==="Overview"&&<><section className="hero"><div><p className="kicker">A NEW DAY, A FRESH START</p><h1>Small steps.<br/><em>Real progress.</em></h1><p>Build a life that feels as good as it looks.</p></div><div className="heroart"><Sparkles size={36}/><span>FOCUS ON WHAT MATTERS</span></div></section><section className="stats"><article><span>DAILY PROGRESS</span><strong>{pct}<small>%</small></strong><div className="progress"><i style={{width:pct+"%"}}/></div><p>{done} of {total} actions complete</p></article><article><span>SLEEP LAST NIGHT</span><strong>{sleepLogs.length?hours.toFixed(1):"—"}<small>{sleepLogs.length?"hrs":""}</small></strong><p>{sleepLogs.length?sleepLogs.length+" sleep sessions":"Log your sleep"}</p></article><article><span>STUDY TIME</span><strong>{Math.floor(minutes/60)}<small>h {minutes%60}m</small></strong><p>Focused learning today</p></article><article><span>ACTIVE GOALS</span><strong>{goals.length}</strong><p>Keep moving forward</p></article></section><CalendarView selectedDate={selectedDate} onSelect={SelectDate} habitCount={habits.length} refreshKey={tasks.map(x=>x.id+String(x.completed)).join("|")+checks.map(x=>x.id+String(x.completed)).join("|")}/><div className="twocol"><Panel title="Selected day tasks" subtitle="Make the important things happen" action={()=>Sec("Tasks")}><TaskList items={tasks.slice(0,6)} toggle={toggleTask} remove={SetDeleteTarget} edit={openEdit}/><form className="addrow" onSubmit={addTask}><input value={task} onChange={e=>Q(e.target.value)} placeholder="Add a task…"/><button><Plus size={17}/></button></form></Panel><Panel title="Daily habits" subtitle="Consistency over perfection" action={()=>Sec("Habits")}><HabitList items={habits.slice(0,7)} checks={checks} toggle={toggleHabit} remove={SetDeleteTarget} edit={openEdit}/></Panel></div><div className="panel tomorrow-plan"><div className="paneltitle"><div><h3>Plan tomorrow</h3><p>Choose the main tasks you want to start the next day with.</p></div><span className="plan-count">{tomorrowTasks.filter(x=>!x.completed).length} left</span></div><form className="addrow" onSubmit={addTomorrowTask}><input value={tomorrowTask} onChange={e=>SetTomorrowTask(e.target.value)} placeholder="What is tomorrow’s main task?" aria-label="Tomorrow’s main task"/><button><Plus size={17}/> Add</button></form><TaskList items={tomorrowTasks} toggle={toggleTask} remove={SetDeleteTarget} edit={openEdit}/></div><div className="twocol lower"><div className="panel quote"><Flame/><h3>Show up for yourself.</h3><p>You don't need a perfect day. Just keep your promises to yourself.</p></div><div className="panel"><h3>Study checklist</h3><p className="muted">Keep moving through your subjects, one topic at a time.</p><button className="outline" onClick={()=>Sec("Study")}>Open checklist ↗</button></div></div></>}
 {section==="Tasks"&&<><Intro title="Clear your mind." text="Capture tasks, then work through them one by one."/><div className="panel"><form className="addrow" onSubmit={addTask}><input value={task} onChange={e=>Q(e.target.value)} placeholder="What needs to get done?"/><button><Plus size={17}/> Add task</button></form><TaskList items={tasks} toggle={toggleTask} remove={SetDeleteTarget} edit={openEdit}/></div></>}
 {section==="Habits"&&<><Intro title="Become who you want to be." text="Daily habits that compound into a better life."/><div className="panel"><HabitList items={habits} checks={checks} toggle={toggleHabit} remove={SetDeleteTarget} edit={openEdit}/></div></>}
 {section==="Study"&&<><Intro title="Your study checklist." text="Choose a subject, add topics and tick them off as you study."/><section className="study-checklist-grid">{Array.from(new Set([...Object.keys(studyTopics),...studyChecklist.map(x=>x.subject)])).filter(group=>!studyChecklist.some(x=>x.subject===group&&x.topic===DELETED_SUBJECT_MARKER)).sort().map(group=>{const base=((studyTopics as Record<string,string[]>)[group]||[]).map(name=>({id:null,subject:group,topic:name,completed:studyChecklist.some(x=>x.subject===group&&x.topic===name&&x.completed)}));const extra=studyChecklist.filter(x=>x.subject===group&&!((studyTopics as Record<string,string[]>)[group]||[]).includes(x.topic)).map(x=>({...x,completed:!!x.completed}));const all=[...base,...extra];const headings=Array.from(new Set(all.map(x=>splitStudyTopic(x.topic).heading)));return <article className="panel study-subject-card" key={group}><div className="study-subject-row"><HoldDeleteAction onDelete={()=>SetDeleteTarget({type:"studySubject",subject:group,title:group})}><div className="study-subject-name"><h3>{group}</h3></div></HoldDeleteAction><SubjectAddButton onQuick={()=>{SetActiveStudySubject(activeStudySubject===group?"":group);SetSubjectJsonTarget("");}} onLong={()=>{SetSubjectJsonTarget(group);SetActiveStudySubject("");}}/></div>{activeStudySubject===group&&<form className="subject-topic-form" onSubmit={saveSubjectTopic}><label>Section<input value={subjectTopicHeading} onChange={e=>SetSubjectTopicHeading(e.target.value)} placeholder="e.g. Short notes"/></label><label>Topic<input autoFocus required value={subjectTopicName} onChange={e=>SetSubjectTopicName(e.target.value)} placeholder="Add a topic"/></label><div><button className="primary">Add topic</button><button type="button" className="outline" onClick={()=>SetActiveStudySubject("")}>Cancel</button></div></form>}{subjectJsonTarget===group&&<form className="study-json-form subject-json-form" onSubmit={importSubjectJson}><label>Import topics as JSON<textarea required rows={7} value={subjectJsonDraft} onChange={e=>SetSubjectJsonDraft(e.target.value)} placeholder={'{\n  "Essay Questions": ["Iron", "Vitamin A"],\n  "Short Notes": ["ELISA"]\n}'}/></label><div className="study-json-actions"><button type="button" className="outline" onClick={()=>{SetSubjectJsonTarget("");SetSubjectJsonDraft("");}}>Cancel</button><button className="primary">Import JSON</button></div></form>}{headings.map(heading=><div className="study-topic-group" key={heading}><h4>{heading}</h4><div className="study-topic-list">{all.filter(x=>splitStudyTopic(x.topic).heading===heading).map(x=>{const parsed=splitStudyTopic(x.topic),done=!!x.completed;return x.id?<HoldActions key={x.id||x.topic} onEdit={()=>openEdit("studyTopic",x)} onDelete={()=>SetDeleteTarget({type:"studyTopic",id:x.id,title:parsed.name})}><label className={"study-topic-check "+(done?"completed":"")}><input type="checkbox" checked={done} onChange={e=>toggleStudyTopic(group,x.topic,e.target.checked)}/><span className="study-checkmark"><Check size={13}/></span><span>{parsed.name}</span></label></HoldActions>:<label key={x.topic} className={"study-topic-check "+(done?"completed":"")}><input type="checkbox" checked={done} onChange={e=>toggleStudyTopic(group,x.topic,e.target.checked)}/><span className="study-checkmark"><Check size={13}/></span><span>{parsed.name}</span></label>})}</div></div>)}</article>})}</section></>}
{section==="Sleep"&&<><Intro title="Rest is productive." text="Choose your bedtime and wake-up time. LIFE OS will assess your sleep duration automatically."/><div className="panel"><form className="entryform" onSubmit={saveSleep}><label>Bedtime<input type="time" value={bedtime} onChange={e=>Bed(e.target.value)}/></label><label>Wake-up time<input type="time" value={wake} onChange={e=>Wake(e.target.value)}/></label><button className="primary">Save sleep log</button></form><div className="sleep-total"><span>TOTAL SLEEP · {sleepLogs.length} SESSION{sleepLogs.length===1?"":"S"}</span><strong>{hours.toFixed(1)} hours</strong><small>Combined duration for {new Date(selectedDate+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short"})}</small></div><div className="sleep-sessions">{sleepLogs.length?sleepLogs.map(x=><HoldActions key={x.id} onEdit={()=>openEdit("sleep",x)} onDelete={()=>SetDeleteTarget({type:"sleep",id:x.id,title:"Sleep session"})}><div className="sleepcard"><Moon/><div className="sleep-session-copy"><strong>{((new Date(x.wake_time).getTime()-new Date(x.bedtime).getTime())/3600000).toFixed(1)} hours</strong><span>{new Date(x.bedtime).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})} – {new Date(x.wake_time).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})} · {x.quality}</span></div></div></HoldActions>):<p className="empty">No sleep sessions logged for this date yet.</p>}</div></div></>}
 {section==="Spend"&&<MoneySection transactions={transactions} type={moneyType} setType={SetMoneyType} amount={moneyAmount} setAmount={SetMoneyAmount} category={moneyCategory} setCategory={SetMoneyCategory} description={moneyDescription} setDescription={SetMoneyDescription} merchant={moneyMerchant} setMerchant={SetMoneyMerchant} save={saveMoney} remove={SetDeleteTarget} edit={openEdit} selectedDate={selectedDate}/>}
 {section==="Goals"&&<><Intro title="Give your days direction." text="Plan your goals across the month and see what is coming up."/><div className="panel"><form className="entryform goal-entry" onSubmit={saveGoal}><label>Goal title<input value={goal} onChange={e=>Go(e.target.value)} placeholder="Add a goal…" required/></label><label>Target date<input type="date" value={goalDate} onChange={e=>SetGoalDate(e.target.value)}/></label><button className="primary"><Plus size={16}/> Add goal</button></form></div><GoalsCalendar goals={goals}/><div className="panel"><h3>Active goals</h3><GoalsList goals={goals} remove={SetDeleteTarget} edit={openEdit}/></div></>}
 <footer>Designed for progress, not perfection. <span>LIFE OS · {new Date().getFullYear()}</span></footer></main></div>
}
function SubjectAddButton({onQuick,onLong}:any){
 const timer=useRef<any>(null),longPressed=useRef(false);
 const start=()=>{longPressed.current=false;if(timer.current)window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{longPressed.current=true;onLong()},550)};
 const stop=()=>{if(timer.current){window.clearTimeout(timer.current);timer.current=null}};
 useEffect(()=>()=>stop(),[]);
 return <button type="button" className="study-subject-add" aria-label="Add topics; hold to import JSON" title="Tap to add a topic · Hold to import JSON" onTouchStart={start} onTouchEnd={stop} onTouchMove={stop} onTouchCancel={stop} onMouseDown={start} onMouseUp={stop} onMouseLeave={stop} onContextMenu={e=>{e.preventDefault();longPressed.current=true;onLong()}} onClick={e=>{if(longPressed.current){e.preventDefault();longPressed.current=false;return}onQuick()}}><Plus size={17}/></button>
}
function HoldDeleteAction({children,onDelete}:any){
 const [shown,Show]=useState(false),timer=useRef<any>(null),suppressClick=useRef(false);
 const start=()=>{if(timer.current)window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{suppressClick.current=true;Show(true)},550)};
 const stop=()=>{if(timer.current){window.clearTimeout(timer.current);timer.current=null}};
 useEffect(()=>()=>stop(),[]);
 return <div className="hold-actions" onContextMenu={e=>{e.preventDefault();Show(true)}} onTouchStart={start} onTouchEnd={stop} onTouchMove={stop} onTouchCancel={stop} onClickCapture={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false}}}>{children}{shown&&<div className="hold-action-bar"><button type="button" className="hold-delete" onClick={()=>{Show(false);onDelete()}}>Delete subject</button></div>}</div>
}
function HoldActions({children,onEdit,onDelete}:any){
 const [shown,Show]=useState(false),timer=useRef<any>(null),suppressClick=useRef(false);
 const start=()=>{if(timer.current)window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{suppressClick.current=true;Show(true)},550)};
 const stop=()=>{if(timer.current){window.clearTimeout(timer.current);timer.current=null}};
 useEffect(()=>()=>stop(),[]);
 return <div className="hold-actions" onContextMenu={e=>{e.preventDefault();Show(true)}} onTouchStart={start} onTouchEnd={stop} onTouchMove={stop} onTouchCancel={stop} onClickCapture={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false}}}>{children}{shown&&<div className="hold-action-bar"><button type="button" className="hold-edit" onClick={()=>{Show(false);onEdit()}}>Edit</button><button type="button" className="hold-delete" onClick={()=>{Show(false);onDelete()}}>Delete</button></div>}</div>
}
function Panel({title,subtitle,action,children}:any){return <section className="panel"><div className="paneltitle"><div><h3>{title}</h3><p>{subtitle}</p></div><button className="textbtn" onClick={action}>View all ↗</button></div>{children}</section>}
function Intro({title,text}:any){return <div className="sectionintro"><h1>{title}</h1><p>{text}</p></div>}
function TaskList({items,toggle,remove,edit}:any){return <><p className="hold-hint">Press and hold a task to show edit and delete</p><div className="list">{items.length?items.map((x:any)=><HoldActions key={x.id} onEdit={()=>edit("task",x)} onDelete={()=>remove({type:"task",...x})}><div className={"listrow taskrow "+(x.completed?"isdone":"")}><button className="tasktoggle" onClick={()=>toggle(x)} aria-label={x.completed?"Mark task incomplete":"Mark task complete"}><span className="tick">{x.completed&&<Check size={13}/>}</span><span className="listcopy"><b>{x.title}</b><small>{x.category||"Personal"}</small></span></button><span className={"priority "+x.priority}>{x.priority}</span></div></HoldActions>):<p className="empty">Nothing here yet. Add your first task.</p>}</div></>}
function HabitList({items,checks,toggle,remove,edit}:any){return <><p className="hold-hint">Press and hold a habit to show edit and delete</p><div className="list">{items.map((x:any)=>{const ok=checks.some((c:any)=>c.habit_id===x.id&&c.completed);return <HoldActions key={x.id} onEdit={()=>edit("habit",x)} onDelete={()=>remove({type:"habit",...x})}><div className={"listrow taskrow "+(ok?"isdone":"")}><button className="tasktoggle" onClick={()=>toggle(x)}><span className="tick">{ok&&<Check size={13}/>}</span><span className="listcopy"><b>{x.title}</b><small>{x.category} · {x.target_days} days/week</small></span><span className="habitstate">{ok?"Done":"Check in"}</span></button></div></HoldActions>})}</div></>}
function CalendarView({selectedDate,onSelect,habitCount,refreshKey}:any){
 const [month,SetMonth]=useState(()=>new Date(selectedDate+"T12:00:00"));
 const [entries,SetEntries]=useState<any[]>([]),[checkins,SetCheckins]=useState<any[]>([]);
 const year=month.getFullYear(),m=month.getMonth(),first=new Date(year,m,1),last=new Date(year,m+1,0);
 const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 useEffect(()=>{const start=key(first),end=key(last);(async()=>{const [t,h]=await Promise.all([db.from("tasks").select("id,due_date,completed").gte("due_date",start).lte("due_date",end),db.from("habit_checkins").select("id,checkin_date,completed").gte("checkin_date",start).lte("checkin_date",end)]);if(t.error||h.error)return;SetEntries(t.data||[]);SetCheckins(h.data||[])})()},[year,m,refreshKey]);
 useEffect(()=>{SetMonth(new Date(selectedDate+"T12:00:00"))},[selectedDate]);
 const offset=first.getDay()===0?6:first.getDay()-1,days:(Date|null)[]=Array.from({length:offset},()=>null as Date|null);for(let day=1;day<=last.getDate();day++)days.push(new Date(year,m,day));
 const selectedTasks=entries.filter(x=>x.due_date===selectedDate),selectedChecks=checkins.filter(x=>x.checkin_date===selectedDate),selectedDone=selectedTasks.filter(x=>x.completed).length+selectedChecks.filter(x=>x.completed).length,selectedTotal=selectedTasks.length+habitCount,selectedPct=selectedTotal?Math.round(selectedDone/selectedTotal*100):0;
 function progress(date:Date){const k=key(date),ts=entries.filter(x=>x.due_date===k),hs=checkins.filter(x=>x.checkin_date===k),total=ts.length+habitCount,done=ts.filter(x=>x.completed).length+hs.filter(x=>x.completed).length;return {total,pct:total?Math.round(done/total*100):0}}
 return <section className="calendar-panel panel"><div className="calendar-head"><div><p className="kicker">YOUR CONSISTENCY</p><h3><CalendarDays size={18}/> Activity calendar</h3><p className="calendar-sub">See how your daily actions add up over time</p></div><div className="month-controls"><button className="iconbtn" onClick={()=>SetMonth(new Date(year,m-1,1))} aria-label="Previous month"><ChevronLeft size={16}/></button><b>{month.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</b><button className="iconbtn" onClick={()=>SetMonth(new Date(year,m+1,1))} aria-label="Next month"><ChevronRight size={16}/></button></div></div><div className="calendar-week">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{days.map((d:Date|null,i:number)=>{if(!d)return <span key={"blank"+i}/>;const k=key(d),p=progress(d),active=k===selectedDate;return <button key={k} className={"calendar-day "+(active?"active":"")} onClick={()=>onSelect(k)}><span>{d.getDate()}</span>{p.total>0&&<><i className="day-track"><i style={{width:p.pct+"%"}}/></i><small>{p.pct}%</small></>}</button>})}</div><div className="calendar-legend"><span><i className="legend-dot done"/> Completed activity</span><span><i className="legend-dot pending"/> No activity yet</span><button onClick={()=>onSelect(today())}>Today</button></div><div className="calendar-summary"><div><small>SELECTED DATE</small><b>{new Date(selectedDate+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</b></div><div><strong>{selectedPct}%</strong><small>{selectedDone} / {selectedTotal} completed</small></div><div className="summary-progress"><i style={{width:selectedPct+"%"}}/></div></div></section>
}



function MoneySection({transactions,type,setType,amount,setAmount,category,setCategory,description,setDescription,merchant,setMerchant,save,remove,edit,selectedDate}:any){
 const [tab,SetTab]=useState("categories");
 const [activeMonth,SetActiveMonth]=useState(today().slice(0,7));
 const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
 const selectedMonth=new Date(activeMonth+"-01T12:00:00");
 const monthName=selectedMonth.toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const currentMonth=new Date(today()+"T12:00:00");
 const currentMonthKey=today().slice(0,7);
 const expenses=transactions.filter((x:any)=>x.transaction_type==="expense");
 const monthKeys=Array.from(new Set([...expenses.map((x:any)=>x.transaction_date.slice(0,7)),currentMonthKey])).sort();
 const monthExpenses=expenses.filter((x:any)=>x.transaction_date.startsWith(activeMonth));
 const total=monthExpenses.reduce((n:number,x:any)=>n+Number(x.amount),0);
 const average=monthKeys.length?monthKeys.reduce((n,k)=>n+expenses.filter((x:any)=>x.transaction_date.startsWith(k)).reduce((sum:number,x:any)=>sum+Number(x.amount),0),0)/monthKeys.length:0;
 const monthly=monthKeys.map(k=>({
  key:k,
  label:new Date(k+"-01T12:00:00").toLocaleDateString("en-IN",{month:"short"}),
  value:expenses.filter((x:any)=>x.transaction_date.startsWith(k)).reduce((n:number,x:any)=>n+Number(x.amount),0)
 }));
 const max=Math.max(average,...monthly.map(x=>x.value),1);
 const points=monthly.map((x,i)=>({x:monthly.length===1?180:18+i*(324/(monthly.length-1)),y:150-(x.value/max)*118,...x}));
 const path=points.reduce((d,p,i)=>{
  if(i===0)return "M"+p.x+","+p.y;
  const prev=points[i-1],mid=(prev.x+p.x)/2;
  return d+" C"+mid+","+prev.y+" "+mid+","+p.y+" "+p.x+","+p.y;
 },"");
 const categories=Object.values(monthExpenses.reduce((acc:any,x:any)=>{
  const k=x.category||"Other";
  acc[k]??={name:k,value:0};
  acc[k].value+=Number(x.amount);
  return acc;
 },{})).sort((a:any,b:any)=>b.value-a.value);
 const merchants=Object.values(monthExpenses.reduce((acc:any,x:any)=>{
  const k=x.merchant?.trim()||x.description?.trim()||"Unspecified merchant";
  acc[k]??={name:k,value:0,count:0};
  acc[k].value+=Number(x.amount);
  acc[k].count++;
  return acc;
 },{})).sort((a:any,b:any)=>b.value-a.value);
 const palette=["#477653","#7c9b68","#a6b98a","#315d3d","#b6a77a","#6f8f82"];
 const top=tab==="categories"?categories:merchants;
 const maxRow=Math.max(1,...top.map((x:any)=>x.value));
 const visibleTransactions=transactions.filter((x:any)=>x.transaction_date.startsWith(activeMonth));
 return (
  <>
   <Intro title="Your money, at a glance." text="Track spending trends, see where your money goes, and find your biggest expenses."/>
   <section className="money-analytics panel">
    <div className="money-hero-total">
     <label>MONTHLY SPENDING</label>
     <strong>{money(total)}</strong>
     <small>{monthName} · {monthExpenses.length} expenses</small>
    </div>
    <div className="money-chart-wrap">
     <svg className="money-chart" viewBox="0 0 360 190" role="img" aria-label="Monthly expense trend">
      <defs>
       <linearGradient id="moneyLine" x1="0" x2="1">
        <stop offset="0%" stopColor="#9bbd91"/>
        <stop offset="100%" stopColor="#477653"/>
       </linearGradient>
      </defs>
      <line x1="0" y1={150-(average/max)*118} x2="360" y2={150-(average/max)*118} stroke="#d9dce2" strokeDasharray="4 5"/>
      {points.filter(p=>p.key===activeMonth).map(p=>(
       <rect key={"active-"+p.key} x={p.x-16} y="8" width="32" height="166" rx="16" fill="#edf4eb"/>
      ))}
      <rect x="4" y={Math.max(8,132-(average/max)*118)} width="76" height="20" rx="10" fill="#477653"/>
      <text x="11" y={Math.max(22,146-(average/max)*118)} className="money-avg-label">AVG {money(average)}</text>
      <path d={path} fill="none" stroke="url(#moneyLine)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      {points.map(p=>(
       <circle key={p.key} cx={p.x} cy={p.y} r={p.key===activeMonth?7:3.5} fill="#477653" stroke="white" strokeWidth="2"/>
      ))}
     </svg>
     <div className="money-month-axis" style={{gridTemplateColumns:"repeat("+monthly.length+",minmax(0,1fr))"}}>
      {monthly.map(x=>(
       <button key={x.key} className={x.key===activeMonth?"active":""} onClick={()=>SetActiveMonth(x.key)}>{x.label}</button>
      ))}
     </div>
    </div>
    <div className="money-tabs">
     <button className={tab==="categories"?"active":""} onClick={()=>SetTab("categories")}>Categories</button>
     <button className={tab==="top"?"active":""} onClick={()=>SetTab("top")}>Top spends</button>
    </div>
    <div className="money-analytics-list">
     {top.length?top.map((x:any,i:number)=>(
      <div className="money-analytics-row" key={x.name}>
       <span className="money-category-icon" style={{color:palette[i%palette.length],background:palette[i%palette.length]+"18"}}>{x.name.slice(0,1).toUpperCase()}</span>
       <span className="money-analytics-copy">
        <b>{x.name}</b>
        <i><span style={{width:(x.value/maxRow*100)+"%",background:palette[i%palette.length]}}/></i>
        {tab==="top"&&<small>{x.count} {x.count===1?"transaction":"transactions"}</small>}
       </span>
       <strong>{money(x.value)}<small>{total?Math.round(x.value/total*100):0}%</small></strong>
      </div>
     )):<p className="empty">No expenses recorded for {monthName}.</p>}
    </div>
   </section>
   <section className="panel money-entry-panel">
    <div className="paneltitle"><div><h3>Add transaction</h3><p>Record money coming in or going out</p></div></div>
    <form className="entryform money-entry" onSubmit={save}>
     <label>Type<select value={type} onChange={e=>setType(e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
     <label>Amount (₹)<input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" required/></label>
     <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{(type==="income"?["Salary","Freelance","Business","Allowance","Investment","Gift","Other"]:["Shopping","Medical","Food & dining","Transport","Education","Bills","Entertainment","Personal care","Other"]).map((x:string)=><option key={x}>{x}</option>)}</select></label>
     <label>Merchant / store<input value={merchant} onChange={e=>setMerchant(e.target.value)} placeholder="e.g. JVR Dental Materials"/></label>
     <label>Description<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Optional note"/></label>
     <button className="primary"><Plus size={16}/> Save transaction</button>
    </form>
   </section>
   <section className="panel money-history">
    <div className="paneltitle">
     <div><h3>Transactions</h3><p>{monthName} · {visibleTransactions.length} entries</p></div>
    </div>
    {visibleTransactions.length?(
     visibleTransactions.map((x:any)=>(
      <HoldActions key={x.id} onEdit={()=>edit("money",x)} onDelete={()=>remove({type:"money",id:x.id,title:(x.merchant||x.category)+" transaction"})}><div className="money-row">
       <span className={"money-kind "+x.transaction_type}>{x.transaction_type==="income"?"+":"−"}</span>
       <span className="money-details">
        <b>{x.merchant||x.category}</b>
        <small>{x.category} · {x.description||x.transaction_type} · {new Date(x.transaction_date+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</small>
       </span>
       <strong className={x.transaction_type==="income"?"income-value":"expense-value"}>{x.transaction_type==="income"?"+":"−"}{money(Number(x.amount))}</strong>
      </div></HoldActions>
     ))
    ):<p className="empty">No transactions this month.</p>}
   </section>
  </>
 );
}
function GoalsList({goals,remove,edit}:any){
 const [now,SetNow]=useState(Date.now());
 useEffect(()=>{const timer=setInterval(()=>SetNow(Date.now()),60000);return ()=>clearInterval(timer)},[]);
 const remaining=(date:string)=>{const end=new Date(date+"T23:59:59+05:30").getTime(),diff=end-now;if(diff<0){const late=-diff;return "Overdue · "+Math.floor(late/86400000)+"d "+Math.floor(late%86400000/3600000)+"h"}const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),min=Math.floor(diff%3600000/60000);return d+"d "+h+"h "+min+"m left"};
 if(!goals.length)return <p className="empty">No active goals yet. Add one above.</p>;
 return <div className="goals-list">{goals.map((g:any)=><HoldActions key={g.id} onEdit={()=>edit("goal",g)} onDelete={()=>remove({type:"goal",id:g.id,title:g.title})}><div className="goal-list-item"><div className="goal-list-copy"><Target size={17}/><span><b>{g.title}</b><small>{g.target_date?"Due "+new Date(g.target_date+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"No target date"} · {g.progress??0}% complete</small>{g.target_date&&<strong className={g.target_date<today()?"overdue":""}>{remaining(g.target_date)}</strong>}</span></div></div></HoldActions>)}</div>
}

function GoalsCalendar({goals}:any){
 const [month,SetMonth]=useState(()=>new Date(today()+"T12:00:00"));
 const [selected,SetSelected]=useState(today());
 const [now,SetNow]=useState(Date.now());
 useEffect(()=>{const timer=setInterval(()=>SetNow(Date.now()),60000);return ()=>clearInterval(timer)},[]);
 const year=month.getFullYear(),m=month.getMonth(),first=new Date(year,m,1),last=new Date(year,m+1,0);
 const key=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 const offset=first.getDay()===0?6:first.getDay()-1;
 const days:(Date|null)[]=Array.from({length:offset},()=>null as Date|null);
 for(let day=1;day<=last.getDate();day++)days.push(new Date(year,m,day));
 while(days.length%7!==0)days.push(null);
 const weeks=Array.from({length:days.length/7},(_,i)=>days.slice(i*7,(i+1)*7));
 const dayGoals=goals.filter((g:any)=>g.target_date===selected);
 const countdown=(date:string)=>{const end=new Date(date+"T23:59:59+05:30").getTime(),diff=end-now;if(diff<0){const late=-diff;return "Overdue · "+Math.floor(late/86400000)+"d "+Math.floor(late%86400000/3600000)+"h"}const d=Math.floor(diff/86400000),h=Math.floor(diff%86400000/3600000),min=Math.floor(diff%3600000/60000);return d+"d "+h+"h "+min+"m left"};
 const weekNumber=(d:Date)=>{const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));const yearStart=new Date(Date.UTC(x.getUTCFullYear(),0,1));return Math.ceil((((x.getTime()-yearStart.getTime())/86400000)+1)/7)};
 return <section className="calendar-panel panel goals-calendar"><div className="calendar-head"><div><p className="kicker">GOAL PLANNER</p><h3><CalendarDays size={18}/> Goals calendar</h3><p className="calendar-sub">Monthly deadlines and live countdowns</p></div><div className="month-controls"><button className="iconbtn" onClick={()=>SetMonth(new Date(year,m-1,1))} aria-label="Previous month"><ChevronLeft size={16}/></button><b>{month.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</b><button className="iconbtn" onClick={()=>SetMonth(new Date(year,m+1,1))} aria-label="Next month"><ChevronRight size={16}/></button></div></div><div className="calendar-week goal-calendar-week"><span>WK</span>{["M","T","W","T","F","S","S"].map((d,i)=><span key={i}>{d}</span>)}</div><div className="goal-calendar-grid">{weeks.map((week:any[],wi:number)=>{const firstDay=week.find((d:Date|null)=>d);return <div className="goal-calendar-row" key={wi}><span className="goal-week-number">{firstDay?weekNumber(firstDay):""}</span>{week.map((d:Date|null,i:number)=>{if(!d)return <span className="goal-calendar-empty" key={"blank"+i}/>;const k=key(d),items=goals.filter((g:any)=>g.target_date===k),isToday=k===today();return <button key={k} className={"goal-calendar-day "+(selected===k?"active ":"")+(isToday?"is-today":"")+(d.getMonth()!==m?" outside":"")} onClick={()=>SetSelected(k)}><span className="goal-date-number">{d.getDate()}</span><span className="goal-event-bars">{items.slice(0,3).map((g:any,j:number)=><i key={g.id} className={"goal-event-bar bar-"+(j%3)}/>)}</span>{items.length>0&&<small>{items.length} {items.length===1?"goal":"goals"}</small>}</button>})}</div>})}</div><div className="calendar-legend"><span><i className="legend-dot done"/> Goal deadline</span><button onClick={()=>{SetSelected(today());SetMonth(new Date(today()+"T12:00:00"))}}>Today</button></div><div className="goal-day-list"><div><small>SELECTED DATE</small><b>{new Date(selected+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</b></div>{dayGoals.length?dayGoals.map((g:any)=><div className="goal-deadline-item" key={g.id}><div className="goal-deadline-main"><Target size={17}/><span><b>{g.title}</b><small>{g.progress??0}% complete</small></span></div><strong className={selected<today()?"overdue":""}>{countdown(selected)}</strong></div>):<p className="empty">No goals scheduled for this day.</p>}</div></section>
}
function StudyRecord({item,remove,edit}:any){return <HoldActions onEdit={()=>edit("study",item)} onDelete={()=>remove({type:"study",id:item.id,title:item.subject})}><div className="record study-record"><BookOpen/><span><b>{item.subject}</b><small>{item.topic||"Study session"}</small></span><strong>{item.duration_minutes} min</strong></div></HoldActions>}
