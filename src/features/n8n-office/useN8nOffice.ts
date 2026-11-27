"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiAgent, Stats } from "./model";

/** Loads the roster and keeps it live via Server-Sent Events. State only changes when the data does. */
export function useN8nOffice() {
  const [agents, setAgents] = useState<ApiAgent[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const last = useRef("");
  const poseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/agents", { cache: "no-store" });
      if (!res.ok) throw new Error(`The office API answered HTTP ${res.status}.`);
      const data = (await res.json()) as { agents: ApiAgent[]; stats: Stats };
      // Timed poses (e.g. celebrating) end on the server clock: refresh when the soonest one expires.
      clearTimeout(poseTimer.current);
      const ends = data.agents.map((a) => a.poseEndsInMs).filter((n): n is number => typeof n === "number");
      if (ends.length) poseTimer.current = setTimeout(() => void refresh(), Math.min(...ends) + 150);
      const key = JSON.stringify(data);
      if (key !== last.current) { last.current = key; setAgents(data.agents); setStats(data.stats); }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the office.");
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const soon = () => { clearTimeout(timer); timer = setTimeout(() => void refresh(), 150); };
    soon();
    const es = new EventSource("/api/agents/stream");
    es.addEventListener("ready", () => { setLive(true); soon(); });
    es.addEventListener("agent", soon);
    es.onerror = () => setLive(false);
    return () => { clearTimeout(timer); clearTimeout(poseTimer.current); es.close(); };
  }, [refresh]);

  return { agents, stats, live, error, refresh };
}
