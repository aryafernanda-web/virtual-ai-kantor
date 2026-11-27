export class N8nError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
type Env = Record<string, string | undefined>;
export const n8nConfig = (env: Env = process.env) => {
  const base = env.N8N_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base) return null;
  return { base, prefix: env.N8N_WEBHOOK_PATH ?? "webhook", token: env.N8N_WEBHOOK_TOKEN ?? "", timeoutMs: Number(env.N8N_TIMEOUT_MS) || 60_000 };
};

/** Calls the n8n webhook `claw3d-<kind>`. Throws N8nError; never fabricates a reply. */
export async function callN8n(
  kind: "chat" | "tasks", payload: Record<string, unknown>,
  deps: { fetchImpl?: typeof fetch; env?: Env } = {},
): Promise<{ reply?: string; raw: unknown }> {
  const cfg = n8nConfig(deps.env);
  if (!cfg) throw new N8nError("N8N_BASE_URL is not configured on the server.", 503);
  let res: Response;
  try {
    res = await (deps.fetchImpl ?? fetch)(`${cfg.base}/${cfg.prefix}/claw3d-${kind}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(cfg.token ? { authorization: `Bearer ${cfg.token}` } : {}) },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });
  } catch (error) {
    throw new N8nError(error instanceof Error && error.name === "TimeoutError" ? "n8n timed out." : "n8n is unreachable.", 504);
  }
  if (!res.ok) throw new N8nError(`n8n responded with HTTP ${res.status}.`, 502);
  const raw: unknown = await res.json().catch(() => null);
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const reply = [o.reply, o.output, o.text].find((v): v is string => typeof v === "string" && v.trim() !== "");
  if (kind === "chat" && !reply) throw new N8nError("n8n workflow returned no reply text.", 502);
  return { reply, raw };
}
