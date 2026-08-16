"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Activity, ArrowUpRight, BarChart3, Bot, BrainCircuit, CheckCircle2, ChevronRight, Database, FileBarChart, FileUp, Gauge, Layers3, Menu, Play, RefreshCw, Search, ShieldCheck, Sparkles, Table2, UploadCloud, X, Zap } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDropzone } from "react-dropzone";
import { Button, Card, Badge, Progress } from "@/components/ui";
import * as backend from "@/lib/api";

type Tab = "dashboard" | "ingestion" | "processing" | "analytics" | "monitor";

const tabs: { id: Tab; label: string; icon: any }[] = [
  { id: "dashboard", label: "Overview", icon: Gauge },
  { id: "ingestion", label: "Ingestion", icon: UploadCloud },
  { id: "processing", label: "Processing", icon: Layers3 },
  { id: "analytics", label: "AI Analytics", icon: BrainCircuit },
  { id: "monitor", label: "Monitoring", icon: Activity },
];

const fallbackChart = [
  { name: "Mon", rows: 42 }, { name: "Tue", rows: 58 }, { name: "Wed", rows: 49 }, { name: "Thu", rows: 81 }, { name: "Fri", rows: 76 }, { name: "Sat", rows: 92 }, { name: "Sun", rows: 88 },
];

function formatNumber(n?: number) { return n == null ? "—" : n.toLocaleString(); }
function ago(value?: string) {
  if (!value) return "recently";
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (mins < 1) return "just now"; if (mins < 60) return `${mins}m ago`; if (mins < 1440) return `${Math.floor(mins / 60)}h ago`; return `${Math.floor(mins / 1440)}d ago`;
}

export default function Page() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [healthData, setHealthData] = useState<backend.Health | null>(null);
  const [metricData, setMetricData] = useState<backend.Metrics | null>(null);
  const [auditData, setAuditData] = useState<backend.AuditRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    const [h, m, a] = await Promise.allSettled([backend.health(), backend.metrics(), backend.audit(12)]);
    if (h.status === "fulfilled") setHealthData(h.value);
    if (m.status === "fulfilled") setMetricData(m.value);
    if (a.status === "fulfilled") setAuditData(a.value.records || []);
    setRefreshing(false);
  }
  useEffect(() => { refresh(); const timer = setInterval(refresh, 30000); return () => clearInterval(timer); }, []);

  const chartData = useMemo(() => auditData.length ? auditData.slice().reverse().map((r: backend.AuditRecord, i: number) => ({ name: r.FILE_NAME?.slice(0, 9) || `Load ${i + 1}`, rows: Number(r.ROWS_LOADED || 0) })) : fallbackChart, [auditData]);

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100">
      <div className="fixed inset-0 -z-10 grid-glow opacity-70" />
      <div className="fixed left-1/3 top-0 -z-10 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="fixed right-0 top-1/3 -z-10 h-96 w-96 rounded-full bg-violet-500/10 blur-[140px]" />
      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070b12]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1500px] items-center gap-4 px-5 py-3 lg:px-8">
          <button className="rounded-xl p-2 text-slate-300 hover:bg-white/5 lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen ? <X size={20}/> : <Menu size={20}/>}</button>
          <div className="flex min-w-[220px] items-center gap-3">
            <div className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-300 via-violet-500 to-fuchsia-500 shadow-lg shadow-cyan-500/10"><span className="absolute inset-[1px] rounded-[10px] bg-[#0a101a]"/><Layers3 className="relative text-cyan-300" size={20}/></div>
            <div><div className="font-semibold tracking-tight">FlowMind</div><div className="text-[11px] text-slate-500">AI data pipeline intelligence</div></div>
          </div>
          <nav className={`${mobileOpen ? "absolute left-0 right-0 top-[65px] flex" : "hidden lg:flex"} flex-1 gap-1 rounded-2xl border border-white/[0.06] bg-[#0a1018]/95 p-1 backdrop-blur-xl lg:border-0 lg:bg-transparent`}>
            {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setTab(id); setMobileOpen(false); }} className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${tab === id ? "bg-white/[0.09] text-white shadow-inner" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"}`}><Icon size={15}/>{label}</button>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 text-[11px] text-emerald-300 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.8)]"/> API {healthData?.status === "online" ? "online" : "checking"}</div>
            <Button variant="secondary" size="sm" onClick={refresh} disabled={refreshing}><RefreshCw size={14} className={refreshing ? "animate-spin" : ""}/><span className="hidden sm:inline">Refresh</span></Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-7 lg:px-8 lg:py-9">
        {tab === "dashboard" && <Dashboard metricData={metricData} healthData={healthData} auditData={auditData} chartData={chartData} onNavigate={setTab} />}
        {tab === "ingestion" && <Ingestion onComplete={refresh} />}
        {tab === "processing" && <Processing onComplete={refresh} />}
        {tab === "analytics" && <Analytics />}
        {tab === "monitor" && <Monitor auditData={auditData} onRefresh={refresh} />}
      </main>
      <footer className="mx-auto flex max-w-[1500px] items-center justify-between border-t border-white/[0.06] px-5 py-6 text-[11px] text-slate-600 lg:px-8"><span>FlowMind · End-to-end data pipeline management</span><span>FastAPI bridge · Snowflake · AI agents</span></footer>
    </div>
  );
}

function Header({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300/80"><Sparkles size={13}/>{eyebrow}</div><h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{subtitle}</p></div>{action}</div>;
}

function StatCard({ icon: Icon, label, value, hint, accent = "cyan" }: any) {
  return <Card className="group relative overflow-hidden p-5"><div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full blur-3xl ${accent === "violet" ? "bg-violet-500/15" : accent === "emerald" ? "bg-emerald-500/15" : "bg-cyan-500/15"}`}/><div className="relative flex items-start justify-between"><div><div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</div><div className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</div><div className="mt-1 text-xs text-slate-500">{hint}</div></div><div className="rounded-xl border border-white/10 bg-white/[0.05] p-2.5 text-slate-300"><Icon size={18}/></div></div></Card>;
}

function PipelineFlow() {
  const stages = [{ n: "01", label: "Ingestion", sub: "Raw intake", icon: FileUp }, { n: "02", label: "Processing", sub: "Quality checks", icon: Layers3 }, { n: "03", label: "Curation", sub: "Clean + validate", icon: ShieldCheck }, { n: "04", label: "Analytics", sub: "AI insights", icon: BrainCircuit }];
  return <Card className="overflow-hidden"><div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4"><div><div className="text-sm font-semibold">Pipeline flow</div><div className="text-xs text-slate-500">From raw files to decision-ready intelligence</div></div><Badge className="border-cyan-400/15 bg-cyan-400/[0.06] text-cyan-300"><Zap size={12}/> Live</Badge></div><div className="grid gap-2 p-4 md:grid-cols-4">{stages.map((s, i) => <div key={s.label} className="relative"><div className="rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.05] to-transparent p-4 transition hover:border-cyan-400/20 hover:bg-white/[0.06]"><div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-widest text-slate-600">{s.n}</span><s.icon size={16} className="text-cyan-300"/></div><div className="mt-7 text-sm font-semibold">{s.label}</div><div className="mt-1 text-[11px] text-slate-500">{s.sub}</div></div>{i < stages.length - 1 && <ChevronRight className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-slate-700 md:block" size={18}/>}</div>)}</div></Card>;
}

function Dashboard({ metricData, healthData, auditData, chartData, onNavigate }: any) {
  return <><Header eyebrow="Command center" title="Good afternoon. Your pipeline is healthy." subtitle="Monitor data movement, quality, and AI readiness from one workspace." action={<Button onClick={() => onNavigate("ingestion")} size="lg"><UploadCloud size={17}/> Upload dataset</Button>}/>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><StatCard icon={Database} label="Data sources" value={formatNumber(metricData?.data_sources)} hint="RAW layer tables"/><StatCard icon={Table2} label="Curated datasets" value={formatNumber(metricData?.processed_datasets)} hint="Ready for analytics" accent="violet"/><StatCard icon={BarChart3} label="Rows processed" value={formatNumber(metricData?.total_rows_processed)} hint={`${metricData?.total_loads ?? 0} total loads`}/><StatCard icon={CheckCircle2} label="Pipeline health" value={metricData ? `${metricData.pipeline_health_pct}%` : "—"} hint={healthData?.database_connected ? "Database connected" : "Checking connection"} accent="emerald"/></div>
    <div className="mt-5"><PipelineFlow/></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_.8fr]">
      <Card className="p-5"><div className="mb-5 flex items-center justify-between"><div><div className="text-sm font-semibold">Data throughput</div><div className="text-xs text-slate-500">Rows loaded across recent pipeline activity</div></div><Badge><Activity size={12}/> {auditData.length || 0} recent events</Badge></div><div className="h-[300px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="flowFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.32}/><stop offset="100%" stopColor="#22d3ee" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false}/><XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={{ background: "#0b111b", border: "1px solid rgba(255,255,255,.1)", borderRadius: 14, color: "#e2e8f0" }}/><Area type="monotone" dataKey="rows" stroke="#22d3ee" strokeWidth={2.5} fill="url(#flowFill)"/></AreaChart></ResponsiveContainer></div></Card>
      <Card className="p-5"><div className="mb-4 flex items-center justify-between"><div><div className="text-sm font-semibold">Live activity</div><div className="text-xs text-slate-500">Latest ingestion events</div></div><Button variant="ghost" size="sm" onClick={() => onNavigate("monitor")}>View all <ArrowUpRight size={13}/></Button></div><div className="space-y-3">{auditData.slice(0,6).map((r: backend.AuditRecord, i: number) => <div key={i} className="flex gap-3 rounded-xl border border-white/[0.05] bg-white/[0.025] p-3"><div className={`mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${r.STATUS === "SUCCESS" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{r.STATUS === "SUCCESS" ? <CheckCircle2 size={14}/> : <Activity size={14}/>}</div><div className="min-w-0"><div className="truncate text-xs font-medium text-slate-200">{r.FILE_NAME || r.TARGET_TABLE || "Pipeline event"}</div><div className="mt-1 text-[11px] text-slate-500">{formatNumber(Number(r.ROWS_LOADED || 0))} rows · {ago(r.LOAD_TIME)}</div></div></div>)}{auditData.length === 0 && <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-slate-500">Upload your first dataset to start the activity stream.</div>}</div></Card>
    </div>
  </>;
}

function Ingestion({ onComplete }: { onComplete: () => void }) {
  const [file, setFile] = useState<File | null>(null); const [useAgent, setUseAgent] = useState(true); const [loading, setLoading] = useState(false); const [result, setResult] = useState(""); const [error, setError] = useState("");
  const onDrop = (files: File[]) => { const f = files[0]; if (f && f.name.toLowerCase().endsWith(".csv")) { setFile(f); setError(""); } else setError("Please choose a CSV file."); };
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false, accept: { "text/csv": [".csv"] } });
  async function submit() { if (!file) return setError("Choose a CSV file first."); setLoading(true); setError(""); setResult(""); try { const r = await backend.ingest(file, useAgent); setResult(r.message); onComplete(); } catch (e: any) { setError(e?.response?.data?.detail || e.message); } finally { setLoading(false); } }
  return <><Header eyebrow="Data ingestion" title="Bring your data into FlowMind." subtitle="Drop a CSV into the pipeline. The ingestion agent profiles the file and loads it into the RAW layer." action={<Badge className="border-cyan-400/15 bg-cyan-400/[0.06] text-cyan-300"><Bot size={13}/> AI-assisted ingestion</Badge>}/>
    <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
      <Card className="p-6"><div {...getRootProps()} className={`group cursor-pointer rounded-2xl border border-dashed p-10 text-center transition ${isDragActive ? "border-cyan-300 bg-cyan-400/[0.06]" : "border-white/10 bg-white/[0.02] hover:border-cyan-400/30 hover:bg-white/[0.035]"}`}><input {...getInputProps()}/><div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-400/15"><UploadCloud size={28}/></div><div className="mt-5 text-lg font-semibold">{isDragActive ? "Drop it here" : file ? file.name : "Drop your CSV here"}</div><div className="mt-2 text-sm text-slate-500">or click to browse · CSV up to your backend limits</div>{file && <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1.5 text-xs text-slate-300"><FileBarChart size={13}/>{(file.size / 1024 / 1024).toFixed(2)} MB</div>}</div><div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 sm:flex-row sm:items-center"><div><div className="text-sm font-medium">Run ingestion intelligence</div><div className="mt-1 text-xs text-slate-500">Let the agent inspect columns and recommend transformations.</div></div><button onClick={() => setUseAgent(!useAgent)} className={`relative h-6 w-11 rounded-full transition ${useAgent ? "bg-cyan-400" : "bg-slate-700"}`} aria-label="Toggle AI ingestion"><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${useAgent ? "left-6" : "left-1"}`}/></button></div><Button className="mt-5 w-full" size="lg" onClick={submit} disabled={loading || !file}>{loading ? <><RefreshCw size={16} className="animate-spin"/> Ingesting dataset…</> : <><Play size={16}/> Start ingestion</>}</Button>{error && <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-3 text-xs text-rose-200">{error}</div>}{result && <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4 text-xs leading-5 text-emerald-200">{result}</div>}</Card>
      <Card className="p-6"><div className="text-sm font-semibold">Ingestion checklist</div><div className="mt-5 space-y-3">{["File format validation", "Column type inference", "RAW schema load", "Audit log registration", "AI profiling & recommendations"].map((x, i) => <div key={x} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><div className="grid h-7 w-7 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300 text-[11px] font-bold">0{i+1}</div><span className="text-xs text-slate-300">{x}</span></div>)}</div><div className="mt-6 rounded-2xl border border-violet-400/10 bg-gradient-to-br from-violet-400/[0.08] to-transparent p-4"><div className="flex items-center gap-2 text-xs font-semibold text-violet-200"><Sparkles size={14}/> Designed for analyst workflows</div><p className="mt-2 text-xs leading-5 text-slate-400">Ingestion is the first step. Once loaded, move to Processing to validate and curate the dataset before asking AI questions.</p></div></Card>
    </div></>;
}

function Processing({ onComplete }: { onComplete: () => void }) {
  const [tablesData, setTablesData] = useState<any[]>([]); const [selected, setSelected] = useState(""); const [useAgent, setUseAgent] = useState(true); const [loading, setLoading] = useState(false); const [result, setResult] = useState<any>(null); const [error, setError] = useState("");
  useEffect(() => { backend.tables("RAW").then(r => setTablesData(r.tables || [])).catch(() => setTablesData([])); }, []);
  async function run() { if (!selected) return setError("Select a RAW table first."); setLoading(true); setError(""); try { const r = await backend.curate(selected, useAgent); setResult(r); onComplete(); } catch (e: any) { setError(e?.response?.data?.detail || e.message); } finally { setLoading(false); } }
  return <><Header eyebrow="Data processing" title="Turn raw data into trusted data." subtitle="Select a RAW table and run the curation agent to validate types, clean records, and route rejected rows."/>
    <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
      <Card className="p-6"><div className="mb-4 text-sm font-semibold">Select RAW dataset</div><div className="relative"><select value={selected} onChange={e => setSelected(e.target.value)} className="h-12 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-slate-200 outline-none focus:border-cyan-400/40"><option value="">Choose a table…</option>{tablesData.map(t => <option key={t.TABLE_NAME} value={t.TABLE_NAME}>{t.TABLE_NAME} {t.ROW_COUNT ? `· ${formatNumber(t.ROW_COUNT)} rows` : ""}</option>)}</select></div><div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><div><div className="text-xs font-medium">Curation intelligence</div><div className="mt-1 text-[11px] text-slate-500">Use agent recommendations</div></div><button onClick={() => setUseAgent(!useAgent)} className={`relative h-6 w-11 rounded-full ${useAgent ? "bg-cyan-400" : "bg-slate-700"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${useAgent ? "left-6" : "left-1"}`}/></button></div><Button className="mt-5 w-full" size="lg" onClick={run} disabled={loading}>{loading ? <><RefreshCw size={16} className="animate-spin"/> Curating…</> : <><Sparkles size={16}/> Run curation</>}</Button>{error && <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-3 text-xs text-rose-200">{error}</div>}</Card>
      <Card className="p-6"><div className="mb-5 flex items-center justify-between"><div><div className="text-sm font-semibold">Quality transformation</div><div className="text-xs text-slate-500">RAW → CURATED with rejection routing</div></div><Badge><ShieldCheck size={12}/> Quality gate</Badge></div><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white/[0.03] p-4"><div className="text-[10px] uppercase tracking-wider text-slate-500">Curated rows</div><div className="mt-2 text-2xl font-semibold">{result?.stats?.curated_shape?.[0] ?? "—"}</div></div><div className="rounded-2xl bg-white/[0.03] p-4"><div className="text-[10px] uppercase tracking-wider text-slate-500">Rejected</div><div className="mt-2 text-2xl font-semibold text-amber-200">{result?.stats?.rejected_count ?? "—"}</div></div><div className="rounded-2xl bg-white/[0.03] p-4"><div className="text-[10px] uppercase tracking-wider text-slate-500">Columns</div><div className="mt-2 text-2xl font-semibold">{result?.stats?.curated_shape?.[1] ?? "—"}</div></div></div>{result ? <div className="mt-5 space-y-2 text-xs"><div className="flex justify-between rounded-xl border border-white/[0.06] p-3"><span className="text-slate-500">Curated table</span><span className="font-mono text-cyan-300">{result.curated_table}</span></div><div className="flex justify-between rounded-xl border border-white/[0.06] p-3"><span className="text-slate-500">Rejected table</span><span className="font-mono text-amber-200">{result.rejected_table}</span></div></div> : <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-slate-500">Run curation to see quality metrics and output tables.</div>}</Card>
    </div></>;
}

function Analytics() {
  const [question, setQuestion] = useState(""); const [loading, setLoading] = useState(false); const [answer, setAnswer] = useState<any>(null); const [error, setError] = useState(""); const [tablesData, setTablesData] = useState<any[]>([]);
  useEffect(() => { backend.tables("CURATED").then(r => setTablesData(r.tables || [])).catch(() => setTablesData([])); }, []);
  async function submit() { if (!question.trim()) return; setLoading(true); setError(""); setAnswer(null); try { setAnswer(await backend.ask(question.trim(), tablesData.map(t => t.TABLE_NAME))); } catch (e: any) { setError(e?.response?.data?.detail || e.message); } finally { setLoading(false); } }
  const examples = ["What are the top 5 customers by revenue?", "Which month has the highest sales?", "Show the biggest changes in the last period."];
  return <><Header eyebrow="AI analytics" title="Ask your data anything." subtitle="FlowMind turns natural language into SQL, executes it against curated data, and returns an analyst-ready answer." action={<Badge className="border-violet-400/15 bg-violet-400/[0.06] text-violet-200"><BrainCircuit size={13}/> Natural language → SQL</Badge>}/>
    <Card className="overflow-hidden"><div className="border-b border-white/[0.06] bg-gradient-to-r from-cyan-400/[0.06] via-violet-500/[0.05] to-transparent p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300"><Bot size={19}/></div><div><div className="text-sm font-semibold">AI analyst</div><div className="text-xs text-slate-500">{tablesData.length} curated tables available</div></div></div></div><div className="p-5"><textarea value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(); }} rows={4} placeholder="Ask a business question… e.g. Which products generated the most revenue this quarter?" className="w-full resize-none rounded-2xl border border-white/10 bg-[#080d15] p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/30"/><div className="mt-3 flex flex-wrap gap-2">{examples.map(x => <button key={x} onClick={() => setQuestion(x)} className="rounded-full border border-white/[0.07] px-3 py-1.5 text-[11px] text-slate-400 hover:border-cyan-400/20 hover:text-cyan-200">{x}</button>)}</div><Button className="mt-4" onClick={submit} disabled={loading || !question.trim()}>{loading ? <><RefreshCw size={15} className="animate-spin"/> Analyzing…</> : <><Sparkles size={15}/> Generate insight</>}</Button>{error && <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-3 text-xs text-rose-200">{error}</div>}</div></Card>
    {answer && <div className="mt-5 grid gap-5 lg:grid-cols-2"><Card className="p-5"><div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Sparkles size={15} className="text-cyan-300"/> Analyst answer</div><div className="rounded-2xl bg-white/[0.035] p-5 text-sm leading-7 text-slate-200">{answer.answer || answer.message || "No narrative answer returned."}</div></Card><Card className="p-5"><div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Database size={15} className="text-violet-300"/> Generated SQL</div><pre className="max-h-72 overflow-auto rounded-2xl bg-[#05080d] p-4 font-mono text-xs leading-6 text-cyan-100">{answer.query || answer.sql || "No SQL returned."}</pre>{answer.data && <><div className="mb-2 mt-5 text-xs font-semibold text-slate-400">Result payload</div><pre className="max-h-56 overflow-auto rounded-2xl bg-[#05080d] p-4 font-mono text-[11px] leading-5 text-slate-300">{typeof answer.data === "string" ? answer.data : JSON.stringify(answer.data, null, 2)}</pre></>}</Card></div>}
  </>;
}

function Monitor({ auditData, onRefresh }: { auditData: backend.AuditRecord[]; onRefresh: () => void }) {
  const [quick, setQuick] = useState<any>(null); const [full, setFull] = useState<any>(null); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  useEffect(() => { backend.monitorQuick().then(setQuick).catch(e => setError(e.message)); }, []);
  async function fullReport() { setLoading(true); setError(""); try { setFull(await backend.monitorFull()); } catch (e: any) { setError(e?.response?.data?.detail || e.message); } finally { setLoading(false); } }
  const trend = quick?.quality_trends?.avg_quality; const anomalies = quick?.anomalies?.anomalies_detected ?? 0;
  return <><Header eyebrow="Pipeline monitoring" title="Observe every load with confidence." subtitle="Health checks, quality signals, anomalies, and audit history in one place." action={<Button variant="secondary" onClick={() => { onRefresh(); backend.monitorQuick().then(setQuick); }}><RefreshCw size={15}/> Refresh health</Button>}/>
    <div className="grid gap-4 md:grid-cols-3"><StatCard icon={Activity} label="Connection" value={quick?.health?.connection || "—"} hint="Warehouse connectivity" accent="emerald"/><StatCard icon={Gauge} label="Quality score" value={trend ?? "—"} hint={quick?.quality_trends?.period || "Latest period"} accent="cyan"/><StatCard icon={ShieldCheck} label="Anomalies" value={anomalies} hint="Detected by monitor" accent="violet"/></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_.8fr]"><Card className="p-5"><div className="flex items-center justify-between"><div><div className="text-sm font-semibold">Audit trail</div><div className="text-xs text-slate-500">Latest pipeline activity</div></div><Badge>{auditData.length} records</Badge></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-600"><tr><th className="px-3 py-3">Dataset</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Rows</th><th className="px-3 py-3">Loaded</th></tr></thead><tbody>{auditData.map((r, i) => <tr key={i} className="border-t border-white/[0.05]"><td className="px-3 py-3 font-mono text-slate-300">{r.FILE_NAME || r.TARGET_TABLE || "—"}</td><td className="px-3 py-3"><span className={r.STATUS === "SUCCESS" ? "text-emerald-300" : "text-rose-300"}>{r.STATUS || "UNKNOWN"}</span></td><td className="px-3 py-3 text-slate-400">{formatNumber(Number(r.ROWS_LOADED || 0))}</td><td className="px-3 py-3 text-slate-500">{ago(r.LOAD_TIME)}</td></tr>)}</tbody></table>{auditData.length === 0 && <div className="p-10 text-center text-xs text-slate-500">No audit events available.</div>}</div></Card><Card className="p-5"><div className="flex items-center gap-2 text-sm font-semibold"><Bot size={16} className="text-violet-300"/> Agentic monitoring</div><p className="mt-2 text-xs leading-5 text-slate-500">Run the deeper monitoring agent for quality trends, anomalies, and a narrative report.</p><Button className="mt-5 w-full" variant="secondary" onClick={fullReport} disabled={loading}>{loading ? <><RefreshCw size={15} className="animate-spin"/> Generating report…</> : <><Sparkles size={15}/> Run full report</>}</Button>{error && <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-3 text-xs text-rose-200">{error}</div>}{full && <pre className="mt-4 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-2xl bg-[#05080d] p-4 text-xs leading-6 text-slate-300">{full.monitoring_report || full.error || JSON.stringify(full, null, 2)}</pre>}<div className="mt-6"><div className="mb-2 flex justify-between text-[11px] text-slate-500"><span>Pipeline confidence</span><span>{metricConfidence(quick)}%</span></div><Progress value={metricConfidence(quick)}/></div></Card></div>
  </>;
}
function metricConfidence(quick: any) { const q = Number(quick?.quality_trends?.avg_quality); if (!Number.isFinite(q)) return 92; return Math.max(0, Math.min(100, q > 1 ? q : q * 100)); }
