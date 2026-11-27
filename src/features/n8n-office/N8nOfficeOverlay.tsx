"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEPARTMENTS, POSE_LABEL, type ApiAgent, type AgentStatus, type Department, type HistoryItem, type Stats } from "./model";

type Msg = { id: string; role: "user" | "agent" | "error"; text: string };
type Chat = { conversationId: string; messages: Msg[]; pending: boolean; loaded: boolean };
type Props = {
  agents: ApiAgent[]; stats: Stats | null; live: boolean; error: string | null;
  refresh: () => void; selectedId: string | null; onSelect: (id: string | null) => void;
  onFocusDepartment: (d: Department | "all") => void;
  onFollow: (id: string | null) => void; followingId: string | null;
};

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const STATUS: Record<AgentStatus, { label: string; color: string }> = {
  idle: { label: "Idle", color: "#5ad1b0" },
  working: { label: "Working", color: "#f2b84b" },
  error: { label: "Needs attention", color: "#ef6a5b" },
};
const panel = "rounded-2xl border border-white/10 bg-[#101a19]/88 text-[#f1ede4] shadow-xl backdrop-blur-md";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2b84b]";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  return <time className="text-xs text-[#f1ede4]/70">{now?.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>;
}

const Dot = ({ status }: { status: AgentStatus }) => (
  <span className="inline-block size-2.5 rounded-full" style={{ background: STATUS[status].color }} aria-hidden />
);

export function N8nOfficeOverlay({ agents, stats, live, error, refresh, selectedId, onSelect, onFocusDepartment, onFollow, followingId }: Props) {
  const [dept, setDept] = useState<Department | "all">("all");
  const [listOpen, setListOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "activity">("chat");
  const [chats, setChats] = useState<Record<string, Chat>>({});
  const [activity, setActivity] = useState<HistoryItem[]>([]);
  const [draft, setDraft] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const agent = agents.find((a) => a.id === selectedId) ?? null;
  const chat = agent ? chats[agent.id] : undefined;
  const visible = agents.filter((a) => dept === "all" || a.department === dept);

  const patch = useCallback((id: string, fn: (c: Chat) => Chat) =>
    setChats((p) => ({ ...p, [id]: fn(p[id] ?? { conversationId: uid(), messages: [], pending: false, loaded: false }) })), []);

  // Restore saved conversation for the selected employee.
  useEffect(() => {
    if (!selectedId || chats[selectedId]?.loaded) return;
    let cancelled = false;
    void (async () => {
      let items: HistoryItem[] = [];
      try {
        const r = await fetch(`/api/agents/${selectedId}/history?kind=chat&limit=100`, { cache: "no-store" });
        if (r.ok) items = ((await r.json()) as { history: HistoryItem[] }).history;
      } catch { /* start with an empty conversation */ }
      if (cancelled) return;
      patch(selectedId, (c) => ({
        ...c, loaded: true,
        conversationId: items.at(-1)?.conversationId ?? c.conversationId,
        messages: c.messages.length ? c.messages : items.map((h) => ({ id: h.id, role: h.role === "user" ? "user" : "agent", text: h.text })),
      }));
    })();
    return () => { cancelled = true; };
  }, [selectedId, chats, patch]);

  // Workflow activity follows real backend events.
  const sig = agent ? `${agent.status}|${agent.currentTask}|${agent.completedTasks}` : "";
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    void fetch(`/api/agents/${selectedId}/history?kind=event&limit=30`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { history: [] }))
      .then((d: { history: HistoryItem[] }) => { if (!cancelled) setActivity(d.history.slice().reverse()); })
      .catch(() => { if (!cancelled) setActivity([]); });
    return () => { cancelled = true; };
  }, [selectedId, sig]);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [chat?.messages.length, chat?.pending, tab]);

  const send = async () => {
    const text = draft.trim();
    if (!agent || !text || chat?.pending) return;
    const id = agent.id;
    const conversationId = chat?.conversationId ?? uid();
    setDraft("");
    patch(id, (c) => ({ ...c, conversationId, pending: true, messages: [...c.messages, { id: uid(), role: "user", text }] }));
    try {
      const res = await fetch(`/api/agents/${id}/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: text, conversationId }) });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) throw new Error(data.error ?? `HTTP ${res.status}`);
      patch(id, (c) => ({ ...c, pending: false, messages: [...c.messages, { id: uid(), role: "agent", text: data.reply! }] }));
    } catch (e) {
      patch(id, (c) => ({ ...c, pending: false, messages: [...c.messages, { id: uid(), role: "error", text: `${agent.name} could not answer: ${e instanceof Error ? e.message : "unknown error"}` }] }));
    }
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-12 top-16 z-40 flex flex-col gap-2 px-3 sm:max-w-[21rem]">
        <section className={`${panel} pointer-events-auto p-3`} aria-label="Office status">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden><rect x="1" y="1" width="20" height="20" rx="6" fill="#f2b84b" /><path d="M6 15V8l5-3 5 3v7" stroke="#101a19" strokeWidth="2" fill="none" strokeLinejoin="round" /></svg>
              Claw3D HQ
            </div>
            <Clock />
          </div>
          <dl className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
            {([["Employees", stats?.employees ?? "–"], ["Active tasks", stats?.active ?? "–"], ["Completed", stats?.completed ?? "–"]] as const).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/5 py-1.5"><dd className="text-base font-semibold">{v}</dd><dt className="text-[#f1ede4]/60">{k}</dt></div>
            ))}
          </dl>
          <p className="mt-2 text-xs" role="status" style={{ color: live ? "#5ad1b0" : "#f2b84b" }}>{live ? "Live: updates arrive from n8n" : "Reconnecting to the office feed…"}</p>
          {error ? <p className="mt-1 text-xs text-[#ef6a5b]">{error} <button className={`underline ${focusRing}`} onClick={refresh}>Retry</button></p> : null}
        </section>

        <nav className={`${panel} pointer-events-auto flex flex-wrap gap-1.5 p-2`} aria-label="Departments">
          {[{ id: "all" as const, label: "Whole office", short: "All", color: "#f1ede4" }, ...DEPARTMENTS].map((d) => (
            <button key={d.id} aria-pressed={dept === d.id} title={d.label} aria-label={d.label}
              onClick={() => { setDept(d.id); setListOpen(true); onFocusDepartment(d.id); }}
              className={`rounded-full px-2.5 py-1 text-xs ${focusRing} ${dept === d.id ? "bg-[#f1ede4] text-[#101a19]" : "bg-white/5 hover:bg-white/10"}`}>
              <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: d.color }} aria-hidden />{d.short}
            </button>
          ))}
          <button aria-expanded={listOpen} onClick={() => setListOpen((o) => !o)}
            className={`ml-auto rounded-full bg-white/5 px-2.5 py-1 text-xs hover:bg-white/10 ${focusRing}`}>Team {listOpen ? "▴" : "▾"}</button>
        </nav>

        {listOpen ? <ul className={`${panel} pointer-events-auto min-h-0 max-h-[30vh] overflow-y-auto p-1.5`} aria-label="Employees">
          {visible.length === 0 ? <li className="p-3 text-sm text-[#f1ede4]/60">{agents.length ? "No employees in this department." : "Loading the team…"}</li> : null}
          {visible.map((a) => (
            <li key={a.id}>
              <button onClick={() => onSelect(a.id)} aria-pressed={a.id === selectedId}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left ${focusRing} ${a.id === selectedId ? "bg-white/15" : "hover:bg-white/8"}`}>
                <Dot status={a.status} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{a.name}</span><span className="block truncate text-xs text-[#f1ede4]/60">{a.title}</span></span>
                <span className="text-xs text-[#f1ede4]/60">{STATUS[a.status].label}</span>
              </button>
            </li>
          ))}
        </ul> : null}
      </div>

      {agent ? (
        <aside className={`${panel} absolute bottom-12 right-3 top-16 z-40 flex w-[22rem] max-w-[calc(100vw-1.5rem)] flex-col`} aria-label={`${agent.name}, ${agent.title}`}>
          <header className="flex items-start gap-3 border-b border-white/10 p-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-full text-lg font-semibold text-[#101a19]" style={{ background: DEPARTMENTS.find((d) => d.id === agent.department)?.color }} aria-hidden>{agent.name[0]}</div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold">{agent.name}</h2>
              <p className="truncate text-xs text-[#f1ede4]/70">{agent.title} · {DEPARTMENTS.find((d) => d.id === agent.department)?.label}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs"><Dot status={agent.status} />{STATUS[agent.status].label}{agent.pose ? <span> · {POSE_LABEL[agent.pose]}</span> : null}{agent.currentTask ? <span className="truncate text-[#f1ede4]/60"> — {agent.currentTask}</span> : null}</p>
            </div>
            <button onClick={() => onFollow(followingId === agent.id ? null : agent.id)} aria-pressed={followingId === agent.id}
              className={`rounded-lg px-2 py-1 text-xs hover:bg-white/10 ${focusRing} ${followingId === agent.id ? "bg-white/15" : "text-[#f1ede4]/70"}`}>{followingId === agent.id ? "Stop following" : "Follow"}</button>
            <button onClick={() => onSelect(null)} aria-label="Close employee panel" className={`rounded-lg px-2 py-1 text-[#f1ede4]/70 hover:bg-white/10 ${focusRing}`}>✕</button>
          </header>
          <div className="flex gap-1 p-2" role="tablist">
            {(["chat", "activity"] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1 text-sm capitalize ${focusRing} ${tab === t ? "bg-white/15" : "hover:bg-white/8"}`}>{t}</button>
            ))}
          </div>
          {tab === "chat" ? (
            <>
              <div ref={logRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-2" role="log" aria-live="polite">
                {chat?.messages.length ? null : <p className="text-sm text-[#f1ede4]/60">Say hello to {agent.name}. Messages go to the n8n workflow that powers this role.</p>}
                {chat?.messages.map((m) => (
                  <p key={m.id} className={`max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "ml-auto bg-[#f2b84b] text-[#101a19]" : m.role === "error" ? "bg-[#ef6a5b]/20 text-[#ffb4aa]" : "bg-white/10"}`}>{m.text}</p>
                ))}
                {chat?.pending ? <p className="text-sm text-[#f1ede4]/60" aria-label={`${agent.name} is replying`}>{agent.name} is working on it…</p> : null}
              </div>
              <form className="flex gap-2 border-t border-white/10 p-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={4000} rows={2} aria-label={`Message ${agent.name}`}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
                  placeholder={`Ask ${agent.name} to do something…`} className={`min-w-0 flex-1 resize-none rounded-xl bg-white/10 px-3 py-2 text-sm placeholder:text-[#f1ede4]/40 ${focusRing}`} />
                <button type="submit" disabled={!draft.trim() || chat?.pending} className={`self-end rounded-xl bg-[#f2b84b] px-3 py-2 text-sm font-medium text-[#101a19] disabled:opacity-40 ${focusRing}`}>Send</button>
              </form>
            </>
          ) : (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-2 text-sm">
              <section><h3 className="mb-1 font-medium">Responsibilities</h3><ul className="list-disc pl-5 text-[#f1ede4]/80">{agent.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul><p className="mt-1 text-xs text-[#f1ede4]/60">Personality: {agent.personality}</p></section>
              <section><h3 className="mb-1 font-medium">Workflow activity · {agent.completedTasks} completed</h3>
                {activity.length === 0 ? <p className="text-[#f1ede4]/60">No workflow events yet. They appear here when n8n reports them.</p> : (
                  <ul className="space-y-1.5">{activity.map((a) => <li key={a.id} className="rounded-lg bg-white/5 px-2.5 py-1.5"><span className="block">{a.text}</span><span className="text-xs text-[#f1ede4]/50">{new Date(a.ts).toLocaleTimeString()}</span></li>)}</ul>)}
              </section>
            </div>
          )}
        </aside>
      ) : null}
    </>
  );
}
