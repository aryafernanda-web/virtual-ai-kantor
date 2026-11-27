// fake-n8n.mjs — stand-in for n8n, ONLY for trying Claw3D without building a workflow.
// It behaves like the template workflow: sends task events to Claw3D, then answers.
//
//   CLAW3D_URL=http://localhost:3000 N8N_EVENT_SECRET=<same as Claw3D> \
//   N8N_WEBHOOK_TOKEN=<same as Claw3D> node n8n/fake-n8n.mjs
//
// Listens on :5679 (set N8N_BASE_URL=http://127.0.0.1:5679 in Claw3D).
import http from "node:http";

const CLAW3D = (process.env.CLAW3D_URL || "http://localhost:3000").replace(/\/+$/, "");
const EVENT_SECRET = process.env.N8N_EVENT_SECRET || "";
const TOKEN = process.env.N8N_WEBHOOK_TOKEN || "";
const PORT = Number(process.env.FAKE_N8N_PORT) || 5679;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const emit = async (body) => {
  try {
    const res = await fetch(`${CLAW3D}/api/events`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${EVENT_SECRET}` },
      body: JSON.stringify(body),
    });
    console.log(`event ${body.type}${body.activity ? "/" + body.activity : ""} -> ${body.agentId}: HTTP ${res.status}`);
  } catch (e) {
    console.log("event failed:", e.message);
  }
};

http
  .createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => (raw += d));
    req.on("end", async () => {
      if (TOKEN && req.headers.authorization !== `Bearer ${TOKEN}`) { res.statusCode = 401; return res.end(); }
      let p;
      try { p = JSON.parse(raw); } catch { res.statusCode = 400; return res.end(); }
      const kind = req.url.split("?")[0].split("/").pop(); // claw3d-chat | claw3d-tasks
      console.log(`${kind} for ${p.agentId}`);
      res.setHeader("content-type", "application/json");
      if (kind === "claw3d-tasks") {
        res.end(JSON.stringify({ ok: true })); // tasks are fire-and-forget
        await emit({ type: "task.started", agentId: p.agentId, taskId: p.taskId, message: p.title });
        await sleep(3000);
        await emit({ type: "task.running", agentId: p.agentId, taskId: p.taskId, activity: "reading", message: p.title });
        await sleep(4000);
        await emit({ type: "task.succeeded", agentId: p.agentId, taskId: p.taskId, message: p.title });
        return;
      }
      await emit({ type: "task.started", agentId: p.agentId, message: `Chat: ${String(p.message).slice(0, 60)}` });
      await sleep(2500);
      await emit({ type: "task.succeeded", agentId: p.agentId });
      res.end(JSON.stringify({ reply: `[stand-in n8n] ${p.agentId} (${p.department}) received: "${p.message}"` }));
    });
  })
  .listen(PORT, "127.0.0.1", () => console.log(`fake n8n on http://127.0.0.1:${PORT} -> Claw3D at ${CLAW3D}`));
