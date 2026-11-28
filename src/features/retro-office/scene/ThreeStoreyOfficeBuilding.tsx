"use client";

import { memo, useRef } from "react";
import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCAL_OFFICE_CANVAS_HEIGHT, LOCAL_OFFICE_CANVAS_WIDTH } from "@/features/retro-office/core/district";
import { SCALE } from "@/features/retro-office/core/constants";
import { toWorld } from "@/features/retro-office/core/geometry";

export const BUILDING_FLOOR_HEIGHT = 3.25;
const BUILDING_WIDTH = LOCAL_OFFICE_CANVAS_WIDTH * SCALE - 1.05;
const BACK_Z = -8.5;
const FRONT_Z = 2.0;
const SECOND_FLOOR_FRONT_Z = -2.4;
const TOP_FLOOR_FRONT_Z = -5.4;
const TOP_FLOOR_WIDTH = 27.0;
const LEVELS = [0, 1, 2] as const;

function FloorSlab({ level, label, tone, width, backZ, frontZ }: {
  level: number;
  label: string;
  tone: string;
  width: number;
  backZ: number;
  frontZ: number;
}) {
  const y = level * BUILDING_FLOOR_HEIGHT;
  const depth = frontZ - backZ;
  const centerZ = (backZ + frontZ) / 2;
  return (
    <group>
      <mesh position={[0, y - 0.13, centerZ]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.26, depth]} />
        <meshStandardMaterial color="#4b5563" roughness={0.72} metalness={0.22} />
      </mesh>
      <mesh position={[0, y + 0.012, centerZ]} receiveShadow>
        <boxGeometry args={[width - 0.22, 0.045, depth - 0.22]} />
        <meshStandardMaterial color={tone} roughness={0.83} metalness={0.04} />
      </mesh>
      <mesh position={[0, y + 0.06, frontZ + 0.08]} castShadow>
        <boxGeometry args={[width, 0.13, 0.22]} />
        <meshStandardMaterial color="#b0bec5" roughness={0.52} metalness={0.46} />
      </mesh>
      <mesh position={[0, y + 0.9, frontZ + 0.12]}>
        <boxGeometry args={[width - 0.3, 0.035, 0.045]} />
        <meshStandardMaterial color="#d7e2e8" metalness={0.72} roughness={0.3} />
      </mesh>
      <Text
        position={[-width / 2 + 0.55, y + 0.23, frontZ + 0.22]}
        fontSize={0.28}
        color="#e2e8f0"
        anchorX="left"
        anchorY="middle"
        outlineWidth={0.012}
        outlineColor="#1e293b"
      >
        {`0${level + 1}  /  ${label}`}
      </Text>
    </group>
  );
}

function StoreyShell({ level, width = BUILDING_WIDTH, backZ = BACK_Z, frontZ = FRONT_Z }: {
  level: number;
  width?: number;
  backZ?: number;
  frontZ?: number;
}) {
  const y = level * BUILDING_FLOOR_HEIGHT;
  const wallY = y + 1.38;
  const wallHeight = 2.62;
  const depth = frontZ - backZ;
  const centerZ = (backZ + frontZ) / 2;
  const back = backZ + 0.12;
  const left = -width / 2 + 0.12;
  const right = width / 2 - 0.12;
  const glass = "#9ac7d4";
  const windowCount = Math.max(5, Math.round(width / 3.6));
  return (
    <group>
      {/* Rear glazing, split into bays with realistic mullions. */}
      {Array.from({ length: windowCount }).map((_, index) => {
        const x = -width / 2 + 1.65 + index * ((width - 3.3) / (windowCount - 1));
        return (
          <group key={`rear-window-${level}-${index}`} position={[x, wallY, back + 0.04]}>
            <mesh>
              <boxGeometry args={[3.1, wallHeight - 0.2, 0.07]} />
              <meshPhysicalMaterial color={glass} roughness={0.18} metalness={0.28} transparent opacity={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.055, wallHeight, 0.09]} />
              <meshStandardMaterial color="#465663" roughness={0.38} metalness={0.72} />
            </mesh>
            <mesh position={[0, -0.45, 0.055]}>
              <boxGeometry args={[3.1, 0.055, 0.1]} />
              <meshStandardMaterial color="#465663" roughness={0.38} metalness={0.72} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, wallY + wallHeight / 2, back - 0.08]}>
        <boxGeometry args={[width, 0.16, 0.18]} />
        <meshStandardMaterial color="#596874" metalness={0.5} roughness={0.55} />
      </mesh>
      {/* Side walls are mostly glass; the front remains open like a Sims cutaway view. */}
      {[left, right].map((x, index) => (
        <group key={`side-wall-${level}-${index}`} position={[x, wallY, centerZ]}>
          <mesh>
            <boxGeometry args={[0.1, wallHeight, depth]} />
            <meshPhysicalMaterial color={glass} roughness={0.2} metalness={0.25} transparent opacity={0.2} />
          </mesh>
          {Array.from({ length: 4 }).map((_, post) => (
            <mesh key={`side-post-${level}-${index}-${post}`} position={[0, 0, -depth / 2 + 0.15 + post * (depth / 3.7)]}>
              <boxGeometry args={[0.14, wallHeight, 0.14]} />
              <meshStandardMaterial color="#53616b" metalness={0.62} roughness={0.38} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Structural corner columns and exposed front safety rail. */}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`column-${level}-${sx}-${sz}`} position={[sx * (width / 2 - 0.12), y + 1.38, sz < 0 ? back : frontZ + 0.02]} castShadow>
          <boxGeometry args={[0.24, wallHeight, 0.24]} />
          <meshStandardMaterial color="#53616b" metalness={0.65} roughness={0.35} />
        </mesh>
      )))}
      {[-1, 1].map((side) => (
        <mesh key={`front-rail-${level}-${side}`} position={[side * width / 4, y + 0.56, frontZ + 0.08]}>
          <boxGeometry args={[width / 2 - 0.12, 0.84, 0.045]} />
          <meshPhysicalMaterial color="#b6d4df" transparent opacity={0.22} roughness={0.15} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, y + 2.75, centerZ]}>
        <boxGeometry args={[width, 0.12, 0.14]} />
        <meshStandardMaterial color="#73818a" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Ceiling fixtures and warm downlights. */}
      {[-9, -3, 3, 9].map((x) => (
        <group key={`ceiling-light-${level}-${x}`} position={[x, y + 2.65, -3.0]}>
          <mesh>
            <boxGeometry args={[1.65, 0.07, 0.28]} />
            <meshStandardMaterial color="#f6e7c5" emissive="#ffdda1" emissiveIntensity={0.55} roughness={0.25} />
          </mesh>
          <pointLight position={[0, -0.28, 0]} intensity={0.28} distance={4.5} color="#ffe4b5" />
        </group>
      ))}
    </group>
  );
}

function DeskStation({ position, accent = "#4f83b8" }: { position: [number, number, number]; accent?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.09, 0.78]} />
        <meshStandardMaterial color="#9b7655" roughness={0.58} />
      </mesh>
      {[-0.64, 0.64].flatMap((x) => [-0.3, 0.3].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.38, z]} castShadow>
          <boxGeometry args={[0.055, 0.76, 0.055]} />
          <meshStandardMaterial color="#444e57" metalness={0.42} roughness={0.5} />
        </mesh>
      )))}
      <mesh position={[0, 1.17, -0.18]} castShadow>
        <boxGeometry args={[0.62, 0.38, 0.045]} />
        <meshStandardMaterial color="#18232e" roughness={0.3} metalness={0.32} />
      </mesh>
      <mesh position={[0, 1.17, -0.151]}>
        <boxGeometry args={[0.54, 0.29, 0.012]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.12} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.95, -0.18]}>
        <boxGeometry args={[0.12, 0.035, 0.12]} />
        <meshStandardMaterial color="#687782" metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh position={[0.03, 0.84, 0.14]}>
        <boxGeometry args={[0.42, 0.025, 0.14]} />
        <meshStandardMaterial color="#252d34" roughness={0.58} />
      </mesh>
      <group position={[0, 0, 0.72]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[0.48, 0.08, 0.46]} />
          <meshStandardMaterial color="#424f59" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.82, -0.18]} castShadow>
          <boxGeometry args={[0.48, 0.55, 0.08]} />
          <meshStandardMaterial color="#384752" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.5, 10]} />
          <meshStandardMaterial color="#46535d" metalness={0.45} />
        </mesh>
      </group>
      <mesh position={[-0.51, 0.85, -0.16]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 16]} />
        <meshStandardMaterial color="#f4f0e8" roughness={0.3} />
      </mesh>
    </group>
  );
}

function LoungeSet({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[2.3, 0.62, 0.82]} />
        <meshStandardMaterial color="#3f6370" roughness={0.83} />
      </mesh>
      <mesh position={[0, 0.76, -0.28]} castShadow>
        <boxGeometry args={[2.3, 0.92, 0.22]} />
        <meshStandardMaterial color="#315360" roughness={0.82} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <mesh key={x} position={[x, 0.38, 0]}>
          <boxGeometry args={[0.14, 0.7, 0.92]} />
          <meshStandardMaterial color="#294a56" roughness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 0.28, 1.0]} castShadow>
        <boxGeometry args={[1.65, 0.1, 0.9]} />
        <meshStandardMaterial color="#9a7658" roughness={0.53} />
      </mesh>
      {[-0.68, 0.68].flatMap((x) => [-0.32, 0.32].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.14, 1 + z]}>
          <cylinderGeometry args={[0.035, 0.035, 0.28, 10]} />
          <meshStandardMaterial color="#4a5660" metalness={0.35} />
        </mesh>
      )))}
      <mesh position={[0, 0.36, 1.02]}>
        <boxGeometry args={[0.42, 0.03, 0.38]} />
        <meshStandardMaterial color="#e8e1d6" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Planter({ position, size = 1 }: { position: [number, number, number]; size?: number }) {
  return (
    <group position={position} scale={size}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.27, 0.48, 16]} />
        <meshStandardMaterial color="#77604c" roughness={0.88} />
      </mesh>
      {[
        [0, 0.92, 0], [0.24, 0.72, 0.1], [-0.22, 0.72, 0.12],
        [0.08, 0.7, -0.22], [-0.18, 0.8, -0.16], [0.02, 1.16, 0.03],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[0.18 * index, 0, index * 0.36]} castShadow>
          <sphereGeometry args={[0.31, 10, 8]} />
          <meshStandardMaterial color={index % 2 ? "#4f8b5d" : "#689d68"} roughness={0.96} />
        </mesh>
      ))}
    </group>
  );
}

function SimCharacter({
  position,
  shirt,
  hair,
  facing = 0,
  skin = "#c98f6b",
  pants = "#344252",
  hairStyle = "short",
}: {
  position: [number, number, number];
  shirt: string;
  hair: string;
  facing?: number;
  skin?: string;
  pants?: string;
  hairStyle?: "short" | "long" | "bun";
}) {
  const root = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!root.current) return;
    const time = state.clock.elapsedTime * 1.25 + position[0] * 0.7;
    root.current.position.y = position[1] + Math.sin(time) * 0.018;
    if (leftArm.current) leftArm.current.rotation.z = Math.sin(time) * 0.035 - 0.08;
    if (rightArm.current) rightArm.current.rotation.z = -Math.sin(time) * 0.035 + 0.08;
    if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(time) * 0.018;
    if (rightLeg.current) rightLeg.current.rotation.x = -Math.sin(time) * 0.018;
  });
  return (
    <group ref={root} position={position} rotation={[0, facing, 0]}>
      <mesh position={[0, 0.11, 0]}>
        <circleGeometry args={[0.22, 20]} />
        <meshBasicMaterial color="#17212b" transparent opacity={0.2} />
      </mesh>
      {/* Legs, shoes and waist create a complete, readable Sim-style silhouette. */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <boxGeometry args={[0.31, 0.22, 0.28]} />
        <meshStandardMaterial color={pants} roughness={0.88} />
      </mesh>
      {[-1, 1].map((side) => (
        <group
          key={`leg-${side}`}
          ref={side < 0 ? leftLeg : rightLeg}
          position={[side * 0.09, 0.28, 0]}
        >
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.24, 5, 9]} />
            <meshStandardMaterial color={pants} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.27, 0.055]} castShadow>
            <boxGeometry args={[0.15, 0.09, 0.27]} />
            <meshStandardMaterial color="#202b34" roughness={0.68} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.68, 0]} castShadow>
        <capsuleGeometry args={[0.19, 0.36, 6, 12]} />
        <meshStandardMaterial color={shirt} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.91, 0.018]}>
        <boxGeometry args={[0.13, 0.12, 0.07]} />
        <meshStandardMaterial color={skin} roughness={0.88} />
      </mesh>
      {/* A small collar and lanyard add detail without making the character noisy. */}
      <mesh position={[0, 0.82, 0.184]} rotation={[0.12, 0, 0]}>
        <boxGeometry args={[0.19, 0.055, 0.035]} />
        <meshStandardMaterial color="#e8e5dc" roughness={0.7} />
      </mesh>
      <mesh position={[0.045, 0.68, 0.198]}>
        <boxGeometry args={[0.025, 0.2, 0.018]} />
        <meshStandardMaterial color="#d9b66f" metalness={0.35} roughness={0.4} />
      </mesh>
      {[-1, 1].map((side) => (
        <group
          key={`arm-${side}`}
          ref={side < 0 ? leftArm : rightArm}
          position={[side * 0.235, 0.75, 0]}
        >
          <mesh position={[side * 0.015, -0.15, 0]} rotation={[0, 0, side * -0.1]} castShadow>
            <capsuleGeometry args={[0.065, 0.26, 5, 9]} />
            <meshStandardMaterial color={shirt} roughness={0.84} />
          </mesh>
          <mesh position={[side * 0.028, -0.34, 0.018]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial color={skin} roughness={0.88} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.04, 0.015]} castShadow>
        <sphereGeometry args={[0.22, 22, 18]} />
        <meshStandardMaterial color={skin} roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.17, -0.025]} castShadow>
        <sphereGeometry args={[0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={hair} roughness={0.94} side={THREE.DoubleSide} />
      </mesh>
      {hairStyle === "long" ? (
        <mesh position={[0, 1.0, -0.13]} castShadow>
          <capsuleGeometry args={[0.12, 0.34, 5, 9]} />
          <meshStandardMaterial color={hair} roughness={0.94} />
        </mesh>
      ) : null}
      {hairStyle === "bun" ? (
        <mesh position={[0.02, 1.34, -0.08]} castShadow>
          <sphereGeometry args={[0.105, 14, 12]} />
          <meshStandardMaterial color={hair} roughness={0.94} />
        </mesh>
      ) : null}
      {[-0.075, 0.075].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.04, 0.208]}>
            <sphereGeometry args={[0.032, 12, 10]} />
            <meshBasicMaterial color="#fffaf0" />
          </mesh>
          <mesh position={[x, 1.04, 0.235]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshBasicMaterial color="#202a35" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.975, 0.219]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.035, 0.006, 5, 12, Math.PI]} />
        <meshBasicMaterial color="#704638" />
      </mesh>
    </group>
  );
}

function StairFlight({ baseY, x, startZ, direction, tread }: {
  baseY: number;
  x: number;
  startZ: number;
  direction: -1 | 1;
  tread: number;
}) {
  const count = 13;
  const rise = BUILDING_FLOOR_HEIGHT / count;
  const centerZ = startZ + direction * ((count - 1) * tread) / 2;
  return (
    <group>
      {Array.from({ length: count }).map((_, index) => {
        const z = startZ + direction * index * tread;
        return (
          <mesh key={`stair-${baseY}-${index}`} position={[x, baseY + (index + 0.5) * rise, z]} castShadow receiveShadow>
            <boxGeometry args={[1.22, (index + 1) * rise, tread + 0.015]} />
            <meshStandardMaterial color="#8c969d" roughness={0.68} metalness={0.2} />
          </mesh>
        );
      })}
      {[-0.7, 0.7].map((side) => (
        <group key={`stair-railing-${baseY}-${side}`}>
          {Array.from({ length: 5 }).map((_, index) => {
            const stepIndex = index * 3;
            const z = startZ + direction * stepIndex * tread;
            const y = baseY + (stepIndex + 0.5) * rise + 0.66;
            return (
              <mesh key={`stair-post-${index}`} position={[x + side, y, z]}>
                <boxGeometry args={[0.045, 0.86, 0.045]} />
                <meshStandardMaterial color="#65727a" metalness={0.72} roughness={0.28} />
              </mesh>
            );
          })}
          <mesh
            position={[x + side, baseY + BUILDING_FLOOR_HEIGHT / 2 + 0.67, centerZ]}
            rotation={[direction < 0 ? Math.PI / 4 : -Math.PI / 4, 0, 0]}
          >
            <boxGeometry args={[0.055, 0.06, count * tread + 0.1]} />
            <meshStandardMaterial color="#9aa8b0" metalness={0.78} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Elevator({ activeLevel }: { activeLevel: 0 | 1 | 2 }) {
  const car = useRef<THREE.Group>(null);
  const leftDoor = useRef<THREE.Mesh>(null);
  const rightDoor = useRef<THREE.Mesh>(null);
  const carY = useRef(-0.08);
  const targetY = activeLevel * BUILDING_FLOOR_HEIGHT - 0.08;
  useFrame((_, delta) => {
    carY.current = THREE.MathUtils.damp(carY.current, targetY, 1.5, delta);
    if (car.current) car.current.position.y = carY.current;
    const arrived = Math.abs(carY.current - targetY) < 0.12;
    const doorOffset = THREE.MathUtils.damp(
      leftDoor.current?.position.x ?? -0.38,
      arrived ? -0.82 : -0.42,
      3.5,
      delta,
    );
    if (leftDoor.current) leftDoor.current.position.x = doorOffset;
    if (rightDoor.current) rightDoor.current.position.x = -doorOffset;
  });
  return (
    <group position={[12.15, 0, -6.9]}>
      {/* Glass elevator shaft and steel guides. */}
      <mesh position={[0, 4.05, 0]}>
        <boxGeometry args={[2.12, 8.25, 2.08]} />
        <meshPhysicalMaterial color="#a6d8e5" transparent opacity={0.13} roughness={0.12} metalness={0.38} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`elevator-rail-${sx}-${sz}`} position={[sx * 1.04, 4.05, sz * 1.02]}>
          <boxGeometry args={[0.085, 8.3, 0.085]} />
          <meshStandardMaterial color="#87959f" metalness={0.82} roughness={0.24} />
        </mesh>
      )))}
      {LEVELS.map((level) => (
        <group key={`elevator-door-${level}`} position={[0, level * BUILDING_FLOOR_HEIGHT + 1.1, 1.06]}>
          <mesh position={[0, 0.1, -0.035]}>
            <boxGeometry args={[1.65, 2.15, 0.08]} />
            <meshStandardMaterial color="#35434f" metalness={0.74} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.1, 0.012]}>
            <boxGeometry args={[1.48, 1.98, 0.02]} />
            <meshPhysicalMaterial color="#85b9ca" transparent opacity={0.24} roughness={0.16} metalness={0.45} />
          </mesh>
          <mesh position={[1.08, 0.02, 0.05]}>
            <boxGeometry args={[0.22, 0.42, 0.08]} />
            <meshStandardMaterial color="#1d2831" roughness={0.4} />
          </mesh>
          <mesh position={[1.08, 0.12, 0.1]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color={activeLevel === level ? "#4ade80" : "#94a3b8"} emissive={activeLevel === level ? "#4ade80" : "#000000"} emissiveIntensity={activeLevel === level ? 0.5 : 0} />
          </mesh>
        </group>
      ))}
      <group ref={car} position={[0, 0.18, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[1.72, 0.16, 1.72]} />
          <meshStandardMaterial color="#687984" metalness={0.68} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.15, -0.78]}>
          <boxGeometry args={[1.72, 2.1, 0.08]} />
          <meshStandardMaterial color="#657680" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[-0.84, 1.15, 0]}>
          <boxGeometry args={[0.07, 2.1, 1.65]} />
          <meshStandardMaterial color="#82939d" metalness={0.62} roughness={0.3} />
        </mesh>
        <mesh position={[0.84, 1.15, 0]}>
          <boxGeometry args={[0.07, 2.1, 1.65]} />
          <meshStandardMaterial color="#82939d" metalness={0.62} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.19, 0]}>
          <boxGeometry args={[1.72, 0.07, 1.72]} />
          <meshStandardMaterial color="#dfe8ed" emissive="#f5fbff" emissiveIntensity={0.35} />
        </mesh>
        <mesh ref={leftDoor} position={[-0.42, 1.15, 0.81]}>
          <boxGeometry args={[0.82, 2.1, 0.075]} />
          <meshStandardMaterial color="#82939d" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh ref={rightDoor} position={[0.42, 1.15, 0.81]}>
          <boxGeometry args={[0.82, 2.1, 0.075]} />
          <meshStandardMaterial color="#82939d" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function UpperFloorFurniture({ level }: { level: 1 | 2 }) {
  const y = level * BUILDING_FLOOR_HEIGHT + 0.04;
  if (level === 1) {
    return (
      <group>
        <DeskStation position={[-7.8, y, -3.3]} accent="#5ba3d7" />
        <DeskStation position={[-4.8, y, -3.3]} accent="#68b58b" />
        <DeskStation position={[-1.8, y, -3.3]} accent="#d8a65c" />
        <DeskStation position={[-7.8, y, -4.9]} accent="#9276d4" />
        <DeskStation position={[-4.8, y, -4.9]} accent="#5ba3d7" />
        <DeskStation position={[-1.8, y, -4.9]} accent="#68b58b" />
        <DeskStation position={[3.6, y, -3.3]} accent="#5ba3d7" />
        <DeskStation position={[6.6, y, -3.3]} accent="#68b58b" />
        <DeskStation position={[3.6, y, -4.9]} accent="#d8a65c" />
        <DeskStation position={[6.6, y, -4.9]} accent="#9276d4" />
        <mesh position={[0.5, y + 1.65, -8.18]} castShadow>
          <boxGeometry args={[7.4, 1.32, 0.12]} />
          <meshStandardMaterial color="#334c5b" roughness={0.72} />
        </mesh>
        <mesh position={[0.5, y + 1.65, -8.105]}>
          <boxGeometry args={[7.12, 1.08, 0.025]} />
          <meshStandardMaterial color="#163846" emissive="#102c39" emissiveIntensity={0.2} roughness={0.35} />
        </mesh>
        <Text position={[0.5, y + 1.65, -8.08]} fontSize={0.3} color="#d9f0ff" anchorX="center">OPERATIONS / PROJECT BOARD</Text>
        <Planter position={[-13.2, y, -3.0]} />
        <Planter position={[10.8, y, -3.0]} />
        <SimCharacter position={[-10.4, y, -3.5]} shirt="#477d9c" hair="#30231d" facing={0.18} skin="#9f674b" hairStyle="short" />
        <SimCharacter position={[1.6, y, -3.8]} shirt="#b77755" hair="#211b19" facing={-0.16} skin="#e0b18e" hairStyle="bun" />
        <SimCharacter position={[9.2, y, -4.7]} shirt="#5d8c66" hair="#4a3020" facing={Math.PI} skin="#c98f6b" hairStyle="long" />
      </group>
    );
  }
  return (
    <group>
      {/* Executive / collaboration suite. */}
      <mesh position={[-6.7, y + 1.25, -6.9]}>
        <boxGeometry args={[0.12, 2.5, 2.1]} />
        <meshPhysicalMaterial color="#a5cbd8" transparent opacity={0.22} metalness={0.2} roughness={0.15} />
      </mesh>
      <mesh position={[-4.0, y + 2.48, -6.9]}>
        <boxGeometry args={[5.3, 0.12, 0.14]} />
        <meshStandardMaterial color="#647783" metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position={[-9.0, y + 0.075, -6.8]} receiveShadow>
        <boxGeometry args={[4.4, 0.055, 2.55]} />
        <meshStandardMaterial color="#44545e" roughness={0.92} />
      </mesh>
      <mesh position={[-9.0, y + 1.3, -8.0]}>
        <boxGeometry args={[3.0, 0.7, 0.08]} />
        <meshStandardMaterial color="#15232d" roughness={0.32} />
      </mesh>
      <mesh position={[-9.0, y + 1.3, -7.94]}>
        <boxGeometry args={[2.8, 0.52, 0.02]} />
        <meshStandardMaterial color="#1d4c62" emissive="#1d4c62" emissiveIntensity={0.25} />
      </mesh>
      <Text position={[-9.0, y + 1.31, -7.91]} fontSize={0.22} color="#d7f4ff" anchorX="center">CLAW3D / HQ</Text>
      {[-10.15, -7.85].flatMap((x) => [-6.0, -7.5].map((z) => (
        <mesh key={`conference-chair-${x}-${z}`} position={[x, y + 0.48, z]} rotation={[0, z < -7 ? Math.PI : 0, 0]}>
          <boxGeometry args={[0.58, 0.12, 0.58]} />
          <meshStandardMaterial color="#334b5c" roughness={0.8} />
        </mesh>
      )))}
      <mesh position={[-9.0, y + 0.9, -6.6]} castShadow>
        <boxGeometry args={[3.8, 0.1, 1.5]} />
        <meshStandardMaterial color="#87694e" roughness={0.52} />
      </mesh>
      <mesh position={[2.5, y + 0.95, -6.5]} castShadow>
        <boxGeometry args={[3.6, 0.12, 1.5]} />
        <meshStandardMaterial color="#9a7658" roughness={0.56} />
      </mesh>
      <mesh position={[2.5, y + 1.58, -7.0]}>
        <boxGeometry args={[2.2, 0.9, 0.08]} />
        <meshStandardMaterial color="#14212b" roughness={0.28} />
      </mesh>
      <LoungeSet position={[8.2, y, -6.9]} />
      <Planter position={[-12.0, y, -6.1]} size={1.1} />
      <Planter position={[10.2, y, -8.12]} size={1.1} />
      <SimCharacter position={[-4.6, y, -6.1]} shirt="#3f7896" hair="#251d1b" facing={0.2} skin="#e0b18e" hairStyle="short" />
      <SimCharacter position={[0.2, y, -7.3]} shirt="#b87958" hair="#33231c" facing={Math.PI * 0.8} skin="#9f674b" hairStyle="bun" />
      <SimCharacter position={[10.7, y, -6.5]} shirt="#688a63" hair="#3b281f" facing={Math.PI} skin="#c98f6b" hairStyle="long" />
    </group>
  );
}

export const ThreeStoreyOfficeBuilding = memo(function ThreeStoreyOfficeBuilding({
  activeLevel = 0,
}: {
  activeLevel?: 0 | 1 | 2;
}) {
  const [centerX, , centerZ] = toWorld(LOCAL_OFFICE_CANVAS_WIDTH / 2, LOCAL_OFFICE_CANVAS_HEIGHT / 2);
  return (
    <group position={[centerX, 0, centerZ]}>
      {LEVELS.map((level) => {
        const width = level === 2 ? TOP_FLOOR_WIDTH : BUILDING_WIDTH;
        const frontZ = level === 2 ? TOP_FLOOR_FRONT_Z : level === 1 ? SECOND_FLOOR_FRONT_Z : FRONT_Z;
        return (
          <group key={`level-${level}`}>
            {level > 0 ? (
              <FloorSlab
                level={level}
                label={level === 1 ? "OPERATIONS" : "LEADERSHIP"}
                tone={level === 1 ? "#9aa9ad" : "#b9aa92"}
                width={width}
                backZ={BACK_Z}
                frontZ={frontZ}
              />
            ) : null}
            {level > 0 ? <StoreyShell level={level} width={width} frontZ={frontZ} /> : null}
            {level > 0 ? <UpperFloorFurniture level={level as 1 | 2} /> : null}
          </group>
        );
      })}
      <StoreyShell level={0} />
      <Text position={[-BUILDING_WIDTH / 2 + 0.55, 0.22, FRONT_Z + 0.22]} fontSize={0.28} color="#e2e8f0" anchorX="left" anchorY="middle" outlineWidth={0.012} outlineColor="#1e293b">01  /  RECEPTION</Text>
      <StairFlight baseY={0} x={-11.45} startZ={FRONT_Z - 0.2} direction={-1} tread={0.35} />
      <StairFlight baseY={BUILDING_FLOOR_HEIGHT} x={-11.45} startZ={SECOND_FLOOR_FRONT_Z} direction={-1} tread={0.25} />
      <Elevator activeLevel={activeLevel} />
      {LEVELS.map((level) => {
        const width = level === 2 ? TOP_FLOOR_WIDTH : BUILDING_WIDTH;
        const frontZ = level === 2 ? TOP_FLOOR_FRONT_Z : level === 1 ? SECOND_FLOOR_FRONT_Z : FRONT_Z;
        return (
          <mesh key={`active-floor-edge-${level}`} position={[0, level * BUILDING_FLOOR_HEIGHT + 0.12, frontZ + 0.23]}>
            <boxGeometry args={[width - 0.4, 0.045, 0.12]} />
            <meshStandardMaterial
              color={activeLevel === level ? "#50d7e8" : "#53616b"}
              emissive={activeLevel === level ? "#24a9c0" : "#000000"}
              emissiveIntensity={activeLevel === level ? 0.7 : 0}
              metalness={0.62}
              roughness={0.3}
            />
          </mesh>
        );
      })}
      {/* Exterior structure: vertical fins, illuminated crown sign, and rooftop canopy. */}
      {[-14.9, -10.0, -5.0, 0, 5.0, 10.0, 14.9].map((x) => (
        <mesh key={`facade-fin-${x}`} position={[x, 4.82, FRONT_Z + 0.28]}>
          <boxGeometry args={[0.11, 9.6, 0.12]} />
          <meshStandardMaterial color="#53616b" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, 9.58, BACK_Z + 0.75]} castShadow>
        <boxGeometry args={[TOP_FLOOR_WIDTH, 0.22, 1.5]} />
        <meshStandardMaterial color="#3d4d58" metalness={0.52} roughness={0.4} />
      </mesh>
      <mesh position={[0, 9.74, BACK_Z + 0.75]}>
        <boxGeometry args={[TOP_FLOOR_WIDTH - 0.7, 0.08, 1.2]} />
        <meshPhysicalMaterial color="#9ec8d5" transparent opacity={0.28} roughness={0.18} metalness={0.3} />
      </mesh>
      <Text position={[0, 8.85, TOP_FLOOR_FRONT_Z + 0.38]} fontSize={0.72} color="#e8f5fb" anchorX="center" outlineWidth={0.035} outlineColor="#10212c">CLAW3D  •  HEADQUARTERS</Text>
      <Text position={[0, 8.28, TOP_FLOOR_FRONT_Z + 0.4]} fontSize={0.22} color="#a8c2cd" anchorX="center" letterSpacing={0.12}>THINK  /  BUILD  /  CONNECT</Text>
      <pointLight position={[0, 8.2, TOP_FLOOR_FRONT_Z + 0.75]} intensity={0.7} distance={12} color="#9cdfff" />
      <Planter position={[-14.2, 0.02, FRONT_Z - 0.1]} size={1.05} />
      <Planter position={[14.2, 0.02, FRONT_Z - 0.1]} size={1.05} />
    </group>
  );
});
