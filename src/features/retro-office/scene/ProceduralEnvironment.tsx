"use client";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Image-based lighting built from a few light panels (ceiling softbox, a cool window, a warm window).
 * Replaces `<Environment preset="city" />`, which downloads an HDR from a CDN at runtime and
 * throws when the host has no internet access.
 */
export function ProceduralEnvironment({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={intensity}>
      <color attach="background" args={["#8d867c"]} />
      <Lightformer form="rect" intensity={2.4} color="#fff3e0" position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[16, 16, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#d9e6ff" position={[-9, 3, 0]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#ffe0bd" position={[9, 3, 2]} rotation-y={-Math.PI / 2} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, 3, -9]} scale={[14, 4, 1]} />
    </Environment>
  );
}
