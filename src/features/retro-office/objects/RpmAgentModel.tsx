"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { OfficeAgent, RenderAgent } from "@/features/retro-office/core/types";

export type RpmAnimState = "idle" | "walking" | "working" | "talking";

interface RpmAgentModelProps {
  agentId: string;
  glbUrl: string;
  status: OfficeAgent["status"];
  showSpeech?: boolean;
  agentsRef: React.RefObject<RenderAgent[]>;
  agentLookupRef?: React.RefObject<Map<string, RenderAgent>>;
  /** Scale multiplier on top of the parent group scale (1.0 = ~1.45 world units) */
  scale?: number;
}

const ANIM_CANDIDATES: Record<RpmAnimState, string[]> = {
  idle: ["idle", "Idle", "idle_loop", "standing", "Standing"],
  walking: ["walk", "Walk", "walking", "Walking", "run", "Run"],
  working: ["type", "typing", "Typing", "work", "Work", "sitting", "Sitting"],
  talking: ["talk", "talking", "Talk", "Talking", "wave", "Wave"],
};

function resolveDesiredAnimState(
  agent: RenderAgent | undefined,
  status: OfficeAgent["status"],
  showSpeech: boolean,
): RpmAnimState {
  if (!agent) return status === "working" ? "working" : "idle";
  if (agent.state === "walking") return "walking";
  const pose = "pose" in agent ? (agent.pose ?? null) : null;
  if (showSpeech || pose === "talking") return "talking";
  if (agent.state === "sitting" || status === "working") return "working";
  return "idle";
}

function RpmAvatarInner({
  agentId,
  glbUrl,
  status,
  showSpeech = false,
  agentsRef,
  agentLookupRef,
  scale = 1.0,
}: RpmAgentModelProps) {
  const wrapperRef = useRef<THREE.Group>(null);
  const currentAnimRef = useRef<RpmAnimState | null>(null);
  const { scene, animations } = useGLTF(glbUrl);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    clonedScene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material instanceof THREE.MeshStandardMaterial) {
          node.material.envMapIntensity = 1.2;
          node.material.needsUpdate = true;
        }
      }
    });
  }, [clonedScene]);

  const { actions } = useAnimations(animations, clonedScene);

  const playAnim = (nextState: RpmAnimState) => {
    if (!actions || Object.keys(actions).length === 0) return;
    const candidates = ANIM_CANDIDATES[nextState] ?? ANIM_CANDIDATES.idle;
    const clipName =
      candidates.find((name) => Boolean(actions[name])) ??
      Object.keys(actions)[0];
    if (!clipName || !actions[clipName]) return;

    Object.entries(actions).forEach(([name, action]) => {
      if (action && name !== clipName) {
        action.fadeOut(0.25);
      }
    });
    actions[clipName]!.reset().setEffectiveWeight(1).fadeIn(0.25).play();
  };

  useEffect(() => {
    const agent =
      agentLookupRef?.current?.get(agentId) ??
      agentsRef.current?.find((candidate) => candidate.id === agentId);
    const initial = resolveDesiredAnimState(agent, status, showSpeech);
    currentAnimRef.current = initial;
    playAnim(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, glbUrl]);

  useFrame(() => {
    const agent =
      agentLookupRef?.current?.get(agentId) ??
      agentsRef.current?.find((candidate) => candidate.id === agentId);

    if (wrapperRef.current) {
      const targetY = agent?.state === "sitting" ? -0.14 : 0;
      wrapperRef.current.position.y +=
        (targetY - wrapperRef.current.position.y) * 0.15;
    }

    const desired = resolveDesiredAnimState(agent, status, showSpeech);
    if (desired !== currentAnimRef.current) {
      currentAnimRef.current = desired;
      playAnim(desired);
    }
  });

  // RPM .glb models are ~1.75m tall; parent AgentModel group already applies AGENT_SCALE (2.2).
  // 0.38 * 2.2 * 1.75 ≈ 1.46 world units tall, matching desk & chair scale.
  const localScale = 0.38 * scale;

  return (
    <group ref={wrapperRef}>
      <primitive
        object={clonedScene}
        scale={[localScale, localScale, localScale]}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/**
 * RpmAgentModel — renders a Ready Player Me .glb avatar inside AgentModel.
 * Wrapped in Suspense so loading never blocks the rest of the office scene.
 */
export function RpmAgentModel(props: RpmAgentModelProps) {
  if (!props.glbUrl) return null;

  return (
    <Suspense
      fallback={
        <mesh position={[0, 0.32, 0]}>
          <capsuleGeometry args={[0.08, 0.24, 6, 12]} />
          <meshStandardMaterial color="#60a5fa" roughness={0.6} />
        </mesh>
      }
    >
      <RpmAvatarInner {...props} />
    </Suspense>
  );
}
