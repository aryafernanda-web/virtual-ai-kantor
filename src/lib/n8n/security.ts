import { timingSafeEqual } from "node:crypto";

export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const checkBearer = (req: Request, secret: string | undefined) => {
  if (!secret) return "unconfigured" as const;
  const h = req.headers.get("authorization") ?? "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  return safeEqual(token, secret) ? ("ok" as const) : ("denied" as const);
};

const buckets = new Map<string, { n: number; reset: number }>();
export const rateLimit = (key: string, limit: number, windowMs = 60_000, now = Date.now()) => {
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset <= now) { buckets.set(key, { n: 1, reset: now + windowMs }); return { ok: true, retryAfter: 0 }; }
  b.n += 1;
  return b.n > limit ? { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) } : { ok: true, retryAfter: 0 };
};
export const clientKey = (req: Request, scope: string) =>
  `${scope}:${(req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim()}`;
export const resetRateLimits = () => buckets.clear();
