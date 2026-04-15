"use client";

// Baradari Pavilion 3D model — a square Mughal-style open pavilion with
// 12 wooden columns (4 corners + 2 intermediates per side), 12 arched
// lintels (3 per side), and a low pyramid canvas roof.

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

type Accent = "amber" | "emerald" | "rose" | "sky";

interface Props {
  side: number;          // square side length in meters (e.g., 6)
  ridgeHeight: number;   // meters from ground to roof apex
  wallHeight: number;    // meters from ground to top of column / spring of arch
  accent: Accent;
}

const ACCENT_RIDGE: Record<Accent, string> = {
  amber: "#D4A437",
  emerald: "#3F8F6B",
  rose: "#C75A6E",
  sky: "#5E97C8",
};

// ── Materials (same family as the safari tents)
const woodMat = new THREE.MeshStandardMaterial({ color: "#C4A870", roughness: 0.7 });
const woodDarkMat = new THREE.MeshStandardMaterial({ color: "#8C6E48", roughness: 0.65 });
const archMat = new THREE.MeshStandardMaterial({ color: "#A8905A", roughness: 0.62 });
const roofMat = new THREE.MeshStandardMaterial({
  color: "#4F5E41",
  side: THREE.DoubleSide,
  roughness: 0.92,
});
const deckMat = new THREE.MeshStandardMaterial({ color: "#C4A97D", roughness: 0.78 });
const deckLineMat = new THREE.MeshStandardMaterial({ color: "#9E8660", roughness: 0.85 });
const baseMat = new THREE.MeshStandardMaterial({ color: "#7a6a55", roughness: 0.8 });

const DECK_H = 0.18;     // raised plinth
const COL_DIA = 0.20;    // 20cm column diameter
const ARCH_TUBE = 0.08;  // 8cm arch beam thickness

// Build the 4-triangle pyramid roof as a single BufferGeometry
function makePyramidRoof(half: number, eaveY: number, ridgeY: number, overhang: number) {
  const g = new THREE.BufferGeometry();
  const e = half + overhang; // outer eave extends past columns
  const verts = new Float32Array([
    // Apex
    0, ridgeY, 0,    // 0
    // Eave corners
    -e, eaveY, -e,   // 1
    +e, eaveY, -e,   // 2
    +e, eaveY, +e,   // 3
    -e, eaveY, +e,   // 4
  ]);
  // 4 triangles, all from apex outward, wound CCW when viewed from outside
  const indices = [
    0, 2, 1, // -z face
    0, 3, 2, // +x face
    0, 4, 3, // +z face
    0, 1, 4, // -x face
  ];
  g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function Pavilion({ side, ridgeHeight, wallHeight, accent }: Props) {
  const half = side / 2;
  const deckTop = DECK_H;
  const colTopY = deckTop + wallHeight;
  const ridgeY = deckTop + ridgeHeight;
  const ridgeAccent = ACCENT_RIDGE[accent];

  const ridgeAccentMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: ridgeAccent,
        roughness: 0.55,
        metalness: 0.15,
      }),
    [ridgeAccent]
  );

  // 12 column positions: 4 corners + 2 intermediates per side
  // Spacing: 4 columns per side at u ∈ {-half, -half/3, +half/3, +half}
  const u = [-half, -half / 3, +half / 3, +half];
  const columnPositions: [number, number][] = [];
  // South side (z = -half)
  for (const x of u) columnPositions.push([x, -half]);
  // North side (z = +half), skip corners (already added)
  for (const x of u.slice(1, 3)) columnPositions.push([x, +half]);
  // Wait — that only adds 4 + 2 = 6. Need to add the 2 north corners + 2 east + 2 west intermediates.
  // Restart:
  columnPositions.length = 0;
  // 4 corners
  columnPositions.push([-half, -half]);
  columnPositions.push([+half, -half]);
  columnPositions.push([+half, +half]);
  columnPositions.push([-half, +half]);
  // 2 intermediates per side (8 total)
  // South side z=-half: 2 intermediates at x = ±half/3
  columnPositions.push([-half / 3, -half]);
  columnPositions.push([+half / 3, -half]);
  // North side z=+half
  columnPositions.push([-half / 3, +half]);
  columnPositions.push([+half / 3, +half]);
  // West side x=-half
  columnPositions.push([-half, -half / 3]);
  columnPositions.push([-half, +half / 3]);
  // East side x=+half
  columnPositions.push([+half, -half / 3]);
  columnPositions.push([+half, +half / 3]);
  // Total: 4 + 8 = 12 ✓

  // Pre-build the half-torus arch geometry
  // (3 arches per side, span = side / 3, radius = span / 2)
  const archSpan = side / 3;
  const archRadius = archSpan / 2;
  const archGeo = useMemo(() => {
    return new THREE.TorusGeometry(archRadius, ARCH_TUBE, 12, 28, Math.PI);
  }, [archRadius]);

  // Pre-build the pyramid roof
  const roofOverhang = side * 0.12;
  const roofGeo = useMemo(
    () => makePyramidRoof(half, colTopY, ridgeY, roofOverhang),
    [half, colTopY, ridgeY, roofOverhang]
  );

  // Deck dimensions (slightly larger than column footprint)
  const deckOverhang = 0.5;
  const deckSide = side + deckOverhang * 2;
  const stepH = 0.06;

  // Arch positions: between each pair of adjacent columns on a side
  // On south side: arches at x = ±half/3 + 0 → centers at (-2/3 half, ?), (0, ?), (+2/3 half, ?)
  // Actually with 4 columns at -half, -half/3, +half/3, +half, the 3 arches sit between them.
  // Centers (mid of each adjacent pair):
  //   pair (-half, -half/3) → mid x = -half + (half - half/3)/2 = -half + (half*2/3)/2 = -half + half/3 = -2/3 half
  //   pair (-half/3, +half/3) → mid x = 0
  //   pair (+half/3, +half) → mid x = +2/3 half
  // Span between adjacent columns = half - half/3 = 2/3 half = side/3 ✓
  const archMidU = [(-2 / 3) * half, 0, (+2 / 3) * half];

  return (
    <group>
      {/* ──── Plinth / Deck ──── */}
      <mesh position={[0, DECK_H / 2, 0]} material={deckMat} castShadow receiveShadow>
        <boxGeometry args={[deckSide, DECK_H, deckSide]} />
      </mesh>
      {/* Plinth side band (slightly darker, gives the raised look) */}
      <mesh position={[0, DECK_H * 0.25, 0]} material={baseMat}>
        <boxGeometry args={[deckSide + 0.02, DECK_H * 0.5, deckSide + 0.02]} />
      </mesh>
      {/* Plank lines on the deck top */}
      {Array.from({ length: 8 }).map((_, i) => {
        const x = -deckSide / 2 + (deckSide / 8) * (i + 0.5);
        return (
          <mesh
            key={`plank-${i}`}
            position={[x, DECK_H + 0.001, 0]}
            material={deckLineMat}
          >
            <boxGeometry args={[0.025, 0.003, deckSide]} />
          </mesh>
        );
      })}

      {/* Steps in front (south side, z = -half - deckOverhang) */}
      {[0, 1].map((i) => {
        const sH = stepH;
        const sZ = -deckSide / 2 - sH * (i + 0.5);
        const sY = sH * (i + 0.5);
        return (
          <mesh key={`step-${i}`} position={[0, sY, sZ]} material={baseMat} castShadow receiveShadow>
            <boxGeometry args={[deckSide * 0.55, sH, sH]} />
          </mesh>
        );
      })}

      {/* ──── 12 columns ──── */}
      {columnPositions.map(([x, z], i) => (
        <group key={`col-${i}`}>
          {/* Square base block under each column */}
          <mesh
            position={[x, deckTop + 0.075, z]}
            material={woodDarkMat}
            castShadow
          >
            <boxGeometry args={[COL_DIA * 1.6, 0.15, COL_DIA * 1.6]} />
          </mesh>
          {/* Column shaft */}
          <mesh
            position={[x, deckTop + 0.15 + wallHeight / 2, z]}
            material={woodMat}
            castShadow
          >
            <cylinderGeometry args={[COL_DIA / 2, COL_DIA / 2, wallHeight, 18]} />
          </mesh>
          {/* Capital at the top (slightly wider block) */}
          <mesh
            position={[x, deckTop + 0.15 + wallHeight + 0.06, z]}
            material={woodDarkMat}
            castShadow
          >
            <boxGeometry args={[COL_DIA * 1.7, 0.12, COL_DIA * 1.7]} />
          </mesh>
        </group>
      ))}

      {/* ──── 12 arches (3 per side × 4 sides) ──── */}
      {/* South side (z = -half), arches face outward, span along x */}
      {archMidU.map((cx, i) => (
        <mesh
          key={`arch-s-${i}`}
          position={[cx, colTopY + 0.18, -half]}
          rotation={[0, 0, 0]}
          material={archMat}
          castShadow
          geometry={archGeo}
        />
      ))}
      {/* North side (z = +half) */}
      {archMidU.map((cx, i) => (
        <mesh
          key={`arch-n-${i}`}
          position={[cx, colTopY + 0.18, +half]}
          rotation={[0, 0, 0]}
          material={archMat}
          castShadow
          geometry={archGeo}
        />
      ))}
      {/* West side (x = -half), span along z → rotate torus 90° about y */}
      {archMidU.map((cz, i) => (
        <mesh
          key={`arch-w-${i}`}
          position={[-half, colTopY + 0.18, cz]}
          rotation={[0, Math.PI / 2, 0]}
          material={archMat}
          castShadow
          geometry={archGeo}
        />
      ))}
      {/* East side (x = +half) */}
      {archMidU.map((cz, i) => (
        <mesh
          key={`arch-e-${i}`}
          position={[+half, colTopY + 0.18, cz]}
          rotation={[0, Math.PI / 2, 0]}
          material={archMat}
          castShadow
          geometry={archGeo}
        />
      ))}

      {/* ──── Architrave beams along each side (the lintel that arches sit on) ──── */}
      {/* North + South: along x */}
      {[-half, +half].map((z, i) => (
        <mesh
          key={`lintel-ns-${i}`}
          position={[0, colTopY + 0.16, z]}
          material={woodDarkMat}
          castShadow
        >
          <boxGeometry args={[side + COL_DIA, 0.14, COL_DIA * 1.2]} />
        </mesh>
      ))}
      {/* East + West: along z */}
      {[-half, +half].map((x, i) => (
        <mesh
          key={`lintel-ew-${i}`}
          position={[x, colTopY + 0.16, 0]}
          material={woodDarkMat}
          castShadow
        >
          <boxGeometry args={[COL_DIA * 1.2, 0.14, side + COL_DIA]} />
        </mesh>
      ))}

      {/* ──── Pyramid canvas roof ──── */}
      <mesh
        geometry={roofGeo}
        material={roofMat}
        castShadow
        receiveShadow
        position={[0, 0.05, 0]}
      />

      {/* ──── Roof apex ornament (accent-tinted finial) ──── */}
      <mesh position={[0, ridgeY + 0.18, 0]} material={ridgeAccentMat} castShadow>
        <coneGeometry args={[0.18, 0.45, 8]} />
      </mesh>
      <mesh position={[0, ridgeY + 0.05, 0]} material={ridgeAccentMat} castShadow>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
    </group>
  );
}

export default function PavilionModel(props: Props) {
  const { side, ridgeHeight } = props;
  const camDist = side * 1.7;
  return (
    <div className="w-full h-[400px] sm:h-[550px] lg:h-[650px] rounded-2xl overflow-hidden bg-gradient-to-b from-emerald-50 via-cream to-cream">
      <Canvas
        shadows
        camera={{
          position: [camDist, ridgeHeight * 1.05, camDist],
          fov: 40,
        }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 14, 6]}
          intensity={1.1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <hemisphereLight args={["#cfe6ff", "#3a3a2a", 0.4]} />
        <Suspense fallback={null}>
          <Pavilion {...props} />
          <ContactShadows
            position={[0, 0, 0]}
            opacity={0.5}
            scale={side * 3.5}
            blur={2.4}
            far={6}
          />
          <Environment preset="park" />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={side * 0.9}
          maxDistance={side * 3.2}
          target={[0, ridgeHeight * 0.5, 0]}
        />
      </Canvas>
    </div>
  );
}
