import { hub, type HubEvent } from "@/lib/n8n/hub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Server-Sent Events: pushes every agent status event to the 3D client. */
export async function GET(req: Request) {
  const enc = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(controller) {
      const send = (s: string) => { try { controller.enqueue(enc.encode(s)); } catch { cleanup(); } };
      const onEvent = (e: HubEvent) => send(`event: agent\ndata: ${JSON.stringify(e)}\n\n`);
      hub.bus.on("event", onEvent);
      const beat = setInterval(() => send(": ping\n\n"), 20_000);
      cleanup = () => { clearInterval(beat); hub.bus.off("event", onEvent); try { controller.close(); } catch {} };
      req.signal.addEventListener("abort", cleanup);
      send(`event: ready\ndata: ${JSON.stringify(hub.stats())}\n\n`);
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive" } });
}
