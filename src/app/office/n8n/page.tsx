"use client";
import { useMemo, useRef, useState } from "react";
import { configureTextBuilder } from "troika-three-text";
import { N8nOfficeOverlay } from "@/features/n8n-office/N8nOfficeOverlay";
import { deskAssignments, focusTarget, HQ_LAYOUT, toOfficeAgent, type Department } from "@/features/n8n-office/model";
import { useN8nOffice } from "@/features/n8n-office/useN8nOffice";
import { RetroOffice3D } from "@/features/retro-office/RetroOffice3D";

// Name tags use drei <Text>, whose default font is fetched from a CDN and suspends the whole Canvas
// until it arrives. Serve a local font so the office also renders on hosts without internet access.
if (typeof window !== "undefined") configureTextBuilder({ defaultFontURL: "/fonts/kenpixel.ttf" });

export default function N8nOfficePage() {
  const office = useN8nOffice();
  const [selected, setSelected] = useState<string | null>(null);
  const [cameraRequest, setCameraRequest] = useState<{ key: number; target: [number, number, number]; zoom?: number } | null>(null);
  const [followRequest, setFollowRequest] = useState<{ key: number; agentId: string | null } | null>(null);
  const [followingId, setFollowingId] = useState<string | null>(null);
  const requestKey = useRef(0);
  const nextKey = () => (requestKey.current += 1);
  const officeAgents = useMemo(() => office.agents.map(toOfficeAgent), [office.agents]);
  const desks = useMemo(() => deskAssignments(office.agents), [office.agents]);

  const select = (id: string | null) => {
    setSelected(id);
    if (!id && followingId) follow(null);
    if (id) setCameraRequest({ key: nextKey(), target: focusTarget(office.agents, { agentId: id }), zoom: 110 });
  };
  const focusDepartment = (d: Department | "all") =>
    setCameraRequest({ key: nextKey(), target: focusTarget(office.agents, { department: d }), zoom: d === "all" ? 56 : 85 });
  const follow = (id: string | null) => {
    setFollowingId(id);
    setFollowRequest({ key: nextKey(), agentId: id });
  };
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      {/* Mount the scene once the roster is known: its Canvas is rebuilt whenever the agent count changes. */}
      {officeAgents.length > 0 ? (
        <RetroOffice3D
          agents={officeAgents}
          storageNamespace="n8n-hq"
          layoutPreset={HQ_LAYOUT}
          deskAssignmentByDeskUid={desks}
          cameraRequest={cameraRequest}
          followRequest={followRequest}
          officeTitle="Claw3D HQ"
          officeTitleLoaded
          onAgentChatSelect={select}
        />
      ) : (
        <p className="grid h-full place-items-center text-sm text-foreground/60" role="status">
          {office.error ?? "Opening the office…"}
        </p>
      )}
      <N8nOfficeOverlay {...office} selectedId={selected} onSelect={select} onFocusDepartment={focusDepartment} onFollow={follow} followingId={followingId} />
    </main>
  );
}
