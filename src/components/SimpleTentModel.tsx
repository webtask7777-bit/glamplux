"use client";

// Parametric A-frame safari tent for the newer variant pages
// (Bastar Grand, Chitra Boutique). Same archetype as the existing
// TentModel3D / RealisticTentModel, but with all dimensions driven
// by props so one component covers multiple SKUs.

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

type Accent = "amber" | "emerald" | "rose" | "sky";

interface Props {
  width: number;        // meters across (W)
  length: number;       // meters along ridge (L)
  ridgeHeight: number;  // meters from ground to ridge top
  wallHeight: number;   // meters from ground to top of wall
  accent: Accent;
}

const ACCENT_RIDGE: Record<Accent, string> = {
  amber: "#D4A437",
  emerald: "#3F8F6B",
  rose: "#C75A6E",
  sky: "#5E97C8",
};

// ── Shared materials (palette mirrors TentModel3D so the family looks consistent)
const woodMat = new THREE.MeshStandardMaterial({ color: "#C4A870", roughness: 0.7 });
const woodDarkMat = new THREE.MeshStandardMaterial({ color: "#A8905A", roughness: 0.65 });
const roofMat = new THREE.MeshStandardMaterial({
  color: "#4F5E41",
  side: THREE.DoubleSide,
  roughness: 0.92,
});
const wallMat = new THREE.MeshStandardMaterial({
  color: "#EDE4D4",
  side: THREE.DoubleSide,
  roughness: 0.92,
});
const deckMat = new THREE.MeshStandardMaterial({ color: "#C4A97D", roughness: 0.78 });
const deckLineMat = new THREE.MeshStandardMaterial({ color: "#9E8660", roughness: 0.85 });
const ropeMat = new THREE.MeshStandardMaterial({ color: "#3a3028", roughness: 0.95 });
const doorMat = new THREE.MeshStandardMaterial({
  color: "#2A2520",
  side: THREE.DoubleSide,
  roughness: 0.9,
});
const stakeMat = new THREE.MeshStandardMaterial({ color: "#5a4a3a", roughness: 0.85 });

const DECK_H = 0.12;     // deck thickness (m)
const POST_DIA = 0.10;   // 10cm wood post diameter
const RIDGE_DIA = 0.12;  // ridge beam diameter

// Build the two A-frame roof slopes as a single BufferGeometry (one triangle pair per side)
function makeRoofGeo(hW: number, hL: number, eaveY: number, ridgeY: number) {
  const g = new THREE.BufferGeometry();
  const verts = new Float32Array([
    // +x slope (right)
    0, ridgeY, -hL, // 0
    0, ridgeY, +hL, // 1
    +hW, eaveY, +hL, // 2
    +hW, eaveY, -hL, // 3
    // -x slope (left)
    0, ridgeY, -hL, // 4
    -hW, eaveY, -hL, // 5
    -hW, eaveY, +hL, // 6
    0, ridgeY, +hL, // 7
  ]);
  // Outward-facing winding for both sides (DoubleSide material so order matters less)
  const indices = [
    0, 2, 1, 0, 3, 2, // right slope
    4, 6, 5, 4, 7, 6, // left slope
  ];
  g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Build a gable wall (pentagon: deck → eave → ridge → eave → deck)
function makeGableGeo(hW: number, deckTop: number, eaveY: number, ridgeY: number, z: number) {
  const g = new THREE.BufferGeometry();
  const verts = new Float32Array([
    -hW, deckTop, z, // 0 bottom-left
    +hW, deckTop, z, // 1 bottom-right
    +hW, eaveY, z,   // 2 eave-right
    0, ridgeY, z,    // 3 ridge top
    -hW, eaveY, z,   // 4 eave-left
  ]);
  // Fan triangulation from vertex 0
  const indices = [0, 1, 2, 0, 2, 3, 0, 3, 4];
  g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function Tent({ width, length, ridgeHeight, wallHeight, accent }: Props) {
  const hW = width / 2;
  const hL = length / 2;
  const deckTop = DECK_H;
  const eaveY = deckTop + wallHeight;
  const ridgeY = deckTop + ridgeHeight;
  const ridgeAccent = ACCENT_RIDGE[accent];

  const ridgeAccentMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: ridgeAccent, roughness: 0.55, metalness: 0.15 }),
    [ridgeAccent]
  );

  const roofGeo = useMemo(() => makeRoofGeo(hW, hL, eaveY, ridgeY), [hW, hL, eaveY, ridgeY]);
  const gableFront = useMemo(
    () => makeGableGeo(hW, deckTop, eaveY, ridgeY, +hL),
    [hW, deckTop, eaveY, ridgeY, hL]
  );
  const gableBack = useMemo(
    () => makeGableGeo(hW, deckTop, eaveY, ridgeY, -hL),
    [hW, deckTop, eaveY, ridgeY, hL]
  );

  // Rafter geometry: from each gable eave corner up to the ridge
  // Length of rafter = sqrt(hW² + (ridgeHeight - wallHeight)²)
  const rafterLen = Math.hypot(hW, ridgeHeight - wallHeight);
  const rafterAngle = Math.atan2(ridgeHeight - wallHeight, hW); // angle from horizontal

  // Door dimensions (front gable, +z side)
  const doorW = Math.min(width * 0.42, 1.6);
  const doorH = wallHeight * 0.85;

  // Deck overhang for visual padding
  const deckOverhang = 0.5;
  const deckW = width + deckOverhang * 2;
  const deckL = length + deckOverhang * 2;

  return (
    <group>
      {/* ──── Deck ──── */}
      <mesh position={[0, DECK_H / 2, 0]} material={deckMat} castShadow receiveShadow>
        <boxGeometry args={[deckW, DECK_H, deckL]} />
      </mesh>
      {/* Deck plank lines (visual texture) */}
      {Array.from({ length: 7 }).map((_, i) => {
        const z = -deckL / 2 + (deckL / 7) * (i + 0.5);
        return (
          <mesh key={`plank-${i}`} position={[0, DECK_H + 0.001, z]} material={deckLineMat}>
            <boxGeometry args={[deckW, 0.003, 0.025]} />
          </mesh>
        );
      })}

      {/* ──── 4 corner wall posts ──── */}
      {[
        [-hW, -hL],
        [+hW, -hL],
        [-hW, +hL],
        [+hW, +hL],
      ].map(([x, z], i) => (
        <mesh
          key={`corner-${i}`}
          position={[x, deckTop + wallHeight / 2, z]}
          material={woodMat}
          castShadow
        >
          <cylinderGeometry args={[POST_DIA / 2, POST_DIA / 2, wallHeight, 14]} />
        </mesh>
      ))}

      {/* ──── 2 ridge posts (gable centers) ──── */}
      {[-hL, +hL].map((z, i) => (
        <mesh
          key={`ridgepost-${i}`}
          position={[0, deckTop + ridgeHeight / 2, z]}
          material={woodDarkMat}
          castShadow
        >
          <cylinderGeometry args={[POST_DIA / 2, POST_DIA / 2, ridgeHeight, 14]} />
        </mesh>
      ))}

      {/* ──── Ridge beam ──── */}
      <mesh
        position={[0, ridgeY, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={woodDarkMat}
        castShadow
      >
        <cylinderGeometry args={[RIDGE_DIA / 2, RIDGE_DIA / 2, length, 14]} />
      </mesh>

      {/* ──── Eave beams (long sides) ──── */}
      {[-hW, +hW].map((x, i) => (
        <mesh
          key={`eave-${i}`}
          position={[x, eaveY, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={woodMat}
          castShadow
        >
          <cylinderGeometry args={[POST_DIA / 2.4, POST_DIA / 2.4, length, 12]} />
        </mesh>
      ))}

      {/* ──── Eave beams (short sides / gable bottom of roof line) ──── */}
      {[-hL, +hL].map((z, i) => (
        <mesh
          key={`eave-short-${i}`}
          position={[0, eaveY, z]}
          rotation={[0, 0, Math.PI / 2]}
          material={woodMat}
          castShadow
        >
          <cylinderGeometry args={[POST_DIA / 2.4, POST_DIA / 2.4, width, 12]} />
        </mesh>
      ))}

      {/* ──── Rafters: 4 total (2 per gable, one each side) ──── */}
      {[-hL, +hL].map((z) =>
        ([-1, +1] as const).map((sign) => {
          const cx = (sign * hW) / 2;
          const cy = (eaveY + ridgeY) / 2;
          // Rotate about z so a Y-aligned cylinder lies along the rafter direction
          // Rafter goes from (sign*hW, eaveY, z) up to (0, ridgeY, z).
          // Direction vector in xy: (-sign*hW, ridgeY-eaveY)
          // Cylinder default points +y, so rotation about z = atan2(direction.x, direction.y)
          // We want angle such that +y_cyl maps to rafter direction.
          // Simplification: tilt by sign*rafterAngle from vertical → rotation about z = sign * (Math.PI/2 - rafterAngle) ? Let's just use explicit math:
          // Default pole is along +y. If we rotate about z by θ, +y goes to (sin θ, cos θ, 0).
          // We want it to go to direction (−sign*hW, (ridgeY−eaveY), 0) normalized.
          // dir = (−sign*hW, ridgeHeight−wallHeight)/rafterLen
          // sin θ = −sign*hW/rafterLen, cos θ = (ridgeHeight−wallHeight)/rafterLen
          const theta = Math.atan2(-sign * hW, ridgeHeight - wallHeight);
          return (
            <mesh
              key={`rafter-${z}-${sign}`}
              position={[cx, cy, z]}
              rotation={[0, 0, theta]}
              material={woodMat}
              castShadow
            >
              <cylinderGeometry args={[POST_DIA / 2.6, POST_DIA / 2.6, rafterLen, 12]} />
            </mesh>
          );
        })
      )}

      {/* ──── Roof canvas (both slopes in one geometry) ──── */}
      <mesh geometry={roofGeo} material={roofMat} castShadow receiveShadow />

      {/* ──── Long-side wall canvases ──── */}
      {[-hW, +hW].map((x, i) => (
        <mesh
          key={`wall-long-${i}`}
          position={[x, deckTop + wallHeight / 2, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={wallMat}
        >
          <planeGeometry args={[length, wallHeight]} />
        </mesh>
      ))}

      {/* ──── Gable walls (front and back, pentagon shape) ──── */}
      <mesh geometry={gableFront} material={wallMat} />
      <mesh geometry={gableBack} material={wallMat} />

      {/* ──── Front door (dark recess on +z gable) ──── */}
      <mesh
        position={[0, deckTop + doorH / 2, +hL + 0.005]}
        material={doorMat}
      >
        <planeGeometry args={[doorW, doorH]} />
      </mesh>
      {/* Door frame (slightly larger box around the door) */}
      <mesh
        position={[0, deckTop + doorH / 2, +hL + 0.003]}
        material={woodDarkMat}
      >
        <planeGeometry args={[doorW + 0.08, doorH + 0.08]} />
      </mesh>

      {/* ──── Ridge cap (accent-tinted strip along the ridge top) ──── */}
      <mesh position={[0, ridgeY + 0.04, 0]} material={ridgeAccentMat} castShadow>
        <boxGeometry args={[0.18, 0.06, length + 0.4]} />
      </mesh>

      {/* ──── Guy ropes (4 corner ropes to ground stakes) ──── */}
      {(
        [
          [-hW, -hL, -1, -1],
          [+hW, -hL, +1, -1],
          [-hW, +hL, -1, +1],
          [+hW, +hL, +1, +1],
        ] as const
      ).map(([px, pz, sx, sz], i) => {
        const stakeOut = 0.9;
        const stakeX = px + sx * stakeOut;
        const stakeZ = pz + sz * stakeOut;
        const ropeStart = new THREE.Vector3(px, eaveY, pz);
        const ropeEnd = new THREE.Vector3(stakeX, 0, stakeZ);
        const mid = ropeStart.clone().add(ropeEnd).multiplyScalar(0.5);
        const dir = ropeEnd.clone().sub(ropeStart);
        const len = dir.length();
        // Cylinder default points +y; build a quaternion to align +y with `dir`
        const q = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir.clone().normalize()
        );
        const e = new THREE.Euler().setFromQuaternion(q);
        return (
          <group key={`rope-${i}`}>
            <mesh position={mid.toArray()} rotation={[e.x, e.y, e.z]} material={ropeMat}>
              <cylinderGeometry args={[0.012, 0.012, len, 8]} />
            </mesh>
            <mesh position={[stakeX, 0.15, stakeZ]} material={stakeMat}>
              <cylinderGeometry args={[0.025, 0.008, 0.3, 8]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function SimpleTentModel(props: Props) {
  const { ridgeHeight, length } = props;
  const camDist = Math.max(length, props.width) * 1.5;
  return (
    <div className="w-full h-[400px] sm:h-[550px] lg:h-[650px] rounded-2xl overflow-hidden bg-gradient-to-b from-sky-100 via-amber-50/30 to-green-50">
      <Canvas
        shadows
        camera={{
          position: [camDist, ridgeHeight * 1.15, camDist],
          fov: 38,
        }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <hemisphereLight args={["#cfe6ff", "#3a3a2a", 0.4]} />
        <Suspense fallback={null}>
          <Tent {...props} />
          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.45}
            scale={Math.max(length, props.width) * 3}
            blur={2.4}
            far={6}
          />
          <Environment preset="sunset" />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={Math.max(length, props.width) * 0.9}
          maxDistance={Math.max(length, props.width) * 3.2}
          target={[0, ridgeHeight * 0.45, 0]}
        />
      </Canvas>
    </div>
  );
}
