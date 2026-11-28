"use client";

import { memo } from "react";
import { Text } from "@react-three/drei";
import {
  CANVAS_W,
  SCALE,
} from "@/features/retro-office/core/constants";
import {
  LOCAL_OFFICE_CANVAS_HEIGHT,
  LOCAL_OFFICE_CANVAS_WIDTH,
} from "@/features/retro-office/core/district";
import { toWorld } from "@/features/retro-office/core/geometry";

/** World Y offset where floor 2 sits (above floor 1 ceiling) */
export const FLOOR2_WORLD_Y = 2.2;

/**
 * Full second-floor structure:
 * - Floor plane
 * - Glass perimeter walls  
 * - Glass railing along open side
 * - Staircase (box steps) connecting floor 1 ↔ floor 2
 * - Ceiling light strip fixtures
 * - Department zone rugs
 * - Open-plan work area indicators
 */
export const Floor2Structure = memo(function Floor2Structure() {
  const officeW = LOCAL_OFFICE_CANVAS_WIDTH * SCALE;
  const officeH = LOCAL_OFFICE_CANVAS_HEIGHT * SCALE;
  const [cx, , cz] = toWorld(LOCAL_OFFICE_CANVAS_WIDTH / 2, LOCAL_OFFICE_CANVAS_HEIGHT / 2);

  const y2 = FLOOR2_WORLD_Y; // floor surface Y of floor 2
  const wallH = 1.42; // wall height for floor 2
  const wallColor = "#1a1f2e";
  const wallEmissive = "#0d1019";
  const glassColor = "#a8ccf8";
  const glassOpacity = 0.22;
  const frameColor = "#1a2a4a";

  // Perimeter edges
  const northZ = cz - officeH / 2;
  const southZ = cz + officeH / 2;
  const westX = cx - officeW / 2;
  const eastX = cx + officeW / 2;

  // Staircase position (canvas x:820, y:980 → near south-east corner of floor 1)
  const [stairX, , stairZ] = toWorld(820, 980);
  const stairW = 1.2; // staircase width in world units
  const stairD = 2.0; // staircase depth
  const stepCount = 10;
  const stepH = y2 / stepCount;
  const stepD = stairD / stepCount;

  // Open-plan zone on floor 2 (marketing / research pods)
  const [pod2X, , pod2Z] = toWorld(600, 400);
  // CEO / exec zone on floor 2
  const [exec2X, , exec2Z] = toWorld(1200, 700);
  // Meeting lounge on floor 2
  const [lounge2X, , lounge2Z] = toWorld(300, 750);

  return (
    <group>
      {/* ── FLOOR 2 MAIN FLOOR PLANE ── */}
      <mesh position={[cx, y2 - 0.015, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[officeW, officeH, 20, 12]} />
        <meshStandardMaterial color="#e8dcc8" roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Floor 2 tile grid — horizontal lines */}
      {Array.from({ length: 24 }).map((_, i) => {
        const z = cz - officeH / 2 + (i + 1) * (officeH / 24);
        return (
          <mesh key={`f2-hline-${i}`} position={[cx, y2 + 0.001, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[officeW, 0.006]} />
            <meshBasicMaterial color="#c8bfae" transparent opacity={0.3} />
          </mesh>
        );
      })}
      {/* Floor 2 tile grid — vertical lines */}
      {Array.from({ length: 18 }).map((_, i) => {
        const x = cx - officeW / 2 + (i + 1) * (officeW / 18);
        return (
          <mesh key={`f2-vline-${i}`} position={[x, y2 + 0.001, cz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.006, officeH]} />
            <meshBasicMaterial color="#c8bfae" transparent opacity={0.3} />
          </mesh>
        );
      })}

      {/* ── FLOOR 2 GLASS PERIMETER WALLS ── */}
      {/* North wall – solid dark panel (back wall, faces exterior) */}
      <mesh position={[cx, y2 + wallH / 2, northZ]} receiveShadow castShadow>
        <boxGeometry args={[officeW, wallH, 0.14]} />
        <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={0.85} />
      </mesh>
      {/* Blue neon strip on north wall floor 2 */}
      <mesh position={[cx, y2 + wallH * 0.3, northZ + 0.075]}>
        <boxGeometry args={[officeW * 0.85, 0.055, 0.015]} />
        <meshStandardMaterial color="#1e4fff" emissive="#1e4fff" emissiveIntensity={1.4} roughness={0.1} />
      </mesh>

      {/* South wall — glass (open side, overlooks floor 1) */}
      <mesh position={[cx, y2 + wallH / 2, southZ]} castShadow>
        <boxGeometry args={[officeW, wallH, 0.025]} />
        <meshStandardMaterial color={glassColor} roughness={0.05} metalness={0.1} transparent opacity={glassOpacity} />
      </mesh>
      <mesh position={[cx, y2 + wallH, southZ]}>
        <boxGeometry args={[officeW, 0.045, 0.045]} />
        <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
      </mesh>

      {/* West wall — glass */}
      <mesh position={[westX, y2 + wallH / 2, cz]} receiveShadow castShadow>
        <boxGeometry args={[0.14, wallH, officeH]} />
        <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={0.85} />
      </mesh>
      {/* Blue edge on west wall */}
      <mesh position={[westX + 0.075, y2 + wallH * 0.35, cz]}>
        <boxGeometry args={[0.016, 0.06, officeH * 0.9]} />
        <meshStandardMaterial color="#1e4fff" emissive="#1e4fff" emissiveIntensity={1.2} roughness={0.1} />
      </mesh>

      {/* East wall — glass */}
      <mesh position={[eastX, y2 + wallH / 2, cz]} receiveShadow castShadow>
        <boxGeometry args={[0.14, wallH, officeH]} />
        <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={0.85} />
      </mesh>

      {/* Rim beams for floor 2 (architectural top cap) */}
      {[
        { pos: [cx, y2 + wallH + 0.03, northZ] as [number,number,number], size: [officeW + 0.16, 0.06, 0.18] as [number,number,number] },
        { pos: [cx, y2 + wallH + 0.03, southZ] as [number,number,number], size: [officeW + 0.16, 0.06, 0.18] as [number,number,number] },
        { pos: [westX, y2 + wallH + 0.03, cz] as [number,number,number], size: [0.18, 0.06, officeH + 0.16] as [number,number,number] },
        { pos: [eastX, y2 + wallH + 0.03, cz] as [number,number,number], size: [0.18, 0.06, officeH + 0.16] as [number,number,number] },
      ].map(({ pos, size }, i) => (
        <mesh key={`f2-rim-${i}`} position={pos}>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}

      {/* ── GLASS RAILING along staircase opening (south edge of floor 2) ── */}
      {/* Railing posts */}
      {Array.from({ length: 12 }).map((_, i) => {
        const railX = westX + (i + 0.5) * (officeW / 12);
        return (
          <group key={`f2-rail-post-${i}`}>
            <mesh position={[railX, y2 + 0.56, southZ - 0.08]}>
              <boxGeometry args={[0.025, 1.12, 0.025]} />
              <meshStandardMaterial color="#c0c8d8" roughness={0.3} metalness={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* Railing top bar */}
      <mesh position={[cx, y2 + 1.08, southZ - 0.08]}>
        <boxGeometry args={[officeW, 0.04, 0.04]} />
        <meshStandardMaterial color="#c0c8d8" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Glass infill on railing */}
      <mesh position={[cx, y2 + 0.6, southZ - 0.08]}>
        <boxGeometry args={[officeW - 0.1, 0.9, 0.012]} />
        <meshStandardMaterial color={glassColor} roughness={0.05} metalness={0.1} transparent opacity={0.18} />
      </mesh>

      {/* ── STAIRCASE (box steps from floor 1 y=0 → floor 2 y=FLOOR2_WORLD_Y) ── */}
      {Array.from({ length: stepCount }).map((_, i) => {
        const stepY = (i + 0.5) * stepH;
        const stepZOffset = -stairD / 2 + (i + 0.5) * stepD;
        return (
          <mesh key={`stair-step-${i}`} position={[stairX, stepY, stairZ + stepZOffset]} castShadow receiveShadow>
            <boxGeometry args={[stairW, stepH, stepD]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#d8d0c0" : "#c8c0b0"}
              roughness={0.72}
              metalness={0.06}
            />
          </mesh>
        );
      })}
      {/* Stair side walls */}
      {[stairX - stairW / 2 - 0.06, stairX + stairW / 2 + 0.06].map((sx, i) => (
        <mesh key={`stair-side-${i}`} position={[sx, y2 / 2, stairZ]} castShadow>
          <boxGeometry args={[0.09, y2, stairD]} />
          <meshStandardMaterial color="#2a3040" roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      {/* Stair handrail posts */}
      {Array.from({ length: 5 }).map((_, i) => {
        const pz = stairZ - stairD / 2 + (i + 0.5) * (stairD / 5);
        const py = ((i + 0.5) / 5) * y2;
        return (
          <group key={`stair-hrail-${i}`}>
            <mesh position={[stairX - stairW / 2 - 0.06, py + 0.5, pz]}>
              <cylinderGeometry args={[0.018, 0.018, 1.0, 8]} />
              <meshStandardMaterial color="#c0c8d8" roughness={0.3} metalness={0.7} />
            </mesh>
            <mesh position={[stairX + stairW / 2 + 0.06, py + 0.5, pz]}>
              <cylinderGeometry args={[0.018, 0.018, 1.0, 8]} />
              <meshStandardMaterial color="#c0c8d8" roughness={0.3} metalness={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* Stair handrail top bars */}
      {[stairX - stairW / 2 - 0.06, stairX + stairW / 2 + 0.06].map((sx, i) => (
        <mesh key={`stair-topbar-${i}`} position={[sx, y2 * 0.55 + 0.5, stairZ]} rotation={[Math.atan2(y2, stairD) * (i === 0 ? 1 : 1), 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, Math.sqrt(stairD * stairD + y2 * y2) + 0.2, 8]} />
          <meshStandardMaterial color="#c0c8d8" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}

      {/* ── FLOOR 2 CEILING RECESSED LIGHTS (25 fixtures) ── */}
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 5 }).map((_, col) => {
          const lx = cx - officeW * 0.4 + col * (officeW * 0.8 / 4);
          const lz = cz - officeH * 0.4 + row * (officeH * 0.8 / 4);
          return (
            <group key={`f2-light-${row}-${col}`} position={[lx, y2 + wallH - 0.01, lz]}>
              <mesh>
                <circleGeometry args={[0.08, 12]} />
                <meshStandardMaterial color="#fffaee" emissive="#ffe8cc" emissiveIntensity={0.9} roughness={1} />
              </mesh>
              <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
                <meshStandardMaterial color="#2a2f3e" roughness={0.5} metalness={0.4} />
              </mesh>
            </group>
          );
        })
      )}

      {/* ── FLOOR 2 ZONE RUGS ── */}
      {/* Open-plan work pods rug */}
      <mesh position={[pod2X, y2 + 0.002, pod2Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.0, 5.5]} />
        <meshStandardMaterial color="#d0cbc0" roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Executive zone rug */}
      <mesh position={[exec2X, y2 + 0.002, exec2Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 3.4]} />
        <meshStandardMaterial color="#1b263b" roughness={0.88} metalness={0.05} />
      </mesh>
      {/* Lounge rug */}
      <mesh position={[lounge2X, y2 + 0.002, lounge2Z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.0, 3.2]} />
        <meshStandardMaterial color="#414859" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* ── FLOOR 2 GLASS MEETING ROOM (small, north-east corner) ── */}
      {(() => {
        const [mrWestX, , mrNorthZ] = toWorld(1100, 80);
        const [mrEastX, , mrSouthZ] = toWorld(1500, 400);
        const mrCX = (mrWestX + mrEastX) / 2;
        const mrCZ = (mrNorthZ + mrSouthZ) / 2;
        const mrW = Math.abs(mrEastX - mrWestX);
        const mrH = Math.abs(mrSouthZ - mrNorthZ);
        const mGlass = { color: "#a8ccf8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 };
        const mH = 1.1;
        const doorGap = 0.5;
        return (
          <>
            {/* North wall */}
            <mesh position={[mrCX, y2 + mH / 2, mrNorthZ]}>
              <boxGeometry args={[mrW, mH, 0.025]} />
              <meshStandardMaterial {...mGlass} />
            </mesh>
            {/* South wall with door */}
            <mesh position={[mrCX - mrW / 4 - doorGap / 4, y2 + mH / 2, mrSouthZ]}>
              <boxGeometry args={[mrW / 2 - doorGap / 2, mH, 0.025]} />
              <meshStandardMaterial {...mGlass} />
            </mesh>
            <mesh position={[mrCX + mrW / 4 + doorGap / 4, y2 + mH / 2, mrSouthZ]}>
              <boxGeometry args={[mrW / 2 - doorGap / 2, mH, 0.025]} />
              <meshStandardMaterial {...mGlass} />
            </mesh>
            {/* West + East walls */}
            <mesh position={[mrWestX, y2 + mH / 2, mrCZ]}>
              <boxGeometry args={[0.025, mH, mrH]} />
              <meshStandardMaterial {...mGlass} />
            </mesh>
            <mesh position={[mrEastX, y2 + mH / 2, mrCZ]}>
              <boxGeometry args={[0.025, mH, mrH]} />
              <meshStandardMaterial {...mGlass} />
            </mesh>
            {/* Frame bars */}
            {[
              [mrCX, y2 + mH, mrNorthZ, mrW, 0.045, 0.045],
              [mrCX, y2 + mH, mrSouthZ, mrW, 0.045, 0.045],
              [mrWestX, y2 + mH, mrCZ, 0.045, 0.045, mrH],
              [mrEastX, y2 + mH, mrCZ, 0.045, 0.045, mrH],
            ].map(([px, py, pz, bw, bh, bd], i) => (
              <mesh key={`f2-mr-frame-${i}`} position={[px as number, py as number, pz as number]}>
                <boxGeometry args={[bw as number, bh as number, bd as number]} />
                <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
              </mesh>
            ))}
            {/* Meeting room carpet */}
            <mesh position={[mrCX, y2 + 0.002, mrCZ]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[mrW - 0.1, mrH - 0.1]} />
              <meshStandardMaterial color="#2c3548" roughness={0.85} metalness={0.05} />
            </mesh>
          </>
        );
      })()}

      {/* ── FLOOR 2 SIGN ── */}
      <Text
        position={[cx - officeW * 0.3, y2 + wallH * 0.56, northZ + 0.11]}
        fontSize={0.22}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font={undefined}
      >
        LANTAI 2 — OPERATIONS
      </Text>
      <Text
        position={[cx - officeW * 0.3, y2 + wallH * 0.36, northZ + 0.11]}
        fontSize={0.085}
        color="#60a5fa"
        anchorX="center"
        anchorY="middle"
        font={undefined}
      >
        RESEARCH · STRATEGY · EXECUTIVE
      </Text>

      {/* ── INTER-FLOOR AMBIENT LIGHTING ── */}
      {/* Warm point light at top of staircase */}
      <pointLight
        position={[stairX, y2 + 0.5, stairZ]}
        intensity={0.8}
        color="#ffe4b0"
        distance={4}
        decay={2}
      />
      {/* Cool fill for floor 2 */}
      <pointLight
        position={[cx, y2 + 1.0, cz]}
        intensity={0.6}
        color="#8ab0ff"
        distance={officeW * 0.9}
        decay={2}
      />
    </group>
  );
});
