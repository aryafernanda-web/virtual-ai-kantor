# n8n integration

Claw3D talks to n8n through an adapter (`src/lib/n8n/`). Credentials stay server-side.

| Direction | Endpoint | Auth |
|---|---|---|
| Browser → app | `GET /api/agents`, `GET /api/agents/:id/status`, `GET /api/agents/:id/history`, `POST /api/agents/:id/chat`, `POST /api/agents/:id/tasks`, `GET /api/agents/stream` (SSE) | Existing `STUDIO_ACCESS_TOKEN` cookie gate; rate limited (30/min per IP on chat/tasks) |
| App → n8n | `POST {N8N_BASE_URL}/webhook/claw3d-chat` and `claw3d-tasks` | `Authorization: Bearer $N8N_WEBHOOK_TOKEN` (n8n Header Auth credential) |
| n8n → app | `POST /api/events` (`task.started`, `task.running`, `task.succeeded`, `task.failed`, optional `delegatedTo`) | `Authorization: Bearer $N8N_EVENT_SECRET`; disabled (503) if unset |

If the app sits behind `STUDIO_ACCESS_TOKEN`, n8n must also send `Cookie: studio_access=<token>` on `/api/events`.

Setup: set the env vars in `.env.example`, import `n8n/claw3d-agent-chat.workflow.json`, attach a Header Auth credential to the Webhook node, set `CLAW3D_URL` / `CLAW3D_EVENT_SECRET` for the n8n process (or replace the `$env` expressions), and put your AI logic in the placeholder node. It must output `{ reply }`.

Limits: status and history are in memory (reset on restart); chat replies are not streamed (n8n returns one response).

## 3D office page: `/office/n8n`

Renders the existing `RetroOffice3D` scene with the 12-employee roster. Employee status (idle / working / error) comes only from n8n events via `/api/agents/stream`. The overlay (`src/features/n8n-office/`) adds the HUD (employees, active/completed tasks, live indicator, clock), department filter, employee panel with chat, workflow activity and responsibilities. Clicking an employee in the scene or in the list opens the panel. The original `/office` page is untouched.

Known issues:
- (Fixed) The original scene downloaded a `city` HDR from a CDN and name tags downloaded a default font from a CDN. Without internet either one left the 3D canvas blank or crashed it. `/office/n8n` now uses a procedural environment (`scene/ProceduralEnvironment.tsx`) and a local font (`public/fonts/kenpixel.ttf`, Kenney, CC0). The original `/office` page still uses the CDN default font for name tags.
- The scene still shows its own "OPENCLAW • DISCONNECTED" badge; it is unrelated to n8n.

## Character poses (driven by real signals)

Employees only change body language because of something that really happened:

| Signal | Pose |
|---|---|
| `task.started` / `task.running`, employee at a desk | typing (hands on the keyboard) |
| `POST /api/events` with `"activity": "reading" \| "thinking" \| "talking" \| "presenting" \| "coffee"` while working | that pose, until the next event without a hint (`task.running` keeps it; `task.started`, `succeeded`, `failed` clear it) |
| `task.succeeded` | `celebrating` for 6 seconds |
| A chat message is waiting on n8n | `thinking` |

Put `activity` in the "Notify" HTTP Request nodes of a workflow (e.g. a "Fetch pages" step sends `reading`). Invalid values are rejected with 400. Poses render when the character is sitting or standing; walking characters keep their walk cycle. Pose arm angles are unit-tested for direction and symmetry but have not been checked visually yet.

## Quick start (local, no n8n needed)

1. Extract the project, `cd` into the folder that contains `package.json`, and run `npm install`.
2. Create `.env.local`:
   ```
   N8N_BASE_URL=http://127.0.0.1:5679
   N8N_WEBHOOK_TOKEN=dev-token
   N8N_EVENT_SECRET=dev-secret
   ```
3. Terminal A, the stand-in for n8n:
   `CLAW3D_URL=http://localhost:3000 N8N_EVENT_SECRET=dev-secret N8N_WEBHOOK_TOKEN=dev-token node n8n/fake-n8n.mjs`
4. Terminal B: `npm run dev` (add `HOST=127.0.0.1` if the server fails with `EAFNOSUPPORT ::1`, which happens when IPv6 is disabled).
5. Open `http://localhost:3000/office/n8n`, click an employee, and send a message.

To use real n8n instead, stop step 3, import `n8n/claw3d-agent-chat.workflow.json`, attach a Header Auth credential (name `Authorization`, value `Bearer <N8N_WEBHOOK_TOKEN>`) to the Webhook node, activate the workflow (or use `N8N_WEBHOOK_PATH=webhook-test` while testing), and point `N8N_BASE_URL` at your n8n. If n8n blocks `$env` in nodes, replace the `$env.CLAW3D_URL` / `$env.CLAW3D_EVENT_SECRET` expressions in the two HTTP Request nodes with your values.

## 3D office page features

- **Layout:** the `hq` layout preset (`layoutPreset="hq"`) is the standard office plus four workstations (`desk_8` … `desk_11`) so all 12 employees have their own desk. Desks are assigned by department: row 1 management (general manager, secretary, marketing and sales managers, customer relations), row 2 marketing and creative, row 3 research.
- **Camera:** department buttons fly the camera to that department's desks; selecting an employee (in the list or by clicking them in the scene) flies to their desk; **Follow** switches to the existing follow camera; **All** returns to the whole office. Orbit and zoom keep working with the mouse. Not implemented: first-person camera.
- **Scene props added:** `cameraRequest` and `followRequest` on `RetroOffice3D` (both re-applied when `key` changes).
