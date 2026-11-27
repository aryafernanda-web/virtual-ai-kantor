import type { AgentPose } from "../core/types";

export type ArmSide = "left" | "right";
export type ArmRotation = { x: number; y: number; z: number };

/**
 * Arm conventions in this scene: negative x raises the arm forward/up;
 * "outward" is -z for the left arm and +z for the right arm.
 */
export const armPose = (pose: AgentPose, side: ArmSide, t: number): ArmRotation => {
  const out = side === "left" ? -1 : 1;
  const right = side === "right";
  switch (pose) {
    case "celebrating":
      return { x: -2.7 + Math.sin(t * 9) * 0.25, y: 0, z: out * 0.3 };
    case "reading": // both hands hold a document in front of the body
      return { x: -0.95, y: -out * 0.1, z: -out * 0.22 };
    case "thinking": // right hand at the chin, left arm across the body
      return right ? { x: -1.55, y: 0, z: -0.3 } : { x: -0.55, y: 0, z: -out * 0.3 };
    case "talking": // right hand gestures while speaking
      return right ? { x: -0.75 + Math.sin(t * 5) * 0.25, y: 0, z: 0.2 } : { x: -0.25, y: 0, z: out * 0.08 };
    case "presenting": // right arm extended toward the screen
      return right ? { x: -1.45, y: 0, z: 0.4 } : { x: -0.5, y: 0, z: -out * 0.2 };
    case "coffee": // right hand lifts a cup, small sips
      return right ? { x: -1.3 + Math.sin(t * 1.4) * 0.08, y: 0, z: -0.15 } : { x: -0.2, y: 0, z: 0 };
  }
};

/** Hands reach forward to the keyboard and alternate while an agent works at a desk. */
export const typingArm = (side: ArmSide, t: number, phaseOffset = 0): ArmRotation => ({
  x: -0.5 + Math.sin(t * 11 + (side === "right" ? Math.PI + phaseOffset * 1.7 : phaseOffset)) * 0.07,
  y: 0,
  z: 0,
});
