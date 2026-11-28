"use client";

import { Text } from "@react-three/drei";
import { memo, type ReactNode } from "react";
import {
  CANVAS_H,
  CANVAS_W,
  EAST_WING_ROOM_HEIGHT,
  EAST_WING_ROOM_TOP_Y,
  GYM_ROOM_WIDTH,
  GYM_ROOM_X,
  QA_LAB_WIDTH,
  QA_LAB_X,
  SCALE,
} from "@/features/retro-office/core/constants";
import {
  CITY_PATH_ZONE,
  LOCAL_OFFICE_CANVAS_HEIGHT,
  LOCAL_OFFICE_CANVAS_WIDTH,
  REMOTE_OFFICE_ZONE,
} from "@/features/retro-office/core/district";
import { toWorld } from "@/features/retro-office/core/geometry";

function FramedPicture({
  position,
  rotY = 0,
  w = 0.52,
  h = 0.38,
  frameColor = "#1c1008",
  bgColor = "#f0ece0",
  art,
}: {
  position: [number, number, number];
  rotY?: number;
  w?: number;
  h?: number;
  frameColor?: string;
  bgColor?: string;
  art: ReactNode;
}) {
  const frameDepth = 0.028;
  const inset = 0.038;
  const artZ = frameDepth / 2 + 0.007;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh>
        <boxGeometry args={[w, h, frameDepth]} />
        <meshStandardMaterial
          color={frameColor}
          roughness={0.75}
          metalness={0.18}
        />
      </mesh>
      <mesh position={[0, 0, frameDepth / 2 + 0.003]}>
        <boxGeometry args={[w - inset * 2, h - inset * 2, 0.005]} />
        <meshStandardMaterial color={bgColor} roughness={0.95} metalness={0} />
      </mesh>
      <group position={[0, 0, artZ]}>{art}</group>
    </group>
  );
}

function UsaFlagArt() {
  const flagWidth = 0.52;
  const flagHeight = 0.3;
  const stripeHeight = flagHeight / 13;
  const cantonWidth = flagWidth * 0.4;
  const cantonHeight = stripeHeight * 7;

  return (
    <>
      {Array.from({ length: 13 }).map((_, index) => (
        <mesh
          key={`usa-stripe-${index}`}
          position={[0, flagHeight / 2 - stripeHeight / 2 - index * stripeHeight, 0]}
        >
          <planeGeometry args={[flagWidth, stripeHeight]} />
          <meshBasicMaterial
            color={index % 2 === 0 ? "#b22234" : "#ffffff"}
            side={2}
          />
        </mesh>
      ))}
      <mesh
        position={[
          -flagWidth / 2 + cantonWidth / 2,
          flagHeight / 2 - cantonHeight / 2,
          0.001,
        ]}
      >
        <planeGeometry args={[cantonWidth, cantonHeight]} />
        <meshBasicMaterial color="#3c3b6e" side={2} />
      </mesh>
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 6 }).map((__, column) => (
          <mesh
            key={`usa-star-${row}-${column}`}
            position={[
              -flagWidth / 2 + 0.04 + column * 0.025,
              flagHeight / 2 - 0.03 - row * 0.035,
              0.002,
            ]}
          >
            <circleGeometry args={[0.0045, 6]} />
            <meshBasicMaterial color="#ffffff" side={2} />
          </mesh>
        )),
      )}
    </>
  );
}

function BrazilFlagArt() {
  return (
    <>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[0.52, 0.3]} />
        <meshBasicMaterial color="#009b3a" side={2} />
      </mesh>
      <mesh position={[0, 0, 0.001]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.25, 0.25]} />
        <meshBasicMaterial color="#ffdf00" side={2} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[0.068, 28]} />
        <meshBasicMaterial color="#002776" side={2} />
      </mesh>
      <mesh position={[0, 0.004, 0.003]} rotation={[0, 0, -0.22]}>
        <planeGeometry args={[0.19, 0.026]} />
        <meshBasicMaterial color="#ffffff" side={2} />
      </mesh>
    </>
  );
}

function OfficeFlagPole({
  position,
  rotY = 0,
  art,
}: {
  position: [number, number, number];
  rotY?: number;
  art: ReactNode;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.16, 18]} />
        <meshStandardMaterial color="#3a3229" roughness={0.94} metalness={0.08} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.024, 0.03, 2.48, 14]} />
        <meshStandardMaterial color="#c4c9d1" roughness={0.32} metalness={0.88} />
      </mesh>
      <mesh position={[0, 2.6, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#d4af37" roughness={0.28} metalness={0.92} />
      </mesh>
      <mesh position={[0.3, 2.34, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.62, 10]} />
        <meshStandardMaterial color="#c4c9d1" roughness={0.32} metalness={0.88} />
      </mesh>
      <group position={[0.42, 2.16, 0.02]} scale={[1.9, 1.9, 1.9]}>
        {art}
      </group>
    </group>
  );
}

export const FloorAndWalls = memo(function FloorAndWalls({
  showRemoteOffice = true,
}: {
  showRemoteOffice?: boolean;
}) {
  const districtWidth = CANVAS_W * SCALE;
  const districtHeight = CANVAS_H * SCALE;
  const localOfficeWidth = LOCAL_OFFICE_CANVAS_WIDTH * SCALE;
  const localOfficeHeight = LOCAL_OFFICE_CANVAS_HEIGHT * SCALE;
  const [districtCenterX, , districtCenterZ] = toWorld(CANVAS_W / 2, CANVAS_H / 2);
  const [localOfficeCenterX, , localOfficeCenterZ] = toWorld(
    LOCAL_OFFICE_CANVAS_WIDTH / 2,
    LOCAL_OFFICE_CANVAS_HEIGHT / 2,
  );
  const [gymZoneCenterX, , roomZoneCenterZ] = toWorld(
    GYM_ROOM_X + GYM_ROOM_WIDTH / 2,
    EAST_WING_ROOM_TOP_Y + EAST_WING_ROOM_HEIGHT / 2,
  );
  const [qaZoneCenterX] = toWorld(
    QA_LAB_X + QA_LAB_WIDTH / 2,
    EAST_WING_ROOM_TOP_Y + EAST_WING_ROOM_HEIGHT / 2,
  );
  const [pathCenterX, , pathCenterZ] = toWorld(
    (CITY_PATH_ZONE.minX + CITY_PATH_ZONE.maxX) / 2,
    (CITY_PATH_ZONE.minY + CITY_PATH_ZONE.maxY) / 2,
  );
  const [, , remoteOfficeCenterZ] = toWorld(
    (REMOTE_OFFICE_ZONE.minX + REMOTE_OFFICE_ZONE.maxX) / 2,
    (REMOTE_OFFICE_ZONE.minY + REMOTE_OFFICE_ZONE.maxY) / 2,
  );
  const gymZoneWidth = Math.max(0, GYM_ROOM_WIDTH * SCALE);
  const qaZoneWidth = Math.max(0, QA_LAB_WIDTH * SCALE);
  const roomZoneHeight = EAST_WING_ROOM_HEIGHT * SCALE;
  const roomFloorInset = 0.08;
  const roomZoneFloorHeight = Math.max(0, roomZoneHeight - roomFloorInset * 2);
  const gymZoneFloorWidth = Math.max(0, gymZoneWidth - roomFloorInset * 2);
  const qaZoneFloorWidth = Math.max(0, qaZoneWidth - roomFloorInset * 2);
  const qaZoneStripeHeight = roomZoneFloorHeight * 0.86;
  const qaZoneStripeWidth = qaZoneFloorWidth * 0.92;
  const remoteOfficeOffsetZ = remoteOfficeCenterZ - localOfficeCenterZ;
  const localNorthWallZ = localOfficeCenterZ - localOfficeHeight / 2;
  const localSouthWallZ = localOfficeCenterZ + localOfficeHeight / 2;
  const localWestWallX = localOfficeCenterX - localOfficeWidth / 2;
  const localEastWallX = localOfficeCenterX + localOfficeWidth / 2;
  const groundCenterX = showRemoteOffice ? districtCenterX : localOfficeCenterX;
  const groundCenterZ = showRemoteOffice ? districtCenterZ : localOfficeCenterZ;
  const groundWidth = showRemoteOffice ? districtWidth : localOfficeWidth;
  const groundHeight = showRemoteOffice ? districtHeight : localOfficeHeight;

  return (
    <group>
      <mesh
        position={[groundCenterX, -0.015, groundCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[groundWidth, groundHeight, 24, 14]} />
        <meshStandardMaterial color="#263238" roughness={0.98} metalness={0.02} />
      </mesh>

      <mesh
        position={[groundCenterX, -0.012, groundCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[groundWidth * 0.95, groundHeight * 0.9]} />
        <meshStandardMaterial color="#1b232a" roughness={0.96} metalness={0.04} />
      </mesh>

      {/* ── MAIN OFFICE FLOOR: warm honey-oak hardwood (matches reference image) ── */}
      <mesh
        position={[localOfficeCenterX, 0, localOfficeCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[localOfficeWidth, localOfficeHeight, 22, 14]} />
        <meshStandardMaterial color="#c8956a" roughness={0.42} metalness={0.04} />
      </mesh>
      {/* Wood plank grain lines (horizontal, running east-west) */}
      {Array.from({ length: 32 }).map((_, i) => {
        const z = localNorthWallZ + (i + 0.5) * (localOfficeHeight / 32);
        return (
          <mesh key={`main-plank-h-${i}`} position={[localOfficeCenterX, 0.001, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[localOfficeWidth, 0.009]} />
            <meshBasicMaterial color="#a06840" transparent opacity={0.32} />
          </mesh>
        );
      })}
      {/* White marble walkway strip (center aisle running north-south) */}
      {(() => {
        const [aisleW] = toWorld(820, 0);
        const [aisleE] = toWorld(1000, 0);
        const aisleCX = (aisleW + aisleE) / 2;
        const aisleWidth = Math.abs(aisleE - aisleW);
        return (
          <>
            <mesh position={[aisleCX, 0.002, localOfficeCenterZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[aisleWidth, localOfficeHeight]} />
              <meshStandardMaterial color="#f0ece6" roughness={0.28} metalness={0.1} />
            </mesh>
            {/* Marble tile lines */}
            {Array.from({ length: 18 }).map((_, i) => {
              const mz = localNorthWallZ + (i + 0.5) * (localOfficeHeight / 18);
              return (
                <mesh key={`marble-line-${i}`} position={[aisleCX, 0.003, mz]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[aisleWidth, 0.007]} />
                  <meshBasicMaterial color="#d8d4cc" transparent opacity={0.5} />
                </mesh>
              );
            })}
          </>
        );
      })()}

      {showRemoteOffice ? (
        <>
          <mesh
            position={[localOfficeCenterX, 0, localOfficeCenterZ + remoteOfficeOffsetZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[localOfficeWidth, localOfficeHeight, 22, 14]} />
            <meshStandardMaterial color="#e8dcc8" roughness={0.55} metalness={0.08} />
          </mesh>

          <mesh
            position={[pathCenterX, 0.002, pathCenterZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry
              args={[
                (CITY_PATH_ZONE.maxX - CITY_PATH_ZONE.minX) * SCALE,
                (CITY_PATH_ZONE.maxY - CITY_PATH_ZONE.minY) * SCALE,
              ]}
            />
            <meshStandardMaterial color="#6d8b5a" roughness={0.96} metalness={0.02} />
          </mesh>

          <mesh
            position={[pathCenterX, 0.004, pathCenterZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry
              args={[
                (CITY_PATH_ZONE.maxX - CITY_PATH_ZONE.minX) * SCALE * 0.72,
                (CITY_PATH_ZONE.maxY - CITY_PATH_ZONE.minY) * SCALE * 0.26,
              ]}
            />
            <meshStandardMaterial color="#c9ae8d" roughness={0.94} metalness={0.02} />
          </mesh>

          {Array.from({ length: 8 }).map((_, index) => {
            const [wx, , wz] = toWorld(330 + index * 170, 1180 + (index % 2 === 0 ? -44 : 44));
            return (
              <mesh key={`garden-bed-${index}`} position={[wx, 0.03, wz]} castShadow receiveShadow>
                <boxGeometry args={[0.58, 0.06, 0.18]} />
                <meshStandardMaterial color="#5d4037" roughness={0.84} metalness={0.06} />
              </mesh>
            );
          })}

          {Array.from({ length: 8 }).map((_, index) => {
            const [wx, , wz] = toWorld(330 + index * 170, 1180 + (index % 2 === 0 ? -44 : 44));
            return (
              <mesh key={`garden-bed-top-${index}`} position={[wx, 0.09, wz]}>
                <boxGeometry args={[0.48, 0.05, 0.12]} />
                <meshStandardMaterial color="#7cb342" roughness={0.98} metalness={0} />
              </mesh>
            );
          })}

          {Array.from({ length: 6 }).map((_, index) => {
            const [wx, , wz] = toWorld(420 + index * 190, 1260);
            return (
              <group key={`garden-light-${index}`} position={[wx, 0, wz]}>
                <mesh position={[0, 0.2, 0]} castShadow>
                  <cylinderGeometry args={[0.025, 0.025, 0.4, 10]} />
                  <meshStandardMaterial color="#d7ccc8" roughness={0.62} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.43, 0]}>
                  <sphereGeometry args={[0.05, 12, 12]} />
                  <meshStandardMaterial color="#fff3cd" emissive="#fff3cd" emissiveIntensity={0.55} />
                </mesh>
              </group>
            );
          })}

          {Array.from({ length: 8 }).map((_, index) => {
            const [wx, , wz] = toWorld(220 + index * 190, 1325);
            return (
              <mesh
                key={`city-light-${index}`}
                position={[wx, 0.18, wz]}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.04, 0.04, 0.36, 10]} />
                <meshStandardMaterial color="#d7ccc8" roughness={0.6} metalness={0.35} />
              </mesh>
            );
          })}

          {Array.from({ length: 4 }).map((_, index) => {
            const [wx, , wz] = toWorld(250 + index * 430, 1295);
            return (
              <mesh key={`city-planter-${index}`} position={[wx, 0.08, wz]} castShadow>
                <boxGeometry args={[0.46, 0.14, 0.26]} />
                <meshStandardMaterial color="#5d4037" roughness={0.86} metalness={0.08} />
              </mesh>
            );
          })}

          {Array.from({ length: 4 }).map((_, index) => {
            const [wx, , wz] = toWorld(250 + index * 430, 1295);
            return (
              <mesh key={`city-planter-top-${index}`} position={[wx, 0.18, wz]}>
                <boxGeometry args={[0.38, 0.08, 0.18]} />
                <meshStandardMaterial color="#43a047" roughness={0.98} metalness={0} />
              </mesh>
            );
          })}
        </>
      ) : null}

      {gymZoneFloorWidth > 0 && roomZoneFloorHeight > 0 ? (
        <>
          <mesh
            position={[gymZoneCenterX, 0.002, roomZoneCenterZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[gymZoneFloorWidth, roomZoneFloorHeight]} />
            <meshStandardMaterial
              color="#24272d"
              roughness={0.95}
              metalness={0.05}
            />
          </mesh>
          {showRemoteOffice ? (
            <mesh
              position={[gymZoneCenterX, 0.002, roomZoneCenterZ + remoteOfficeOffsetZ]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[gymZoneFloorWidth, roomZoneFloorHeight]} />
              <meshStandardMaterial
                color="#24272d"
                roughness={0.95}
                metalness={0.05}
              />
            </mesh>
          ) : null}
        </>
      ) : null}

      {qaZoneFloorWidth > 0 && roomZoneFloorHeight > 0 ? (
        <>
          <mesh
            position={[qaZoneCenterX, 0.003, roomZoneCenterZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[qaZoneFloorWidth, roomZoneFloorHeight]} />
            <meshStandardMaterial
              color="#12091d"
              roughness={0.92}
              metalness={0.08}
            />
          </mesh>
          {showRemoteOffice ? (
            <mesh
              position={[qaZoneCenterX, 0.003, roomZoneCenterZ + remoteOfficeOffsetZ]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[qaZoneFloorWidth, roomZoneFloorHeight]} />
              <meshStandardMaterial
                color="#12091d"
                roughness={0.92}
                metalness={0.08}
              />
            </mesh>
          ) : null}
          <mesh
            position={[qaZoneCenterX, 0.004, roomZoneCenterZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[qaZoneFloorWidth * 0.96, roomZoneFloorHeight * 0.88]} />
            <meshStandardMaterial
              color="#170d28"
              roughness={0.86}
              metalness={0.12}
            />
          </mesh>
          {showRemoteOffice ? (
            <mesh
              position={[qaZoneCenterX, 0.004, roomZoneCenterZ + remoteOfficeOffsetZ]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[qaZoneFloorWidth * 0.96, roomZoneFloorHeight * 0.88]} />
              <meshStandardMaterial
                color="#170d28"
                roughness={0.86}
                metalness={0.12}
              />
            </mesh>
          ) : null}
          {Array.from({ length: 7 }).map((_, index) => {
            const offsetX =
              qaZoneCenterX - qaZoneFloorWidth * 0.38 + index * (qaZoneFloorWidth / 7);
            return (
              <group key={`qa-vertical-group-${index}`}>
                <mesh
                  key={`qa-vertical-local-${index}`}
                  position={[offsetX, 0.006, roomZoneCenterZ]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[0.015, qaZoneStripeHeight]} />
                  <meshBasicMaterial color="#7c3aed" transparent opacity={0.34} />
                </mesh>
                {showRemoteOffice ? (
                  <mesh
                    key={`qa-vertical-remote-${index}`}
                    position={[offsetX, 0.006, roomZoneCenterZ + remoteOfficeOffsetZ]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <planeGeometry args={[0.015, qaZoneStripeHeight]} />
                    <meshBasicMaterial color="#7c3aed" transparent opacity={0.34} />
                  </mesh>
                ) : null}
              </group>
            );
          })}
          {Array.from({ length: 12 }).map((_, index) => {
            const z =
              roomZoneCenterZ -
              qaZoneStripeHeight / 2 +
              index * (qaZoneStripeHeight / 11);
            return (
              <group key={`qa-horizontal-group-${index}`}>
                <mesh
                  key={`qa-horizontal-local-${index}`}
                  position={[qaZoneCenterX, 0.006, z]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[qaZoneStripeWidth, 0.012]} />
                  <meshBasicMaterial
                    color="#38bdf8"
                    transparent
                    opacity={index % 3 === 0 ? 0.28 : 0.12}
                  />
                </mesh>
                {showRemoteOffice ? (
                  <mesh
                    key={`qa-horizontal-remote-${index}`}
                    position={[qaZoneCenterX, 0.006, z + remoteOfficeOffsetZ]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <planeGeometry args={[qaZoneStripeWidth, 0.012]} />
                    <meshBasicMaterial
                      color="#38bdf8"
                      transparent
                      opacity={index % 3 === 0 ? 0.28 : 0.12}
                    />
                  </mesh>
                ) : null}
              </group>
            );
          })}
        </>
      ) : null}

      {/* Wood plank vertical grain accents */}
      {Array.from({ length: 22 }).map((_, index) => {
        const x =
          localOfficeCenterX - localOfficeWidth / 2 + (index + 1) * (localOfficeWidth / 22);
        return (
          <group key={`floor-vline-group-${index}`}>
            <mesh
              position={[x, 0.001, localOfficeCenterZ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[0.006, localOfficeHeight]} />
              <meshBasicMaterial color="#96582a" transparent opacity={0.18} />
            </mesh>
            {showRemoteOffice ? (
              <mesh
                position={[x, 0.001, localOfficeCenterZ + remoteOfficeOffsetZ]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.006, localOfficeHeight]} />
                <meshBasicMaterial color="#96582a" transparent opacity={0.18} />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {/* ── GLASS CONFERENCE ROOM (south-center, wrapping big conference table x:410-810, y:820-1030) ── */}
      {(() => {
        const [confWestX, , confNorthZ] = toWorld(410, 820);
        const [confEastX, , confSouthZ] = toWorld(810, 1030);
        const confCenterX = (confWestX + confEastX) / 2;
        const confCenterZ = (confNorthZ + confSouthZ) / 2;
        const confW = Math.abs(confEastX - confWestX);
        const confH = Math.abs(confSouthZ - confNorthZ);
        const glassMat = { color: "#a8ccf8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 };
        const frameColor = "#1a2a4a";
        const wallH = 1.1;
        const doorGap = 0.55;
        return (
          <>
            {/* North glass wall with open doorway */}
            <mesh position={[confCenterX - confW / 4 - doorGap / 4, wallH / 2, confNorthZ]} castShadow>
              <boxGeometry args={[confW / 2 - doorGap / 2, wallH, 0.025]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            <mesh position={[confCenterX + confW / 4 + doorGap / 4, wallH / 2, confNorthZ]} castShadow>
              <boxGeometry args={[confW / 2 - doorGap / 2, wallH, 0.025]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            {/* South glass wall */}
            <mesh position={[confCenterX, wallH / 2, confSouthZ]}>
              <boxGeometry args={[confW, wallH, 0.025]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            {/* West glass wall */}
            <mesh position={[confWestX, wallH / 2, confCenterZ]}>
              <boxGeometry args={[0.025, wallH, confH]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            {/* East glass wall */}
            <mesh position={[confEastX, wallH / 2, confCenterZ]}>
              <boxGeometry args={[0.025, wallH, confH]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            {/* Glass frame top bar */}
            <mesh position={[confCenterX, wallH, confNorthZ]}>
              <boxGeometry args={[confW, 0.045, 0.045]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[confCenterX, wallH, confSouthZ]}>
              <boxGeometry args={[confW, 0.045, 0.045]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[confWestX, wallH, confCenterZ]}>
              <boxGeometry args={[0.045, 0.045, confH]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[confEastX, wallH, confCenterZ]}>
              <boxGeometry args={[0.045, 0.045, confH]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.6} />
            </mesh>
            {/* Conference room luxury carpet */}
            <mesh position={[confCenterX, 0.002, confCenterZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[confW - 0.14, confH - 0.14]} />
              <meshStandardMaterial color="#2c3548" roughness={0.85} metalness={0.05} />
            </mesh>
          </>
        );
      })()}

      {/* ── GLASS AI SERVER ROOM (west-center, wrapping server racks x:0-235, y:555-725) ── */}
      {(() => {
        const [srvWestX, , srvNorthZ] = toWorld(8, 555);
        const [srvEastX, , srvSouthZ] = toWorld(235, 725);
        const srvCenterX = (srvWestX + srvEastX) / 2;
        const srvCenterZ = (srvNorthZ + srvSouthZ) / 2;
        const srvW = Math.abs(srvEastX - srvWestX);
        const srvH = Math.abs(srvSouthZ - srvNorthZ);
        const glassMat = { color: "#80a0ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.24 };
        const frameColor = "#0d1428";
        const wallH = 1.1;
        return (
          <>
            <mesh position={[srvCenterX, wallH / 2, srvNorthZ]}>
              <boxGeometry args={[srvW, wallH, 0.025]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            <mesh position={[srvCenterX, wallH / 2, srvSouthZ]}>
              <boxGeometry args={[srvW, wallH, 0.025]} />
              <meshStandardMaterial {...glassMat} />
            </mesh>
            {/* Frame bars */}
            <mesh position={[srvCenterX, wallH, srvNorthZ]}>
              <boxGeometry args={[srvW, 0.045, 0.045]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[srvCenterX, wallH, srvSouthZ]}>
              <boxGeometry args={[srvW, 0.045, 0.045]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[srvEastX, wallH, srvCenterZ]}>
              <boxGeometry args={[0.045, 0.045, srvH]} />
              <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.7} />
            </mesh>
            {/* Server room dark tech floor */}
            <mesh position={[srvCenterX, 0.002, srvCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[srvW - 0.08, srvH - 0.08]} />
              <meshStandardMaterial color="#0d111f" roughness={0.6} metalness={0.2} />
            </mesh>
            {/* Blue/indigo ambient glow strip on floor */}
            <mesh position={[srvCenterX, 0.004, srvCenterZ]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[srvW * 0.85, srvH * 0.7]} />
              <meshBasicMaterial color="#2563eb" transparent opacity={0.18} />
            </mesh>
          </>
        );
      })()}

      {/* ── OPEN-TOP ARCHITECTURAL BEAMS, WALL SCONCES & DEPARTMENT FLOOR RUGS ── */}
      {(() => {
        const wallH = 1.42;
        const [recX, , recZ] = toWorld(210, 160);
        const [ceoX, , ceoZ] = toWorld(950, 910);
        const [loungeX, , loungeZ] = toWorld(140, 930);
        const [openPodX, , openPodZ] = toWorld(430, 390);
        const sconcePositions: [number, number, number, number][] = [
          [260, 12, 0.85, 0],
          [540, 12, 0.85, 0],
          [820, 12, 0.85, 0],
          [1100, 12, 0.85, 0],
          [1400, 12, 0.85, 0],
          [12, 260, 0.85, Math.PI / 2],
          [12, 560, 0.85, Math.PI / 2],
          [12, 860, 0.85, Math.PI / 2],
        ];
        return (
          <>
            {/* Reception marble inlay & warm wood-slat accent wall */}
            <mesh position={[recX, 0.002, recZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[4.4, 3.2]} />
              <meshStandardMaterial color="#f1ede4" roughness={0.28} metalness={0.12} />
            </mesh>
            <mesh position={[recX, wallH * 0.48, localNorthWallZ + 0.085]}>
              <boxGeometry args={[3.4, wallH * 0.85, 0.03]} />
              <meshStandardMaterial color="#6b4423" roughness={0.72} metalness={0.05} />
            </mesh>
            {/* Glowing Claw3D reception sign */}
            <Text
              position={[recX, wallH * 0.56, localNorthWallZ + 0.11]}
              fontSize={0.26}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              font={undefined}
            >
              CLAW3D
            </Text>
            <Text
              position={[recX, wallH * 0.36, localNorthWallZ + 0.11]}
              fontSize={0.095}
              color="#60a5fa"
              anchorX="center"
              anchorY="middle"
              font={undefined}
            >
              AI MARKETING & SALES
            </Text>
            {/* Open-plan department warm honey-oak wood floor + low glass & wood railing (Image 2 style) */}
            {(() => {
              const [wpW, , wpN] = toWorld(75, 245);
              const [wpE, , wpS] = toWorld(810, 805);
              const wpCX = (wpW + wpE) / 2;
              const wpCZ = (wpN + wpS) / 2;
              const wpWidth = Math.abs(wpE - wpW);
              const wpDepth = Math.abs(wpS - wpN);
              const railH = 0.42;
              const postColor = "#a8703f";
              const railTopColor = "#c79460";
              const glassProps = { color: "#93c5fd", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.24 };
              return (
                <>
                  {/* Warm honey-oak wood zone floor */}
                  <mesh position={[wpCX, 0.0025, wpCZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <planeGeometry args={[wpWidth, wpDepth]} />
                    <meshStandardMaterial color="#c98e54" roughness={0.62} metalness={0.04} />
                  </mesh>
                  {/* Wood plank grain lines */}
                  {Array.from({ length: 14 }).map((_, i) => (
                    <mesh
                      key={`wp-plank-${i}`}
                      position={[wpCX, 0.003, wpN + (i + 0.5) * (wpDepth / 14)]}
                      rotation={[-Math.PI / 2, 0, 0]}
                    >
                      <planeGeometry args={[wpWidth, 0.012]} />
                      <meshBasicMaterial color="#a66f3a" transparent opacity={0.38} />
                    </mesh>
                  ))}
                  {/* Low glass railings with open doorways on North/South */}
                  <mesh position={[wpCX - wpWidth * 0.28, railH / 2, wpN]}>
                    <boxGeometry args={[wpWidth * 0.36, railH, 0.025]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpCX + wpWidth * 0.28, railH / 2, wpN]}>
                    <boxGeometry args={[wpWidth * 0.36, railH, 0.025]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpCX - wpWidth * 0.28, railH, wpN]}>
                    <boxGeometry args={[wpWidth * 0.36, 0.04, 0.045]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  <mesh position={[wpCX + wpWidth * 0.28, railH, wpN]}>
                    <boxGeometry args={[wpWidth * 0.36, 0.04, 0.045]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  <mesh position={[wpCX - wpWidth * 0.28, railH / 2, wpS]}>
                    <boxGeometry args={[wpWidth * 0.36, railH, 0.025]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpCX + wpWidth * 0.28, railH / 2, wpS]}>
                    <boxGeometry args={[wpWidth * 0.36, railH, 0.025]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpCX - wpWidth * 0.28, railH, wpS]}>
                    <boxGeometry args={[wpWidth * 0.36, 0.04, 0.045]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  <mesh position={[wpCX + wpWidth * 0.28, railH, wpS]}>
                    <boxGeometry args={[wpWidth * 0.36, 0.04, 0.045]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  {/* West & East low glass railings */}
                  <mesh position={[wpW, railH / 2, wpCZ]}>
                    <boxGeometry args={[0.025, railH, wpDepth]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpW, railH, wpCZ]}>
                    <boxGeometry args={[0.045, 0.04, wpDepth]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  <mesh position={[wpE, railH / 2, wpCZ]}>
                    <boxGeometry args={[0.025, railH, wpDepth]} />
                    <meshStandardMaterial {...glassProps} />
                  </mesh>
                  <mesh position={[wpE, railH, wpCZ]}>
                    <boxGeometry args={[0.045, 0.04, wpDepth]} />
                    <meshStandardMaterial color={railTopColor} roughness={0.45} metalness={0.25} />
                  </mesh>
                  {/* Corner wood/bronze posts */}
                  {[
                    [wpW, wpN],
                    [wpE, wpN],
                    [wpW, wpS],
                    [wpE, wpS],
                  ].map(([px, pz], idx) => (
                    <mesh key={`wp-post-${idx}`} position={[px, railH / 2 + 0.02, pz]} castShadow>
                      <boxGeometry args={[0.08, railH + 0.06, 0.08]} />
                      <meshStandardMaterial color={postColor} roughness={0.45} metalness={0.35} />
                    </mesh>
                  ))}
                </>
              );
            })()}
            {/* Executive CEO warm walnut wood floor + low glass partition */}
            <mesh position={[ceoX, 0.0025, ceoZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[4.2, 3.4]} />
              <meshStandardMaterial color="#b37844" roughness={0.58} metalness={0.05} />
            </mesh>
            <mesh position={[ceoX, 0.21, ceoZ - 1.7]}>
              <boxGeometry args={[3.2, 0.42, 0.025]} />
              <meshStandardMaterial color="#93c5fd" roughness={0.08} transparent opacity={0.24} />
            </mesh>
            <mesh position={[ceoX, 0.42, ceoZ - 1.7]}>
              <boxGeometry args={[3.2, 0.04, 0.045]} />
              <meshStandardMaterial color="#c79460" roughness={0.45} metalness={0.25} />
            </mesh>
            {/* Employee Lounge warm wood zone floor + soft area rug */}
            <mesh position={[loungeX, 0.0025, loungeZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[4.4, 3.6]} />
              <meshStandardMaterial color="#c98e54" roughness={0.62} metalness={0.04} />
            </mesh>
            <mesh position={[loungeX, 0.004, loungeZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[3.2, 2.5]} />
              <meshStandardMaterial color="#dfd8cc" roughness={0.92} metalness={0.02} />
            </mesh>
            {/* Architectural top rim beams (no solid roof so isometric view stays 100% open) */}
            <mesh position={[localOfficeCenterX, wallH + 0.03, localNorthWallZ]}>
              <boxGeometry args={[localOfficeWidth + 0.16, 0.06, 0.18]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[localOfficeCenterX, wallH + 0.03, localSouthWallZ]}>
              <boxGeometry args={[localOfficeWidth + 0.16, 0.06, 0.18]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[localWestWallX, wallH + 0.03, localOfficeCenterZ]}>
              <boxGeometry args={[0.18, 0.06, localOfficeHeight + 0.16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            <mesh position={[localEastWallX, wallH + 0.03, localOfficeCenterZ]}>
              <boxGeometry args={[0.18, 0.06, localOfficeHeight + 0.16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
            </mesh>
            {/* Warm architectural wall sconces */}
            {sconcePositions.map(([cx, cy, sy, rotY], i) => {
              const [wx, , wz] = toWorld(cx, cy);
              return (
                <group key={`wall-sconce-${i}`} position={[wx, sy, wz]} rotation={[0, rotY, 0]}>
                  <mesh>
                    <boxGeometry args={[0.18, 0.06, 0.04]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.01]}>
                    <boxGeometry args={[0.14, 0.02, 0.03]} />
                    <meshBasicMaterial color="#ffe4b5" />
                  </mesh>
                </group>
              );
            })}
          </>
        );
      })()}

      {(() => {
        const wallH = 1.62;
        const wallColor = "#1e293b";
        const wallEmissive = "#0f172a";
        const wallRoughness = 0.6;
        const northMullionCount = 12;
        const westMullionCount = 8;

        return (
          <>
            {/* ── PANORAMIC NORTH GLASS WALL + CITY SKYLINE BACKDROP (Image 2 style) ── */}
            <mesh position={[localOfficeCenterX, wallH / 2, localNorthWallZ]}>
              <boxGeometry args={[localOfficeWidth, wallH, 0.04]} />
              <meshStandardMaterial color="#b8d8f8" roughness={0.03} metalness={0.08} transparent opacity={0.28} />
            </mesh>
            {/* Sky backdrop behind north glass & skyline */}
            <mesh position={[localOfficeCenterX, wallH * 0.9, localNorthWallZ - 4.2]}>
              <planeGeometry args={[localOfficeWidth + 6, wallH * 2.4]} />
              <meshBasicMaterial color="#c8e8ff" />
            </mesh>
            {/* Bottom sill & top header */}
            <mesh position={[localOfficeCenterX, 0.09, localNorthWallZ]} receiveShadow>
              <boxGeometry args={[localOfficeWidth, 0.18, 0.14]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.35} />
            </mesh>
            <mesh position={[localOfficeCenterX, wallH, localNorthWallZ]}>
              <boxGeometry args={[localOfficeWidth, 0.08, 0.14]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.35} />
            </mesh>
            {/* Vertical window mullions */}
            {Array.from({ length: northMullionCount + 1 }).map((_, idx) => {
              const mx = localWestWallX + idx * (localOfficeWidth / northMullionCount);
              return (
                <mesh key={`north-mullion-${idx}`} position={[mx, wallH / 2, localNorthWallZ]} castShadow>
                  <boxGeometry args={[0.06, wallH, 0.1]} />
                  <meshStandardMaterial color={wallColor} roughness={0.45} metalness={0.45} />
                </mesh>
              );
            })}
            {/* Stylized City Skyline outside North glass windows */}
            {Array.from({ length: 14 }).map((_, idx) => {
              const bx = localWestWallX + 1.1 + idx * (localOfficeWidth / 14);
              const bh = 1.6 + ((idx * 37) % 10) * 0.28;
              const bw = 1.2 + ((idx * 19) % 5) * 0.18;
              return (
                <group key={`skyline-n-${idx}`} position={[bx, bh / 2 - 0.1, localNorthWallZ - 1.6 - (idx % 3) * 0.7]}>
                  <mesh>
                    <boxGeometry args={[bw, bh, 0.45]} />
                    <meshStandardMaterial color={idx % 3 === 0 ? "#4a7fa8" : idx % 3 === 1 ? "#5b6fa0" : "#3a6080"} roughness={0.6} />
                  </mesh>
                  {/* Window glow on buildings */}
                  <mesh position={[0, bh * 0.15, 0.23]}>
                    <planeGeometry args={[bw * 0.65, bh * 0.65]} />
                    <meshBasicMaterial color="#c8e8ff" transparent opacity={0.32} />
                  </mesh>
                  {/* Window grid on buildings */}
                  {Array.from({ length: 3 }).map((__, wy) => (
                    Array.from({ length: 4 }).map((_, wx) => (
                      <mesh key={`win-${idx}-${wy}-${wx}`} position={[-bw * 0.3 + wx * bw * 0.2, -bh * 0.1 + wy * bh * 0.18, 0.24]}>
                        <planeGeometry args={[bw * 0.12, bh * 0.08]} />
                        <meshBasicMaterial color="#ffe8a0" transparent opacity={0.35} />
                      </mesh>
                    ))
                  ))}
                </group>
              );
            })}
            {showRemoteOffice ? (
              <mesh position={[localOfficeCenterX, wallH / 2, localNorthWallZ + remoteOfficeOffsetZ]} receiveShadow>
                <boxGeometry args={[localOfficeWidth, wallH, 0.14]} />
                <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={wallRoughness} />
              </mesh>
            ) : null}

            {/* ── SOUTH WALL (low perimeter curb so isometric view stays open) ── */}
            <mesh position={[localOfficeCenterX, 0.14, localSouthWallZ]} receiveShadow castShadow>
              <boxGeometry args={[localOfficeWidth, 0.28, 0.12]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.3} />
            </mesh>
            {showRemoteOffice ? (
              <mesh position={[localOfficeCenterX, wallH / 2, localSouthWallZ + remoteOfficeOffsetZ]} receiveShadow>
                <boxGeometry args={[localOfficeWidth, wallH, 0.14]} />
                <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={wallRoughness} />
              </mesh>
            ) : null}

            {/* ── PANORAMIC WEST GLASS WALL + CITY SKYLINE ── */}
            <mesh position={[localWestWallX, wallH / 2, localOfficeCenterZ]}>
              <boxGeometry args={[0.04, wallH, localOfficeHeight]} />
              <meshStandardMaterial color="#b8d8f8" roughness={0.03} metalness={0.08} transparent opacity={0.28} />
            </mesh>
            {/* Sky backdrop behind west glass & skyline */}
            <mesh position={[localWestWallX - 4.2, wallH * 0.9, localOfficeCenterZ]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[localOfficeHeight + 6, wallH * 2.4]} />
              <meshBasicMaterial color="#c8e8ff" />
            </mesh>
            <mesh position={[localWestWallX, 0.09, localOfficeCenterZ]} receiveShadow>
              <boxGeometry args={[0.14, 0.18, localOfficeHeight]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.35} />
            </mesh>
            <mesh position={[localWestWallX, wallH, localOfficeCenterZ]}>
              <boxGeometry args={[0.14, 0.08, localOfficeHeight]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.35} />
            </mesh>
            {Array.from({ length: westMullionCount + 1 }).map((_, idx) => {
              const mz = localNorthWallZ + idx * (localOfficeHeight / westMullionCount);
              return (
                <mesh key={`west-mullion-${idx}`} position={[localWestWallX, wallH / 2, mz]} castShadow>
                  <boxGeometry args={[0.1, wallH, 0.06]} />
                  <meshStandardMaterial color={wallColor} roughness={0.45} metalness={0.45} />
                </mesh>
              );
            })}
            {Array.from({ length: 8 }).map((_, idx) => {
              const bz = localNorthWallZ + 1.2 + idx * (localOfficeHeight / 8);
              const bh = 1.6 + ((idx * 29) % 9) * 0.26;
              return (
                <group key={`skyline-w-${idx}`} position={[localWestWallX - 1.6 - (idx % 2) * 0.8, bh / 2 - 0.1, bz]}>
                  <mesh>
                    <boxGeometry args={[0.45, bh, 1.3]} />
                    <meshStandardMaterial color={idx % 3 === 0 ? "#4a7fa8" : idx % 3 === 1 ? "#5b6fa0" : "#3a6080"} roughness={0.6} />
                  </mesh>
                  <mesh position={[0.23, bh * 0.15, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <planeGeometry args={[0.85, bh * 0.65]} />
                    <meshBasicMaterial color="#c8e8ff" transparent opacity={0.32} />
                  </mesh>
                </group>
              );
            })}
            {showRemoteOffice ? (
              <mesh position={[localWestWallX, wallH / 2, localOfficeCenterZ + remoteOfficeOffsetZ]} receiveShadow>
                <boxGeometry args={[0.14, wallH, localOfficeHeight]} />
                <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={wallRoughness} />
              </mesh>
            ) : null}

            {/* ── EAST WALL (low perimeter curb so isometric view stays open) ── */}
            <mesh position={[localEastWallX, 0.14, localOfficeCenterZ]} receiveShadow castShadow>
              <boxGeometry args={[0.12, 0.28, localOfficeHeight]} />
              <meshStandardMaterial color={wallColor} roughness={0.5} metalness={0.3} />
            </mesh>
            {showRemoteOffice ? (
              <mesh position={[localEastWallX, wallH / 2, localOfficeCenterZ + remoteOfficeOffsetZ]} receiveShadow>
                <boxGeometry args={[0.14, wallH, localOfficeHeight]} />
                <meshStandardMaterial color={wallColor} emissive={wallEmissive} emissiveIntensity={0.3} roughness={wallRoughness} />
              </mesh>
            ) : null}

            {/* ── BASEBOARD – dark strip at floor level ── */}
            {[
              { pos: [localOfficeCenterX, 0.065, localNorthWallZ + 0.075] as [number,number,number], size: [localOfficeWidth, 0.13, 0.02] as [number,number,number] },
              { pos: [localOfficeCenterX, 0.065, localSouthWallZ - 0.075] as [number,number,number], size: [localOfficeWidth, 0.13, 0.02] as [number,number,number] },
              { pos: [localWestWallX + 0.075, 0.065, localOfficeCenterZ] as [number,number,number], size: [0.02, 0.13, localOfficeHeight] as [number,number,number] },
              { pos: [localEastWallX - 0.075, 0.065, localOfficeCenterZ] as [number,number,number], size: [0.02, 0.13, localOfficeHeight] as [number,number,number] },
            ].map(({ pos, size }, i) => (
              <mesh key={`baseboard-${i}`} position={pos}>
                <boxGeometry args={size} />
                <meshStandardMaterial color="#0a0d18" roughness={0.6} metalness={0.3} />
              </mesh>
            ))}
          </>
        );
      })()}
    </group>
  );
});

export const WallPictures = memo(function WallPictures({
  showRemoteOffice = true,
}: {
  showRemoteOffice?: boolean;
}) {
  const localWidth = LOCAL_OFFICE_CANVAS_WIDTH * SCALE;
  const localHeight = LOCAL_OFFICE_CANVAS_HEIGHT * SCALE;
  const [localCenterX, , localCenterZ] = toWorld(
    LOCAL_OFFICE_CANVAS_WIDTH / 2,
    LOCAL_OFFICE_CANVAS_HEIGHT / 2,
  );
  const northZ = localCenterZ - localHeight / 2 + 0.07;
  const southZ = localCenterZ + localHeight / 2 - 0.07;
  const westX = localCenterX - localWidth / 2 + 0.07;
  const eastX = localCenterX + localWidth / 2 - 0.07;
  const pictureY = 0.64;
  const [localFlagPoleX, , localFlagPoleZ] = toWorld(
    180,
    LOCAL_OFFICE_CANVAS_HEIGHT - 110,
  );
  const [remoteFlagPoleX, , remoteFlagPoleZ] = toWorld(
    180,
    REMOTE_OFFICE_ZONE.maxY - 110,
  );
  const localFlagPolePosition: [number, number, number] = [localFlagPoleX, 0, localFlagPoleZ];
  const remoteFlagPolePosition: [number, number, number] = [
    remoteFlagPoleX,
    0,
    remoteFlagPoleZ,
  ];

  return (
    <group>
      <OfficeFlagPole
        position={localFlagPolePosition}
        rotY={0.32}
        art={<UsaFlagArt />}
      />
      {showRemoteOffice ? (
        <OfficeFlagPole
          position={remoteFlagPolePosition}
          rotY={0.32}
          art={<BrazilFlagArt />}
        />
      ) : null}

      <FramedPicture
        position={[localCenterX - 7.5, pictureY, northZ]}
        rotY={0}
        w={0.58}
        h={0.42}
        frameColor="#1a0e06"
        bgColor="#f8f4ec"
        art={
          <>
            <mesh position={[-0.12, 0.07, 0]}>
              <planeGeometry args={[0.22, 0.14]} />
              <meshBasicMaterial color="#c0392b" />
            </mesh>
            <mesh position={[0.09, 0.07, 0]}>
              <planeGeometry args={[0.18, 0.14]} />
              <meshBasicMaterial color="#2980b9" />
            </mesh>
            <mesh position={[0.04, -0.07, 0]}>
              <planeGeometry args={[0.26, 0.12]} />
              <meshBasicMaterial color="#f39c12" />
            </mesh>
            <mesh position={[0, 0, 0.001]}>
              <planeGeometry args={[0.006, 0.3]} />
              <meshBasicMaterial color="#1c1008" />
            </mesh>
            <mesh position={[0, 0.01, 0.001]}>
              <planeGeometry args={[0.4, 0.006]} />
              <meshBasicMaterial color="#1c1008" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[localCenterX - 1.5, pictureY, northZ]}
        rotY={0}
        w={0.64}
        h={0.4}
        frameColor="#2a1a0a"
        bgColor="#a8d8f0"
        art={
          <>
            <mesh position={[0, 0.08, 0]}>
              <planeGeometry args={[0.56, 0.1]} />
              <meshBasicMaterial color="#6ab8e8" />
            </mesh>
            <mesh position={[0.18, 0.09, 0.001]}>
              <circleGeometry args={[0.038, 12]} />
              <meshBasicMaterial color="#f8d060" />
            </mesh>
            <mesh position={[0, 0, 0.001]}>
              <planeGeometry args={[0.56, 0.1]} />
              <meshBasicMaterial color="#7ab870" />
            </mesh>
            <mesh position={[-0.12, -0.04, 0.002]}>
              <planeGeometry args={[0.28, 0.1]} />
              <meshBasicMaterial color="#5a9a58" />
            </mesh>
            <mesh position={[0, -0.1, 0.001]}>
              <planeGeometry args={[0.56, 0.08]} />
              <meshBasicMaterial color="#8b6348" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[localCenterX + 4, pictureY, northZ]}
        rotY={0}
        w={0.5}
        h={0.42}
        frameColor="#1a0e06"
        bgColor="#f0d090"
        art={
          <>
            <mesh position={[0, 0.07, 0]}>
              <planeGeometry args={[0.4, 0.12]} />
              <meshBasicMaterial color="#e07820" />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <planeGeometry args={[0.4, 0.09]} />
              <meshBasicMaterial color="#c0403a" />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <planeGeometry args={[0.4, 0.08]} />
              <meshBasicMaterial color="#4a2870" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[localCenterX + 8.5, pictureY, northZ]}
        rotY={0}
        w={0.55}
        h={0.38}
        frameColor="#262626"
        bgColor="#101820"
        art={
          <>
            {([-0.11, -0.05, 0.01, 0.07, 0.12] as const).map((y, index) => (
              <mesh
                key={index}
                position={[index % 2 === 0 ? -0.04 : 0.02, y, 0]}
              >
                <planeGeometry args={[0.22 + (index % 3) * 0.07, 0.012]} />
                <meshBasicMaterial
                  color={
                    ["#22d3ee", "#a78bfa", "#4ade80", "#f472b6", "#fb923c"][
                      index
                    ]
                  }
                />
              </mesh>
            ))}
            <mesh position={[0.17, 0.12, 0]}>
              <circleGeometry args={[0.018, 10]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[localCenterX - 5.5, pictureY, southZ]}
        rotY={Math.PI}
        w={0.6}
        h={0.4}
        frameColor="#1c1008"
        bgColor="#e8e0f0"
        art={
          <>
            <mesh position={[-0.14, 0.06, 0]}>
              <planeGeometry args={[0.2, 0.22]} />
              <meshBasicMaterial color="#7b68ee" />
            </mesh>
            <mesh position={[0.06, 0.04, 0]}>
              <planeGeometry args={[0.26, 0.18]} />
              <meshBasicMaterial color="#20b2aa" />
            </mesh>
            <mesh position={[-0.05, -0.1, 0]}>
              <planeGeometry args={[0.32, 0.1]} />
              <meshBasicMaterial color="#ff7f50" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[localCenterX, pictureY, southZ]}
        rotY={Math.PI}
        w={0.5}
        h={0.36}
        frameColor="#0a0a12"
        bgColor="#0a0a12"
        art={
          <>
            {([0, 1, 2, 3, 4, 5] as const).map((index) => (
              <mesh key={index} position={[-0.17 + index * 0.068, 0, 0]}>
                <planeGeometry args={[0.052, 0.26]} />
                <meshBasicMaterial
                  color={
                    [
                      "#ef4444",
                      "#f97316",
                      "#eab308",
                      "#22c55e",
                      "#3b82f6",
                      "#a855f7",
                    ][index]
                  }
                />
              </mesh>
            ))}
          </>
        }
      />

      <FramedPicture
        position={[localCenterX + 5.5, pictureY, southZ]}
        rotY={Math.PI}
        w={0.46}
        h={0.42}
        frameColor="#2a2008"
        bgColor="#d4c8a8"
        art={
          <>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.1, 0.14, 0.001]} />
              <meshBasicMaterial color="#2a1a0a" />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
              <circleGeometry args={[0.04, 14]} />
              <meshBasicMaterial color="#2a1a0a" />
            </mesh>
            <mesh position={[-0.03, -0.09, 0]}>
              <boxGeometry args={[0.035, 0.1, 0.001]} />
              <meshBasicMaterial color="#2a1a0a" />
            </mesh>
            <mesh position={[0.03, -0.09, 0]}>
              <boxGeometry args={[0.035, 0.1, 0.001]} />
              <meshBasicMaterial color="#2a1a0a" />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[westX, pictureY, localCenterZ - 3.5]}
        rotY={-Math.PI / 2}
        w={0.52}
        h={0.4}
        frameColor="#1c1008"
        bgColor="#f0c840"
        art={
          <>
            {([0, Math.PI / 3, -Math.PI / 3] as const).map(
              (rotation, index) => (
                <mesh
                  key={index}
                  position={[0, 0, 0]}
                  rotation={[0, 0, rotation]}
                >
                  <boxGeometry args={[0.08, 0.28, 0.001]} />
                  <meshBasicMaterial color="#c84020" />
                </mesh>
              ),
            )}
          </>
        }
      />

      <FramedPicture
        position={[westX, pictureY, localCenterZ + 2.5]}
        rotY={-Math.PI / 2}
        w={0.58}
        h={0.44}
        frameColor="#102040"
        bgColor="#1a3a6a"
        art={
          <>
            {([-0.14, -0.07, 0, 0.07, 0.14] as const).map((x, index) => (
              <mesh key={`bv${index}`} position={[x, 0, 0]}>
                <planeGeometry args={[0.004, 0.34]} />
                <meshBasicMaterial color="#4080c0" transparent opacity={0.5} />
              </mesh>
            ))}
            {([-0.12, -0.06, 0, 0.06, 0.12] as const).map((y, index) => (
              <mesh key={`bh${index}`} position={[0, y, 0]}>
                <planeGeometry args={[0.42, 0.004]} />
                <meshBasicMaterial color="#4080c0" transparent opacity={0.5} />
              </mesh>
            ))}
            <mesh position={[-0.05, 0.04, 0.001]}>
              <planeGeometry args={[0.16, 0.12]} />
              <meshBasicMaterial color="#4080c0" transparent opacity={0.3} />
            </mesh>
            <mesh position={[0.1, -0.05, 0.001]}>
              <planeGeometry args={[0.12, 0.1]} />
              <meshBasicMaterial color="#4080c0" transparent opacity={0.3} />
            </mesh>
          </>
        }
      />

      <FramedPicture
        position={[eastX, pictureY, localCenterZ - 2.5]}
        rotY={Math.PI / 2}
        w={0.56}
        h={0.42}
        frameColor="#1c1008"
        bgColor="#1a2840"
        art={
          <>
            {([0.12, 0.04, -0.04, -0.12] as const).map((y, index) => (
              <mesh key={index} position={[0, y, 0]}>
                <planeGeometry args={[0.44, 0.03 + index * 0.008]} />
                <meshBasicMaterial
                  color={["#60a0f8", "#4080d8", "#3060b8", "#205090"][index]}
                />
              </mesh>
            ))}
          </>
        }
      />

      <FramedPicture
        position={[eastX, pictureY, localCenterZ + 3.5]}
        rotY={Math.PI / 2}
        w={0.48}
        h={0.44}
        frameColor="#2a1a0a"
        bgColor="#f8f4e8"
        art={
          <>
            <mesh position={[0, -0.06, 0]}>
              <boxGeometry args={[0.018, 0.18, 0.001]} />
              <meshBasicMaterial color="#3a6a2a" />
            </mesh>
            <mesh position={[-0.07, 0.04, 0.001]} rotation={[0, 0, 0.4]}>
              <boxGeometry args={[0.12, 0.06, 0.001]} />
              <meshBasicMaterial color="#4a8a38" />
            </mesh>
            <mesh position={[0.07, 0.02, 0.001]} rotation={[0, 0, -0.4]}>
              <boxGeometry args={[0.12, 0.06, 0.001]} />
              <meshBasicMaterial color="#5aa042" />
            </mesh>
            <mesh position={[0, 0.1, 0.001]}>
              <boxGeometry args={[0.08, 0.1, 0.001]} />
              <meshBasicMaterial color="#48904a" />
            </mesh>
            <mesh position={[0, -0.14, 0.001]}>
              <boxGeometry args={[0.1, 0.05, 0.001]} />
              <meshBasicMaterial color="#b86040" />
            </mesh>
          </>
        }
      />

      {null}
    </group>
  );
});
