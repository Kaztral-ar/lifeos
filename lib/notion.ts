import { getNotionSession } from "@/lib/session";

const BASE = "https://api.notion.com/v1";

async function headers() {
  const session = await getNotionSession();
  const token = session?.accessToken || process.env.NOTION_TOKEN;
  if (!token) throw new Error("Connect your Notion workspace to LIFE OS to continue.");
  return {
    Authorization: `Bearer ${token}`,
    "Notion-Version": process.env.NOTION_VERSION || "2022-06-28",
    "Content-Type": "application/json"
  };
}

export async function notion(path: string, init: RequestInit = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...(await headers()), ...(init.headers || {}) },
    cache: "no-store"
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || `Notion API error (${response.status})`);
  }
  return data;
}

export async function queryDb(databaseId: string, filter?: object) {
  return notion(`/databases/${databaseId}/query`, {
    method: "POST",
    body: JSON.stringify({ page_size: 100, ...(filter ? { filter } : {}) })
  });
}

export async function createPage(databaseId: string, properties: object) {
  return notion("/pages", {
    method: "POST",
    body: JSON.stringify({ parent: { database_id: databaseId }, properties })
  });
}

export async function updatePage(pageId: string, properties: object) {
  return notion(`/pages/${pageId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties })
  });
}

export function titleOf(page: any, property = "Name") {
  return page?.properties?.[property]?.title?.map((x: any) => x.plain_text).join("") || "Untitled";
}
export function textOf(page: any, property: string) {
  return page?.properties?.[property]?.rich_text?.map((x: any) => x.plain_text).join("") || "";
}
export function dateOf(page: any, property: string) {
  return page?.properties?.[property]?.date?.start || null;
}
export function checkedOf(page: any, property: string) {
  return Boolean(page?.properties?.[property]?.checkbox);
}
export function selectOf(page: any, property: string) {
  return page?.properties?.[property]?.select?.name || "";
}
export function numberOf(page: any, property: string) {
  return page?.properties?.[property]?.number ?? 0;
}
export function relationIds(page: any, property: string) {
  return (page?.properties?.[property]?.relation || []).map((x: any) => x.id);
}
export function todayLocal() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.APP_TIME_ZONE || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}
