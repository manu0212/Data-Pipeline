import axios from "axios";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
export const api = axios.create({ baseURL: API_BASE, timeout: 120000 });

export type Health = { status: string; database_connected: boolean; timestamp?: string; detail?: string };
export type Metrics = { data_sources: number; processed_datasets: number; total_rows_processed: number; pipeline_health_pct: number; total_loads: number };
export type AuditRecord = { FILE_NAME?: string; TARGET_TABLE?: string; LOAD_TIME?: string; ROWS_LOADED?: number; STATUS?: string; ERROR_MESSAGE?: string };

export async function health() { return (await api.get<Health>("/api/health")).data; }
export async function metrics() { return (await api.get<Metrics>("/api/metrics")).data; }
export async function audit(limit = 20) { return (await api.get<{ records: AuditRecord[] }>(`/api/audit?limit=${limit}`)).data; }
export async function tables(schema = "CURATED") { return (await api.get<{ tables: any[] }>(`/api/tables?schema=${schema}`)).data; }
export async function ingest(file: File, useAgent = true) {
  const body = new FormData(); body.append("file", file);
  return (await api.post<{ message: string }>(`/api/ingest?use_agent=${useAgent}`, body, { headers: { "Content-Type": "multipart/form-data" } })).data;
}
export async function curate(rawTable: string, useAgent = true) {
  return (await api.post<any>("/api/curate", { raw_table: rawTable, use_agent: useAgent })).data;
}
export async function ask(question: string, selectedTables?: string[]) {
  return (await api.post<any>("/api/query", { question, tables: selectedTables?.length ? selectedTables : null })).data;
}
export async function monitorQuick() { return (await api.get<any>("/api/monitor/quick")).data; }
export async function monitorFull() { return (await api.get<any>("/api/monitor/full")).data; }
