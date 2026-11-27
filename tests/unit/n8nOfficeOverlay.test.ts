import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { N8nOfficeOverlay } from "@/features/n8n-office/N8nOfficeOverlay";
import type { ApiAgent } from "@/features/n8n-office/model";

const agent: ApiAgent = {
  id: "sales-manager", name: "Rudi", title: "AI Sales Manager", department: "sales", hair: "parted",
  personality: "Persuasive", responsibilities: ["Own the pipeline"], status: "idle", currentTask: null, completedTasks: 0,
};
const mount = () =>
  render(h(N8nOfficeOverlay, { agents: [agent], stats: { employees: 1, active: 0, completed: 0 }, live: true, error: null, refresh: () => {}, selectedId: agent.id, onSelect: () => {}, onFocusDepartment: () => {}, onFollow: () => {}, followingId: null }));
const send = (text: string) => {
  fireEvent.change(screen.getByLabelText("Message Rudi"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
};
const stubFetch = (chat: () => Response) =>
  vi.stubGlobal("fetch", vi.fn(async (url: string) => (String(url).includes("/chat") ? chat() : Response.json({ history: [] }))));

beforeEach(() => { Element.prototype.scrollTo = () => {}; });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("N8nOfficeOverlay chat", () => {
  it("shows the real reply from the backend", async () => {
    stubFetch(() => Response.json({ reply: "Siap, saya koordinasi dengan Research." }));
    mount(); send("Cari 20 calon pelanggan");
    expect(await screen.findByText("Siap, saya koordinasi dengan Research.")).toBeTruthy();
    expect(screen.queryByText(/is working on it/)).toBeNull();
  });
  it("shows an error and stops loading when the backend fails", async () => {
    stubFetch(() => Response.json({ error: "n8n is unreachable." }, { status: 504 }));
    mount(); send("halo");
    expect(await screen.findByText(/could not answer: n8n is unreachable\./)).toBeTruthy();
    await waitFor(() => expect(screen.queryByText(/is working on it/)).toBeNull());
  });
});
