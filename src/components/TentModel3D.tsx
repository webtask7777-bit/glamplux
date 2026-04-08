"use client";

import { useRef, useMemo, useState, useCallback, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

const W = 5, L = 7, WALL_H = 1.7, RIDGE_H = 4.3;
const hW = W / 2, hL = L / 2;
const PORCH = 2.0; // front veranda depth (meters)

// --- Materials (MeshPhysicalMaterial for realism) ---
const woodMat = new THREE.MeshPhysicalMaterial({ color: "#C4A870", roughness: 0.7, clearcoat: 0.05, clearcoatRoughness: 0.8 });
const woodDarkMat = new THREE.MeshPhysicalMaterial({ color: "#A8905A", roughness: 0.65, clearcoat: 0.08, clearcoatRoughness: 0.7 });
const metalMat = new THREE.MeshPhysicalMaterial({ color: "#808080", metalness: 0.85, roughness: 0.25, reflectivity: 0.6 });
const connectorBlackMat = new THREE.MeshPhysicalMaterial({ color: "#1a1a1a", roughness: 0.45, metalness: 0.4, clearcoat: 0.15, clearcoatRoughness: 0.4 });
const roofMat = new THREE.MeshPhysicalMaterial({ color: "#4F5E41", side: THREE.DoubleSide, roughness: 0.92, sheen: 0.15, sheenRoughness: 0.8, sheenColor: new THREE.Color("#6B7B5E") });
const wallMat = new THREE.MeshPhysicalMaterial({ color: "#EDE4D4", side: THREE.DoubleSide, roughness: 0.92, sheen: 0.15, sheenRoughness: 0.85, sheenColor: new THREE.Color("#F5EDE0") });
const glassMat = new THREE.MeshPhysicalMaterial({ color: "#D4EEF8", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.0, transmission: 0.85, thickness: 0.02, ior: 1.5, side: THREE.DoubleSide });
const frameMat = new THREE.MeshPhysicalMaterial({ color: "#3a3a3a", metalness: 0.7, roughness: 0.3, reflectivity: 0.5 });
const deckMat = new THREE.MeshPhysicalMaterial({ color: "#C4A97D", roughness: 0.72, clearcoat: 0.03, clearcoatRoughness: 0.9 });
const deckLineMat = new THREE.MeshPhysicalMaterial({ color: "#9E8660", roughness: 0.85 });
const ropeMat = new THREE.MeshPhysicalMaterial({ color: "#3a3028", roughness: 0.95 });
const strapMat = new THREE.MeshPhysicalMaterial({ color: "#8B7355", roughness: 0.75 });
const innerFabMat = new THREE.MeshPhysicalMaterial({ color: "#F5EDE0", side: THREE.DoubleSide, roughness: 0.98, transparent: true, opacity: 0.6, depthWrite: false, sheen: 0.08, sheenRoughness: 0.95, sheenColor: new THREE.Color("#FFF8F0") });
const grommetMat = new THREE.MeshPhysicalMaterial({ color: "#B5A642", metalness: 0.9, roughness: 0.15, reflectivity: 0.8 });
const webbingMat = new THREE.MeshPhysicalMaterial({ color: "#4A4A3A", roughness: 0.8 });

// --- Shared Geometries ---
const poleGeo = new THREE.CylinderGeometry(0.045, 0.048, 1, 16);
const gablePoleGeo = new THREE.CylinderGeometry(0.065, 0.068, 1, 16);
const deckGeo = new THREE.BoxGeometry(8, 0.08, 12);
const deckLineGeo = new THREE.BoxGeometry(8, 0.002, 0.02);
const eyeScrewGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12);
const stakeGeo = new THREE.CylinderGeometry(0.025, 0.008, 0.6, 8);
const ridgeCapGeo = new THREE.BoxGeometry(0.16, 0.06, 1);
const grommetGeo = new THREE.TorusGeometry(0.008, 0.003, 8, 16);
const dRingGeo = new THREE.TorusGeometry(0.012, 0.003, 8, 16);
const sleeveGeo = new THREE.CylinderGeometry(0.025, 0.025, 1, 10);

// Roof slope angle for connectors
const SLOPE_ANGLE = Math.atan2(RIDGE_H - WALL_H, hW); // ~46°

// ─── Realistic Connector Builders ───

// Flange ring geometry (collar between sleeve and arm)
const flangeGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.015, 16);
// Bolt head (hex-like disc on connector surface)
const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.006, 6);
const boltMat = new THREE.MeshPhysicalMaterial({ color: "#333333", metalness: 0.8, roughness: 0.3 });

function addConnectorBolts(g: THREE.Group, cx: number, cy: number, cz: number, r: number, count: number, face: 'x'|'y'|'z') {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.PI / count;
    const b = new THREE.Mesh(boltGeo, boltMat);
    if (face === 'y') {
      b.position.set(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
    } else if (face === 'x') {
      b.rotation.z = Math.PI / 2;
      b.position.set(cx, cy + Math.cos(a) * r, cz + Math.sin(a) * r);
    } else {
      b.rotation.x = Math.PI / 2;
      b.position.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cz);
    }
    g.add(b);
  }
}

// Base Bracket: cylindrical sleeve + square plate + 4 corner tabs + bolt holes
function buildBaseBracket(pos: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  // Main cylindrical sleeve (pole socket)
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.14, 16), connectorBlackMat);
  sleeve.position.set(0, 0.07, 0);
  g.add(sleeve);
  // Inner bore indicator (dark circle on top)
  const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.005, 16), boltMat);
  bore.position.set(0, 0.14, 0);
  g.add(bore);
  // Welded collar at sleeve base
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 16), connectorBlackMat);
  collar.position.set(0, 0.006, 0);
  g.add(collar);
  // Square base plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.2), connectorBlackMat);
  plate.position.set(0, 0.004, 0);
  g.add(plate);
  // 4 corner mounting tabs with bolt holes
  const tabGeo = new THREE.BoxGeometry(0.04, 0.006, 0.04);
  const holeGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8);
  for (const [tx, tz] of [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]]) {
    const tab = new THREE.Mesh(tabGeo, connectorBlackMat);
    tab.position.set(tx, 0.003, tz);
    g.add(tab);
    const hole = new THREE.Mesh(holeGeo, boltMat);
    hole.position.set(tx, 0.008, tz);
    g.add(hole);
  }
  // Bolts on sleeve (2 per bracket, front/back)
  addConnectorBolts(g, 0, 0.07, 0, 0.063, 4, 'y');
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

// T-Joint: vertical sleeve + 1-2 horizontal arms with flanges and bolts
function buildTJoint(pos: [number, number, number], arms: ('x' | 'z' | '-x' | '-z')[]): THREE.Group {
  const g = new THREE.Group();
  // Vertical sleeve (pole top socket)
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16), connectorBlackMat);
  g.add(sleeve);
  // Top cap (slightly wider)
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.01, 16), connectorBlackMat);
  cap.position.y = 0.08;
  g.add(cap);
  // Horizontal arms
  const armLen = 0.14;
  const armGeo = new THREE.CylinderGeometry(0.048, 0.048, armLen, 16);
  for (const dir of arms) {
    const arm = new THREE.Mesh(armGeo, connectorBlackMat);
    // Flange at junction
    const fl = new THREE.Mesh(flangeGeo, connectorBlackMat);
    if (dir === 'x' || dir === '-x') {
      arm.rotation.z = Math.PI / 2;
      const sign = dir === 'x' ? 1 : -1;
      arm.position.set(sign * armLen / 2, 0, 0);
      fl.rotation.z = Math.PI / 2;
      fl.position.set(sign * 0.02, 0, 0);
      // Bolt at arm end
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(sign * (armLen / 2 + 0.003), 0, 0);
      g.add(bolt);
    } else {
      arm.rotation.x = Math.PI / 2;
      const sign = dir === 'z' ? 1 : -1;
      arm.position.set(0, 0, sign * armLen / 2);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(0, 0, sign * 0.02);
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(0, 0, sign * (armLen / 2 + 0.003));
      g.add(bolt);
    }
    g.add(arm);
    g.add(fl);
  }
  addConnectorBolts(g, 0, 0, 0, 0.062, 4, 'y');
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

// Ridge Connector (Jumei style): vertical sleeve + 2 angled rafter sockets + ridge beam socket
function buildRidgeConnector(pos: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  // Central hub (slightly larger cylinder)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 16), connectorBlackMat);
  g.add(hub);
  // Top collar
  const topCol = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.008, 16), connectorBlackMat);
  topCol.position.y = 0.06;
  g.add(topCol);
  // Ridge beam socket (horizontal along Z axis — ridge direction)
  const ridgeSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 16), connectorBlackMat);
  ridgeSocket.rotation.x = Math.PI / 2;
  g.add(ridgeSocket);
  // Flanges at ridge socket ends
  const rfl1 = new THREE.Mesh(flangeGeo, connectorBlackMat);
  rfl1.rotation.x = Math.PI / 2; rfl1.position.z = 0.07; g.add(rfl1);
  const rfl2 = new THREE.Mesh(flangeGeo, connectorBlackMat);
  rfl2.rotation.x = Math.PI / 2; rfl2.position.z = -0.07; g.add(rfl2);
  // Left rafter socket (angled down-left at slope angle)
  const rafterSocketGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.14, 12);
  const raftL = new THREE.Mesh(rafterSocketGeo, connectorBlackMat);
  raftL.rotation.z = -(Math.PI / 2 - SLOPE_ANGLE); // angle pointing down-left
  raftL.position.set(-0.06, -0.03, 0);
  g.add(raftL);
  // Flange at left rafter junction
  const fll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 12), connectorBlackMat);
  fll.rotation.z = -(Math.PI / 2 - SLOPE_ANGLE);
  fll.position.set(-0.02, -0.01, 0);
  g.add(fll);
  // Right rafter socket (angled down-right)
  const raftR = new THREE.Mesh(rafterSocketGeo, connectorBlackMat);
  raftR.rotation.z = (Math.PI / 2 - SLOPE_ANGLE);
  raftR.position.set(0.06, -0.03, 0);
  g.add(raftR);
  const flr = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 12), connectorBlackMat);
  flr.rotation.z = (Math.PI / 2 - SLOPE_ANGLE);
  flr.position.set(0.02, -0.01, 0);
  g.add(flr);
  // Bolts on hub
  addConnectorBolts(g, 0, 0, 0, 0.067, 4, 'y');
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

// Eave Connector (90° elbow): horizontal beam socket + angled rafter socket
function buildEaveConnector(pos: [number, number, number], side: 'left' | 'right'): THREE.Group {
  const g = new THREE.Group();
  // Main horizontal socket (along eave beam, Z-axis)
  const hSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.12, 16), connectorBlackMat);
  hSocket.rotation.x = Math.PI / 2;
  g.add(hSocket);
  // Junction hub (slightly larger at the elbow)
  const hubGeo = new THREE.SphereGeometry(0.055, 12, 8);
  const hub = new THREE.Mesh(hubGeo, connectorBlackMat);
  g.add(hub);
  // Angled rafter socket (pointing up toward ridge)
  const rafterGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12);
  const rafter = new THREE.Mesh(rafterGeo, connectorBlackMat);
  const sign = side === 'left' ? 1 : -1;
  rafter.rotation.z = sign * (Math.PI / 2 - SLOPE_ANGLE);
  rafter.position.set(sign * 0.04, 0.04, 0);
  g.add(rafter);
  // Flange at rafter junction
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 12), connectorBlackMat);
  fl.rotation.z = sign * (Math.PI / 2 - SLOPE_ANGLE);
  fl.position.set(sign * 0.015, 0.015, 0);
  g.add(fl);
  // Bolts (3 on each socket end — upgraded from 2 for redundancy, fix S6)
  const b1 = new THREE.Mesh(boltGeo, boltMat);
  b1.rotation.x = Math.PI / 2; b1.position.z = 0.055; g.add(b1);
  const b2 = new THREE.Mesh(boltGeo, boltMat);
  b2.rotation.x = Math.PI / 2; b2.position.z = -0.055; g.add(b2);
  const b3 = new THREE.Mesh(boltGeo, boltMat);
  b3.rotation.x = Math.PI / 2; b3.position.z = 0; b3.position.y = 0.05; g.add(b3);
  g.position.set(pos[0], pos[1], pos[2]);
  return g;
}

function buildBeam(f: number[], t: number[], w: number, _d: number, mat: THREE.Material) {
  const dx = t[0] - f[0], dy = t[1] - f[1], dz = t[2] - f[2];
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const radius = (w + _d) / 4; // average of width/depth as radius
  const geo = new THREE.CylinderGeometry(radius, radius * 1.02, len, 12);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((f[0] + t[0]) / 2, (f[1] + t[1]) / 2, (f[2] + t[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  return mesh;
}

function buildRope(f: number[], t: number[], mat: THREE.Material) {
  const mid = [(f[0]+t[0])/2, Math.min(f[1],t[1]) - 0.15, (f[2]+t[2])/2];
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(f[0], f[1], f[2]),
    new THREE.Vector3(mid[0], mid[1], mid[2]),
    new THREE.Vector3(t[0], t[1], t[2])
  );
  const geo = new THREE.TubeGeometry(curve, 12, 0.012, 6, false);
  return new THREE.Mesh(geo, mat);
}

// 9 assembly steps (0 = exploded, 1-8 = build sequence)
const STEPS = [
  { id: 0, label: "Parts View", hindi: "Alag Hisse" },
  { id: 1, label: "Foundation & Base", hindi: "Buniyaad & Base" },
  { id: 2, label: "Poles", hindi: "Khambe" },
  { id: 3, label: "Beams, Rails & Braces", hindi: "Beams, Rails & Braces" },
  { id: 4, label: "Frame Connectors", hindi: "Frame Connectors" },
  { id: 5, label: "Rafters & Ridge", hindi: "Rafters & Ridge Beam" },
  { id: 6, label: "Inner Fabric & GI Pipes", hindi: "Andar ka Kapda & GI Pipes" },
  { id: 7, label: "Exterior Fabric", hindi: "Bahar ka Kapda" },
  { id: 8, label: "Finishing", hindi: "Final Finishing" },
];

const EXPLODE_OFFSETS: Record<string, [number, number, number]> = {
  brackets: [0, -2, -8],
  poles: [-8, 0, 0],
  beams: [8, 0, 0],
  connectors: [6, 4, -6],
  rafters: [0, 6, -6],
  innerFabric: [-6, 4, 6],
  walls: [0, 0, 8],
  roof: [0, 8, 0],
  finishing: [0, -2, 10],
};

function AnimatedGroup({
  children,
  targetPos,
  targetOpacity,
}: {
  children: React.ReactNode;
  targetPos: [number, number, number];
  targetOpacity: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!ref.current) return;
    targetVec.set(targetPos[0], targetPos[1], targetPos[2]);
    ref.current.position.lerp(targetVec, 0.05);
    ref.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        if (child.material.transparent) {
          child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, targetOpacity, 0.05);
        }
      }
    });
  });

  return <group ref={ref}>{children}</group>;
}

function ShadowGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useMemo(() => {
    if (!ref.current) return;
    ref.current.traverse((c) => {
      if (c instanceof THREE.Mesh) { c.castShadow = true; c.receiveShadow = true; }
    });
  }, []);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.traverse((c) => {
      if (c instanceof THREE.Mesh && !c.castShadow) { c.castShadow = true; c.receiveShadow = true; }
    });
  });
  return <group ref={ref}>{children}</group>;
}

function PartLabel({ text, position, visible }: { text: string; position: [number, number, number]; visible: boolean }) {
  if (!visible) return null;
  return (
    <Html position={position} center distanceFactor={12}>
      <div className="bg-forest/90 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap font-medium pointer-events-none">
        {text}
      </div>
    </Html>
  );
}

// Bolt hole detail geometry (dark circle on connector surface)
const boltHoleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.002, 8);
const boltHoleMat = new THREE.MeshPhysicalMaterial({ color: "#0a0a0a", roughness: 0.9 });

function addBoltHoles(g: THREE.Group, pos: [number, number, number], count: number, radius: number, axis: 'x' | 'z') {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const bh = new THREE.Mesh(boltHoleGeo, boltHoleMat);
    if (axis === 'x') {
      bh.rotation.z = Math.PI / 2;
      bh.position.set(pos[0] + radius + 0.001, pos[1] + Math.cos(angle) * 0.04, pos[2] + Math.sin(angle) * 0.04);
    } else {
      bh.position.set(pos[0] + Math.cos(angle) * 0.04, pos[1] + 0.06 + radius + 0.001, pos[2] + Math.sin(angle) * 0.04);
    }
    g.add(bh);
  }
}

// Bracket positions (reused by stakes, connectors, finishing)
const BRACKET_POS: [number, number, number][] = [
  [-hW, 0, -hL], [hW, 0, -hL], [-hW, 0, hL], [hW, 0, hL],
  [-hW, 0, 0], [hW, 0, 0], [0, 0, -hL], [0, 0, hL],
];

// Rafter z-positions (5 evenly spaced)
const RAFTER_Z = Array.from({ length: 5 }, (_, i) => -hL + (L / 4) * i);

function TentAssembly({ step }: { step: number }) {
  // Step 1: Base Brackets (realistic: sleeve + plate + corner tabs + stakes)
  const brackets = useMemo(() => {
    const g = new THREE.Group();
    for (const p of BRACKET_POS) {
      g.add(buildBaseBracket(p));
      // Ground stake below each bracket
      const s = new THREE.Mesh(stakeGeo, connectorBlackMat);
      s.position.set(p[0], -0.06, p[2]);
      g.add(s);
    }
    return g;
  }, []);

  // Step 2: Poles (with realistic T-joint connectors at top)
  const poles = useMemo(() => {
    const g = new THREE.Group();
    // Wall corner poles: T-joint with arms along both beams
    // Left-back corner: arms in +x (end beam) and +z (side beam)
    const poleDefs: { p: [number, number, number]; h: number; gable: boolean; arms: ('x'|'z'|'-x'|'-z')[] }[] = [
      { p: [-hW, 0, -hL], h: WALL_H, gable: false, arms: ['x', 'z'] },
      { p: [hW, 0, -hL], h: WALL_H, gable: false, arms: ['-x', 'z'] },
      { p: [-hW, 0, hL], h: WALL_H, gable: false, arms: ['x', '-z'] },
      { p: [hW, 0, hL], h: WALL_H, gable: false, arms: ['-x', '-z'] },
      // Mid-wall poles: T-joint with arms along side beam only
      { p: [-hW, 0, 0], h: WALL_H, gable: false, arms: ['z', '-z'] },
      { p: [hW, 0, 0], h: WALL_H, gable: false, arms: ['z', '-z'] },
      // Gable poles: T-joint at ridge height (arms along end beams)
      { p: [0, 0, -hL], h: RIDGE_H, gable: true, arms: ['x', '-x'] },
      { p: [0, 0, hL], h: RIDGE_H, gable: true, arms: ['x', '-x'] },
    ];
    for (const d of poleDefs) {
      const m = new THREE.Mesh(d.gable ? gablePoleGeo : poleGeo, woodMat);
      m.scale.y = d.h;
      m.position.set(d.p[0], d.h / 2, d.p[2]);
      g.add(m);
      // Realistic T-joint connector at pole top
      g.add(buildTJoint([d.p[0], d.h, d.p[2]], d.arms));
    }
    // Front porch posts (2 vertical support columns at porch front edge)
    for (const px of [-hW, hW]) {
      const pp = new THREE.Mesh(poleGeo, woodMat);
      pp.scale.y = WALL_H;
      pp.position.set(px, WALL_H / 2, hL + PORCH);
      g.add(pp);
      g.add(buildTJoint([px, WALL_H, hL + PORCH], px < 0 ? ['x', '-z'] : ['-x', '-z']));
      g.add(buildBaseBracket([px, 0, hL + PORCH]));
    }
    return g;
  }, []);

  // Step 3: Beams, Rails & Braces
  const beamsGroup = useMemo(() => {
    const g = new THREE.Group();
    const beams = [
      { f: [-hW, WALL_H, -hL], t: [-hW, WALL_H, hL] },
      { f: [hW, WALL_H, -hL], t: [hW, WALL_H, hL] },
      { f: [-hW, WALL_H, -hL], t: [hW, WALL_H, -hL] },
      { f: [-hW, WALL_H, hL], t: [hW, WALL_H, hL] },
      { f: [-hW, WALL_H, 0], t: [hW, WALL_H, 0] },
    ];
    for (const x of beams) g.add(buildBeam(x.f, x.t, 0.1, 0.12, woodDarkMat));
    // Front porch beams (front cross beam + side beams connecting to main tent)
    g.add(buildBeam([-hW, WALL_H, hL + PORCH], [hW, WALL_H, hL + PORCH], 0.1, 0.12, woodDarkMat));
    g.add(buildBeam([-hW, WALL_H, hL], [-hW, WALL_H, hL + PORCH], 0.1, 0.12, woodDarkMat));
    g.add(buildBeam([hW, WALL_H, hL], [hW, WALL_H, hL + PORCH], 0.1, 0.12, woodDarkMat));
    const braces = [
      { f: [-hW, 0.3, -hL], t: [-hW, WALL_H - 0.2, -hL + 1.2] },
      { f: [hW, 0.3, -hL], t: [hW, WALL_H - 0.2, -hL + 1.2] },
      { f: [-hW, 0.3, hL], t: [-hW, WALL_H - 0.2, hL - 1.2] },
      { f: [hW, 0.3, hL], t: [hW, WALL_H - 0.2, hL - 1.2] },
    ];
    for (const x of braces) g.add(buildBeam(x.f, x.t, 0.06, 0.06, woodDarkMat));
    // King post: vertical support from center cross rail to ridge beam (reduces 7m span to 3.5m)
    g.add(buildBeam([0, WALL_H, 0], [0, RIDGE_H, 0], 0.11, 0.11, woodMat));
    // King post T-joint at top (connects to ridge beam)
    g.add(buildTJoint([0, RIDGE_H, 0], ['z', '-z']));
    // King post base bracket on cross rail
    const kpBaseSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), connectorBlackMat);
    kpBaseSleeve.position.set(0, WALL_H + 0.04, 0);
    g.add(kpBaseSleeve);
    const kpFlange = new THREE.Mesh(flangeGeo, connectorBlackMat);
    kpFlange.position.set(0, WALL_H + 0.005, 0);
    g.add(kpFlange);
    return g;
  }, []);

  // Step 4: Frame Connectors — realistic Jumei ridge + elbow eave connectors
  const connectorsGroup = useMemo(() => {
    const g = new THREE.Group();
    for (const z of RAFTER_Z) {
      // Jumei ridge connector (V-shaped with rafter + ridge beam sockets)
      g.add(buildRidgeConnector([0, RIDGE_H - 0.02, z]));
      // Eave elbow connectors (beam-to-rafter angle joint)
      g.add(buildEaveConnector([-hW + 0.02, WALL_H + 0.04, z], 'left'));
      g.add(buildEaveConnector([hW - 0.02, WALL_H + 0.04, z], 'right'));
    }
    return g;
  }, []);

  // Step 5: Rafters & Ridge Beam + Ridge Cap
  const raftersGroup = useMemo(() => {
    const g = new THREE.Group();
    // Ridge beam (extends over porch)
    g.add(buildBeam([0, RIDGE_H, -hL], [0, RIDGE_H, hL + PORCH], 0.12, 0.14, woodDarkMat));
    // Ridge cap (metal cover along ridge, extends over porch)
    const cap = new THREE.Mesh(ridgeCapGeo, metalMat);
    cap.position.set(0, RIDGE_H + 0.05, PORCH / 2);
    cap.scale.z = L + PORCH;
    g.add(cap);
    // Rafters + hurricane clips at ridge junction
    const clipGeo = new THREE.BoxGeometry(0.04, 0.08, 0.005);
    const clipTabGeo = new THREE.BoxGeometry(0.015, 0.04, 0.005);
    for (const z of RAFTER_Z) {
      g.add(buildBeam([-hW, WALL_H, z], [0, RIDGE_H, z], 0.08, 0.1, woodDarkMat));
      g.add(buildBeam([hW, WALL_H, z], [0, RIDGE_H, z], 0.08, 0.1, woodDarkMat));
      // Hurricane clip (galvanized steel strap) — left rafter at ridge
      const clipL = new THREE.Mesh(clipGeo, metalMat);
      clipL.position.set(-0.07, RIDGE_H - 0.06, z);
      clipL.rotation.z = -(Math.PI / 2 - SLOPE_ANGLE) * 0.3;
      g.add(clipL);
      const clipTabL = new THREE.Mesh(clipTabGeo, metalMat);
      clipTabL.position.set(-0.04, RIDGE_H + 0.01, z);
      g.add(clipTabL);
      // Hurricane clip — right rafter at ridge
      const clipR = new THREE.Mesh(clipGeo, metalMat);
      clipR.position.set(0.07, RIDGE_H - 0.06, z);
      clipR.rotation.z = (Math.PI / 2 - SLOPE_ANGLE) * 0.3;
      g.add(clipR);
      const clipTabR = new THREE.Mesh(clipTabGeo, metalMat);
      clipTabR.position.set(0.04, RIDGE_H + 0.01, z);
      g.add(clipTabR);
      // Collar tie (truss horizontal member connecting rafter pair)
      // At 60% height between wall and ridge for proper truss triangle
      const tieH = WALL_H + (RIDGE_H - WALL_H) * 0.6; // ~3.26m
      const tieHalfW = hW * (1 - (tieH - WALL_H) / (RIDGE_H - WALL_H)); // width at tie height
      g.add(buildBeam([-tieHalfW, tieH, z], [tieHalfW, tieH, z], 0.07, 0.07, woodDarkMat));
      // Collar tie connector plates (metal gusset at rafter-tie junction)
      const gussetGeo = new THREE.BoxGeometry(0.06, 0.06, 0.01);
      const gusL = new THREE.Mesh(gussetGeo, connectorBlackMat);
      gusL.position.set(-tieHalfW, tieH, z);
      g.add(gusL);
      const gusR = new THREE.Mesh(gussetGeo, connectorBlackMat);
      gusR.position.set(tieHalfW, tieH, z);
      g.add(gusR);
    }
    // 6 purlins (3 per slope) — horizontal beams along roof slope, extending over porch
    for (const t of [0.25, 0.5, 0.75]) {
      const pH = WALL_H + (RIDGE_H - WALL_H) * t;
      const pX = hW * (1 - t);
      // Left slope purlin
      g.add(buildBeam([-pX, pH, -hL], [-pX, pH, hL + PORCH], 0.06, 0.06, woodDarkMat));
      // Right slope purlin
      g.add(buildBeam([pX, pH, -hL], [pX, pH, hL + PORCH], 0.06, 0.06, woodDarkMat));
    }
    // Porch rafters (3 pairs across porch depth — visible from front)
    const porchRZ = [hL + 0.5, hL + 1.0, hL + 1.5, hL + 2.0];
    for (const z of porchRZ) {
      g.add(buildBeam([-hW, WALL_H, z], [0, RIDGE_H, z], 0.08, 0.1, woodDarkMat));
      g.add(buildBeam([hW, WALL_H, z], [0, RIDGE_H, z], 0.08, 0.1, woodDarkMat));
    }
    return g;
  }, []);

  // Step 6: Inner Fabric + GI Pipes
  const innerFabricGroup = useMemo(() => {
    const g = new THREE.Group();
    const inset = 0.15;
    // GI Pipes - horizontal metal cylinders inside tent
    // 5 sizes: 1170mm, 1500mm, 1770mm, 3080mm, 3300mm
    const pipes: { len: number; y: number; zPositions: number[] }[] = [
      { len: 1.17, y: 0.4, zPositions: [-2.5, 0, 2.5] },
      { len: 1.5, y: 0.8, zPositions: [-2.5, 0, 2.5] },
      { len: 1.77, y: 1.2, zPositions: [-2.5, 2.5] },
      { len: 3.08, y: 2.2, zPositions: [-1.5, 1.5] },
      { len: 3.3, y: 3.2, zPositions: [0] },
    ];
    const pipeGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 6);
    for (const pipe of pipes) {
      for (const z of pipe.zPositions) {
        // Pipe on left side
        const pL = new THREE.Mesh(pipeGeo, metalMat);
        pL.rotation.z = Math.PI / 2;
        pL.scale.y = pipe.len;
        pL.position.set(-(hW - inset - pipe.len / 2), pipe.y, z);
        g.add(pL);
        // Mirror on right side (for wall-level pipes)
        if (pipe.y <= WALL_H) {
          const pR = new THREE.Mesh(pipeGeo, metalMat);
          pR.rotation.z = Math.PI / 2;
          pR.scale.y = pipe.len;
          pR.position.set(hW - inset - pipe.len / 2, pipe.y, z);
          g.add(pR);
        }
      }
    }
    // Inner fabric panels (translucent, inset from outer walls)
    const iW = hW - inset;
    const iH = WALL_H - 0.05;
    // Left inner wall — BoxGeometry in YZ plane
    const iwGeo = new THREE.BoxGeometry(0.01, iH, L - 0.3);
    const lw = new THREE.Mesh(iwGeo, innerFabMat);
    lw.position.set(-iW, iH / 2, 0);
    g.add(lw);
    // Right inner wall
    const rw = new THREE.Mesh(iwGeo, innerFabMat);
    rw.position.set(iW, iH / 2, 0);
    g.add(rw);
    // Inner roof panels (2 sloped panels, inset from outer roof)
    const roofInset = 0.12;
    const ilg = new THREE.BufferGeometry();
    ilg.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
      -(hW - roofInset), WALL_H + 0.05, -(hL - roofInset),
      0, RIDGE_H - roofInset, -(hL - roofInset),
      0, RIDGE_H - roofInset, hL - roofInset,
      -(hW - roofInset), WALL_H + 0.05, hL - roofInset,
    ]), 3));
    ilg.setIndex([0, 1, 2, 0, 2, 3]);
    ilg.computeVertexNormals();
    g.add(new THREE.Mesh(ilg, innerFabMat));
    const irg = new THREE.BufferGeometry();
    irg.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
      hW - roofInset, WALL_H + 0.05, -(hL - roofInset),
      0, RIDGE_H - roofInset, -(hL - roofInset),
      0, RIDGE_H - roofInset, hL - roofInset,
      hW - roofInset, WALL_H + 0.05, hL - roofInset,
    ]), 3));
    irg.setIndex([0, 2, 1, 0, 3, 2]);
    irg.computeVertexNormals();
    g.add(new THREE.Mesh(irg, innerFabMat));
    // GI Pipe Sleeves - fabric channels around each pipe (sewn-in sleeves)
    const sleeveInstances: { pos: [number, number, number]; scaleY: number; rotZ: number }[] = [];
    for (const pipe of pipes) {
      for (const z of pipe.zPositions) {
        sleeveInstances.push({ pos: [-(hW - inset - pipe.len / 2), pipe.y, z], scaleY: pipe.len, rotZ: Math.PI / 2 });
        if (pipe.y <= WALL_H) {
          sleeveInstances.push({ pos: [hW - inset - pipe.len / 2, pipe.y, z], scaleY: pipe.len, rotZ: Math.PI / 2 });
        }
      }
    }
    const sleeveMesh = new THREE.InstancedMesh(sleeveGeo, innerFabMat, sleeveInstances.length);
    const sm = new THREE.Matrix4();
    const sq = new THREE.Quaternion();
    const se = new THREE.Euler();
    for (let i = 0; i < sleeveInstances.length; i++) {
      const si = sleeveInstances[i];
      se.set(0, 0, si.rotZ);
      sq.setFromEuler(se);
      sm.compose(new THREE.Vector3(...si.pos), sq, new THREE.Vector3(1, si.scaleY, 1));
      sleeveMesh.setMatrixAt(i, sm);
    }
    sleeveMesh.instanceMatrix.needsUpdate = true;
    g.add(sleeveMesh);
    return g;
  }, []);

  // Step 7: Walls (with front wall + back gable) + Roof
  const wallsGroup = useMemo(() => {
    const g = new THREE.Group();
    const th = 0.04; // wall fabric thickness
    // Side walls (left, right) — BoxGeometry with thickness for solid canvas look
    const sideGeo = new THREE.BoxGeometry(th, WALL_H, L);
    const lw = new THREE.Mesh(sideGeo, wallMat);
    lw.position.set(-hW + th / 2, WALL_H / 2, 0);
    g.add(lw);
    const rw = new THREE.Mesh(sideGeo, wallMat);
    rw.position.set(hW - th / 2, WALL_H / 2, 0);
    g.add(rw);
    // Back wall (solid)
    const backGeo = new THREE.BoxGeometry(W, WALL_H, th);
    const bw = new THREE.Mesh(backGeo, wallMat);
    bw.position.set(0, WALL_H / 2, -hL + th / 2);
    g.add(bw);
    // Front wall with door cutout (using ExtrudeGeometry for thickness)
    const frontShape = new THREE.Shape();
    frontShape.moveTo(-hW, 0);
    frontShape.lineTo(hW, 0);
    frontShape.lineTo(hW, WALL_H);
    frontShape.lineTo(-hW, WALL_H);
    frontShape.closePath();
    const doorHole = new THREE.Path();
    doorHole.moveTo(-1.0, 0);
    doorHole.lineTo(1.0, 0);
    doorHole.lineTo(1.0, 2.0);
    doorHole.lineTo(-1.0, 2.0);
    doorHole.closePath();
    frontShape.holes.push(doorHole);
    const fwGeo = new THREE.ExtrudeGeometry(frontShape, { depth: th, bevelEnabled: false });
    const fw = new THREE.Mesh(fwGeo, wallMat);
    fw.position.set(0, 0, hL);
    g.add(fw);
    // Front gable triangle (at wall line — porch is open in front)
    const fgShape = new THREE.Shape();
    fgShape.moveTo(-hW, WALL_H);
    fgShape.lineTo(hW, WALL_H);
    fgShape.lineTo(0, RIDGE_H);
    fgShape.closePath();
    const fgGeo = new THREE.ExtrudeGeometry(fgShape, { depth: th, bevelEnabled: false });
    const fg = new THREE.Mesh(fgGeo, wallMat);
    fg.position.set(0, 0, hL);
    g.add(fg);
    // Back gable triangle — extended to roof overhang edge (no porch at back)
    const bgOH = 0.6;
    const bgShape = new THREE.Shape();
    bgShape.moveTo(-(hW + bgOH), WALL_H);
    bgShape.lineTo(hW + bgOH, WALL_H);
    bgShape.lineTo(0, RIDGE_H + 0.05);
    bgShape.closePath();
    const bgGeo = new THREE.ExtrudeGeometry(bgShape, { depth: th, bevelEnabled: false });
    const bg = new THREE.Mesh(bgGeo, wallMat);
    bg.position.set(0, 0, -hL - bgOH - th);
    g.add(bg);
    // D-rings along wall top edges (sewn into fabric for frame attachment)
    const dRingPositions: { pos: [number, number, number]; rotX: number; rotY: number }[] = [];
    // Left wall D-rings
    for (let z = -hL; z <= hL; z += 0.6) {
      dRingPositions.push({ pos: [-hW - 0.01, WALL_H - 0.03, z], rotX: 0, rotY: Math.PI / 2 });
    }
    // Right wall D-rings
    for (let z = -hL; z <= hL; z += 0.6) {
      dRingPositions.push({ pos: [hW + 0.01, WALL_H - 0.03, z], rotX: 0, rotY: Math.PI / 2 });
    }
    // Back wall D-rings
    for (let x = -hW + 0.3; x <= hW - 0.3; x += 0.6) {
      dRingPositions.push({ pos: [x, WALL_H - 0.03, -hL - 0.01], rotX: Math.PI / 2, rotY: 0 });
    }
    // Front wall D-rings (skip door area)
    for (let x = -hW + 0.3; x <= hW - 0.3; x += 0.6) {
      if (x > -1.1 && x < 1.1) continue;
      dRingPositions.push({ pos: [x, WALL_H - 0.03, hL + 0.01], rotX: Math.PI / 2, rotY: 0 });
    }
    const dRingMesh = new THREE.InstancedMesh(dRingGeo, metalMat, dRingPositions.length);
    const dm = new THREE.Matrix4();
    const dq = new THREE.Quaternion();
    const de = new THREE.Euler();
    for (let i = 0; i < dRingPositions.length; i++) {
      const dr = dRingPositions[i];
      de.set(dr.rotX, dr.rotY, 0);
      dq.setFromEuler(de);
      dm.compose(new THREE.Vector3(...dr.pos), dq, new THREE.Vector3(1, 1, 1));
      dRingMesh.setMatrixAt(i, dm);
    }
    dRingMesh.instanceMatrix.needsUpdate = true;
    g.add(dRingMesh);
    return g;
  }, []);

  // Roof (increased overhang to 0.6m)
  const roofGroup = useMemo(() => {
    const g = new THREE.Group();
    const oh = 0.6;
    const foh = PORCH + oh; // front overhang includes porch
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
      -hW - oh, WALL_H, -hL - oh, 0, RIDGE_H + 0.05, -hL - oh,
      0, RIDGE_H + 0.05, hL + foh, -hW - oh, WALL_H, hL + foh,
    ]), 3));
    lg.setIndex([0, 1, 2, 0, 2, 3]);
    lg.computeVertexNormals();
    g.add(new THREE.Mesh(lg, roofMat));
    const rg = new THREE.BufferGeometry();
    rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
      hW + oh, WALL_H, -hL - oh, 0, RIDGE_H + 0.05, -hL - oh,
      0, RIDGE_H + 0.05, hL + foh, hW + oh, WALL_H, hL + foh,
    ]), 3));
    rg.setIndex([0, 2, 1, 0, 3, 2]);
    rg.computeVertexNormals();
    g.add(new THREE.Mesh(rg, roofMat));

    // --- SEWING CONSTRUCTION DETAILS ---

    // Seam lines on roof (3 per slope = 6 total, merged into one mesh)
    // Left slope: from (-hW-oh, WALL_H) to (0, RIDGE_H+0.05)
    const seamVerts: number[] = [];
    const seamIdx: number[] = [];
    const sThick = 0.008; // seam tape width on surface
    const seamNormL = new THREE.Vector3(-(RIDGE_H + 0.05 - WALL_H), hW + oh, 0).normalize().multiplyScalar(0.006);
    const seamNormR = new THREE.Vector3(RIDGE_H + 0.05 - WALL_H, hW + oh, 0).normalize().multiplyScalar(0.006);
    for (let side = 0; side < 2; side++) {
      const norm = side === 0 ? seamNormL : seamNormR;
      const sign = side === 0 ? -1 : 1;
      for (let s = 1; s <= 3; s++) {
        const t = s / 4;
        const sx = THREE.MathUtils.lerp(sign * (hW + oh), 0, t);
        const sy = THREE.MathUtils.lerp(WALL_H, RIDGE_H + 0.05, t);
        const base = seamVerts.length / 3;
        // Quad along z-axis at seam position, offset by normal
        seamVerts.push(
          sx + norm.x - sThick / 2, sy + norm.y, -hL - oh + norm.z,
          sx + norm.x + sThick / 2, sy + norm.y, -hL - oh + norm.z,
          sx + norm.x + sThick / 2, sy + norm.y, hL + foh + norm.z,
          sx + norm.x - sThick / 2, sy + norm.y, hL + foh + norm.z,
        );
        seamIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const seamGeo = new THREE.BufferGeometry();
    seamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(seamVerts), 3));
    seamGeo.setIndex(seamIdx);
    seamGeo.computeVertexNormals();
    g.add(new THREE.Mesh(seamGeo, webbingMat));

    // Grommets along eave edges (InstancedMesh)
    const grommetPositions: [number, number, number][] = [];
    for (let z = -hL - oh; z <= hL + foh; z += 0.5) {
      grommetPositions.push([-hW - oh + 0.02, WALL_H + 0.01, z]); // Left eave
      grommetPositions.push([hW + oh - 0.02, WALL_H + 0.01, z]);  // Right eave
    }
    const gMesh = new THREE.InstancedMesh(grommetGeo, grommetMat, grommetPositions.length);
    const gm2 = new THREE.Matrix4();
    const gq = new THREE.Quaternion();
    const ge = new THREE.Euler(Math.PI / 2, 0, 0);
    gq.setFromEuler(ge);
    for (let i = 0; i < grommetPositions.length; i++) {
      gm2.compose(new THREE.Vector3(...grommetPositions[i]), gq, new THREE.Vector3(1, 1, 1));
      gMesh.setMatrixAt(i, gm2);
    }
    gMesh.instanceMatrix.needsUpdate = true;
    g.add(gMesh);

    // Edge binding (webbing tape along eave edges, extended for porch)
    const fullLen = L + oh + foh;
    const bindGeo = new THREE.BoxGeometry(0.025, 0.005, fullLen);
    const bindL = new THREE.Mesh(bindGeo, webbingMat);
    bindL.position.set(-hW - oh + 0.01, WALL_H + 0.003, (foh - oh) / 2);
    g.add(bindL);
    const bindR = new THREE.Mesh(bindGeo, webbingMat);
    bindR.position.set(hW + oh - 0.01, WALL_H + 0.003, (foh - oh) / 2);
    g.add(bindR);

    // Drip edge / valance (fabric flap below eave, extended for porch)
    const dripGeo = new THREE.PlaneGeometry(fullLen, 0.12);
    const dripL = new THREE.Mesh(dripGeo, roofMat);
    dripL.position.set(-hW - oh, WALL_H - 0.06, (foh - oh) / 2);
    dripL.rotation.y = Math.PI / 2;
    g.add(dripL);
    const dripR = new THREE.Mesh(dripGeo, roofMat);
    dripR.position.set(hW + oh, WALL_H - 0.06, (foh - oh) / 2);
    dripR.rotation.y = -Math.PI / 2;
    g.add(dripR);

    // Reinforcement patches at roof corners (merged)
    const patchGeo = new THREE.PlaneGeometry(0.25, 0.25);
    const patchPositions: [number, number, number][] = [
      [-hW - oh + 0.15, WALL_H + 0.01, -hL - oh + 0.15],
      [-hW - oh + 0.15, WALL_H + 0.01, hL + oh - 0.15],
      [hW + oh - 0.15, WALL_H + 0.01, -hL - oh + 0.15],
      [hW + oh - 0.15, WALL_H + 0.01, hL + oh - 0.15],
    ];
    for (const pp of patchPositions) {
      const patch = new THREE.Mesh(patchGeo, strapMat);
      patch.position.set(pp[0], pp[1], pp[2]);
      patch.rotation.x = -Math.PI / 2;
      g.add(patch);
    }
    return g;
  }, []);

  // Step 8: Finishing (eye-screws, guy ropes, buckle straps, glass door)
  const finishingGroup = useMemo(() => {
    const g = new THREE.Group();
    // Eye-screws at ground level around tent perimeter
    const eyePositions: [number, number, number][] = [
      [-hW - 2.5, 0, -hL - 2.5],
      [hW + 2.5, 0, -hL - 2.5],
      [-hW - 2.5, 0, hL + 2.5],
      [hW + 2.5, 0, hL + 2.5],
      [-hW - 2.5, 0, 0],
      [hW + 2.5, 0, 0],
      [0, 0, -hL - 2.5],
      [0, 0, hL + 2.5],
      // 4 additional mid-eave anchors (structural upgrade S3)
      [-hW - 2.5, 0, -hL / 2],
      [hW + 2.5, 0, -hL / 2],
      [-hW - 2.5, 0, hL / 2],
      [hW + 2.5, 0, hL / 2],
    ];
    for (const ep of eyePositions) {
      const es = new THREE.Mesh(eyeScrewGeo, metalMat);
      es.position.set(ep[0], 0.02, ep[2]);
      g.add(es);
    }
    // Guy ropes (from tent corners/mid-beam to eye-screws)
    const ropeAnchors: [number, number, number][] = [
      [-hW, WALL_H, -hL],
      [hW, WALL_H, -hL],
      [-hW, WALL_H, hL],
      [hW, WALL_H, hL],
      [-hW, WALL_H, 0],
      [hW, WALL_H, 0],
      [0, RIDGE_H, -hL],
      [0, RIDGE_H, hL],
      // 4 additional mid-eave anchors (structural upgrade S3)
      [-hW, WALL_H, -hL / 2],
      [hW, WALL_H, -hL / 2],
      [-hW, WALL_H, hL / 2],
      [hW, WALL_H, hL / 2],
    ];
    for (let i = 0; i < ropeAnchors.length; i++) {
      g.add(buildRope(
        ropeAnchors[i] as number[],
        [eyePositions[i][0], 0.05, eyePositions[i][2]],
        ropeMat
      ));
    }
    // Buckle straps along roof edges (where roof meets frame)
    const strapGeo = new THREE.BoxGeometry(0.08, 0.04, 0.15);
    const strapPositions: [number, number, number][] = [
      [-hW, WALL_H + 0.03, -2.5],
      [-hW, WALL_H + 0.03, 0],
      [-hW, WALL_H + 0.03, 2.5],
      [hW, WALL_H + 0.03, -2.5],
      [hW, WALL_H + 0.03, 0],
      [hW, WALL_H + 0.03, 2.5],
    ];
    for (const sp of strapPositions) {
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.position.set(sp[0], sp[1], sp[2]);
      g.add(strap);
    }
    // Glass sliding door (dark grey aluminum frame, 3 panels)
    const dfg = new THREE.BoxGeometry(0.04, 2.0, 0.04);
    const dtg = new THREE.BoxGeometry(2.05, 0.04, 0.04);
    const dbg = new THREE.BoxGeometry(2.05, 0.04, 0.04);
    const glg = new THREE.PlaneGeometry(0.62, 1.92);
    // Door frame uprights (3 dividers for sliding panels)
    const d1 = new THREE.Mesh(dfg, frameMat); d1.position.set(-1.0, 1.0, hL + 0.02); g.add(d1);
    const d2 = new THREE.Mesh(dfg, frameMat); d2.position.set(-0.33, 1.0, hL + 0.02); g.add(d2);
    const d3 = new THREE.Mesh(dfg, frameMat); d3.position.set(0.33, 1.0, hL + 0.02); g.add(d3);
    const d4 = new THREE.Mesh(dfg, frameMat); d4.position.set(1.0, 1.0, hL + 0.02); g.add(d4);
    // Top and bottom rails
    const dt = new THREE.Mesh(dtg, frameMat); dt.position.set(0, 2.02, hL + 0.02); g.add(dt);
    const db = new THREE.Mesh(dbg, frameMat); db.position.set(0, 0.02, hL + 0.02); g.add(db);
    // 3 glass panels
    const gp1 = new THREE.Mesh(glg, glassMat); gp1.position.set(-0.665, 1.0, hL + 0.02); g.add(gp1);
    const gp2 = new THREE.Mesh(glg, glassMat); gp2.position.set(0, 1.0, hL + 0.02); g.add(gp2);
    const gp3 = new THREE.Mesh(glg, glassMat); gp3.position.set(0.665, 1.0, hL + 0.02); g.add(gp3);
    // Door handles (small vertical bars on center panel)
    const handleGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8);
    const hL1 = new THREE.Mesh(handleGeo, frameMat); hL1.position.set(-0.35, 1.0, hL + 0.04); g.add(hL1);
    const hR1 = new THREE.Mesh(handleGeo, frameMat); hR1.position.set(0.35, 1.0, hL + 0.04); g.add(hR1);
    // Door track (bottom rail groove)
    const trackGeo = new THREE.BoxGeometry(2.0, 0.01, 0.06);
    const track = new THREE.Mesh(trackGeo, frameMat); track.position.set(0, 0.005, hL + 0.02); g.add(track);
    // Front porch X-bracing railings (visible in finished product)
    const railH = 0.9;
    const railLen = 1.8;
    // Left railing (at porch front edge)
    const pz = hL + PORCH;
    g.add(buildBeam([-hW, 0.02, pz], [-hW, railH, pz], 0.04, 0.04, woodMat));
    g.add(buildBeam([-hW, railH, pz], [-0.6, railH, pz], 0.04, 0.04, woodMat));
    g.add(buildBeam([-hW, 0.15, pz], [-0.6, railH - 0.15, pz], 0.03, 0.03, woodMat));
    g.add(buildBeam([-hW, railH - 0.15, pz], [-0.6, 0.15, pz], 0.03, 0.03, woodMat));
    // Right railing
    g.add(buildBeam([hW, 0.02, pz], [hW, railH, pz], 0.04, 0.04, woodMat));
    g.add(buildBeam([hW, railH, pz], [0.6, railH, pz], 0.04, 0.04, woodMat));
    g.add(buildBeam([hW, 0.15, pz], [0.6, railH - 0.15, pz], 0.03, 0.03, woodMat));
    g.add(buildBeam([hW, railH - 0.15, pz], [0.6, 0.15, pz], 0.03, 0.03, woodMat));
    // Front awning roll-ups (rolled fabric on each side of entrance)
    const awningGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8);
    const awL = new THREE.Mesh(awningGeo, roofMat);
    awL.rotation.x = Math.PI / 2;
    awL.position.set(-1.5, WALL_H + 0.15, hL + PORCH + 0.3);
    g.add(awL);
    const awR = new THREE.Mesh(awningGeo, roofMat);
    awR.rotation.x = Math.PI / 2;
    awR.position.set(1.5, WALL_H + 0.15, hL + PORCH + 0.3);
    g.add(awR);
    return g;
  }, []);

  const getPos = (part: string, partStep: number): [number, number, number] => {
    if (step >= partStep) return [0, 0, 0];
    if (step === 0) return EXPLODE_OFFSETS[part] || [0, 0, 0];
    const off = EXPLODE_OFFSETS[part] || [0, 0, 0];
    return [off[0] * 0.6, off[1] * 0.6, off[2] * 0.6];
  };

  const getOpacity = (partStep: number) => {
    if (step >= partStep) return 1;
    return step === 0 ? 0.85 : 0.3;
  };

  const showLabels = step === 0;

  return (
    <group>
      {/* Step 1: Foundation & Base (brackets + stakes) */}
      <AnimatedGroup targetPos={getPos("brackets", 1)} targetOpacity={getOpacity(1)}>
        <primitive object={brackets} />
        <PartLabel text="Base Brackets & Stakes" position={[0, -1.5, -8]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 2: Poles */}
      <AnimatedGroup targetPos={getPos("poles", 2)} targetOpacity={getOpacity(2)}>
        <primitive object={poles} />
        <PartLabel text="Poles & Gable Poles" position={[-8, 2.5, 0]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 3: Beams, Rails & Braces */}
      <AnimatedGroup targetPos={getPos("beams", 3)} targetOpacity={getOpacity(3)}>
        <primitive object={beamsGroup} />
        <PartLabel text="Beams, Rails & Braces" position={[8, 2, 0]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 4: Frame Connectors */}
      <AnimatedGroup targetPos={getPos("connectors", 4)} targetOpacity={getOpacity(4)}>
        <primitive object={connectorsGroup} />
        <PartLabel text="Ridge & Eave Connectors" position={[6, 5.5, -6]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 5: Rafters & Ridge + Cap */}
      <AnimatedGroup targetPos={getPos("rafters", 5)} targetOpacity={getOpacity(5)}>
        <primitive object={raftersGroup} />
        <PartLabel text="Rafters, Ridge & Cap" position={[0, 10, -6]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 6: Inner Fabric & GI Pipes */}
      <AnimatedGroup targetPos={getPos("innerFabric", 6)} targetOpacity={getOpacity(6)}>
        <primitive object={innerFabricGroup} />
        <PartLabel text="Inner Fabric & GI Pipes" position={[-6, 5.5, 6]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 7: Exterior Fabric (walls + roof) */}
      <AnimatedGroup targetPos={getPos("walls", 7)} targetOpacity={getOpacity(7)}>
        <primitive object={wallsGroup} />
      </AnimatedGroup>
      <AnimatedGroup targetPos={getPos("roof", 7)} targetOpacity={getOpacity(7)}>
        <primitive object={roofGroup} />
        <PartLabel text="Walls & Roof Fabric" position={[0, 10, 0]} visible={showLabels} />
      </AnimatedGroup>

      {/* Step 8: Finishing (ropes, eye-screws, straps, door) */}
      <AnimatedGroup targetPos={getPos("finishing", 8)} targetOpacity={getOpacity(8)}>
        <primitive object={finishingGroup} />
        <PartLabel text="Ropes, Straps & Door" position={[0, -1.5, 10]} visible={showLabels} />
      </AnimatedGroup>
    </group>
  );
}

export default function TentModel3D() {
  const [step, setStep] = useState(0);

  const nextStep = useCallback(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), []);
  const prevStep = useCallback(() => setStep((s) => Math.max(s - 1, 0)), []);
  const autoAssemble = useCallback(() => {
    setStep(0);
    let i = 1;
    const interval = setInterval(() => {
      setStep(i);
      i++;
      if (i > STEPS.length - 1) clearInterval(interval);
    }, 1400);
  }, []);

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#87CEEB] to-[#C4A97D] relative">
      <div className="h-[500px] sm:h-[600px] lg:h-[650px]">
        <Canvas
          camera={{ position: [12, 7, 14], fov: 40 }}
          gl={{ antialias: true, powerPreference: "default", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
          dpr={[1, 2]}
          shadows
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[8, 12, 5]} intensity={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-far={40} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.001} />
          <directionalLight position={[-5, 8, -3]} intensity={0.4} color="#FFE4B5" />
          <directionalLight position={[0, 6, -8]} intensity={0.25} color="#E8D8C8" />
          <hemisphereLight color="#87CEEB" groundColor="#8B7355" intensity={0.35} />
          <Suspense fallback={null}>
            <Environment preset="forest" background={false} environmentIntensity={0.35} />
          </Suspense>
          <ContactShadows position={[0, -0.04, 1]} opacity={0.35} scale={20} blur={2.5} far={8} />

          <ShadowGroup>
            <TentAssembly step={step} />
          </ShadowGroup>

          {/* Wooden deck — individual planks with gaps */}
          {Array.from({ length: 24 }, (_, i) => {
            const pw = 0.48, gap = 0.02, z0 = -5 + 1;
            const zPos = z0 + i * (pw + gap) + pw / 2;
            const shade = i % 3 === 0 ? deckLineMat : deckMat;
            return (
              <mesh key={`plank-${i}`} position={[0, -0.04, zPos]} receiveShadow castShadow>
                <boxGeometry args={[8, 0.06, pw]} />
                <primitive object={shade} attach="material" />
              </mesh>
            );
          })}

          <OrbitControls
            enablePan={false}
            minDistance={6}
            maxDistance={22}
            minPolarAngle={0.2}
            maxPolarAngle={Math.PI / 2 - 0.05}
            target={[0, 2, 0]}
          />
        </Canvas>
      </div>

      {/* Step info overlay */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="bg-forest/90 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-lg">
          {step === 0 ? "All Parts (Exploded View)" : `Step ${step}/${STEPS.length - 1}: ${STEPS[step].label}`}
        </div>
        <div className="bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-lg">
          Drag to rotate &bull; Scroll to zoom
        </div>
      </div>

      {/* Controls */}
      <div className="bg-charcoal/95 backdrop-blur-sm px-4 py-4 sm:px-6">
        <div className="flex items-center gap-1 mb-3">
          {STEPS.map((s) => (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                s.id <= step ? "bg-brown-light" : "bg-white/20"
              } ${s.id === step ? "ring-2 ring-brown-light ring-offset-1 ring-offset-charcoal" : ""}`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={prevStep}
              disabled={step === 0}
              className="bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              &larr; Prev
            </button>
            <button
              onClick={nextStep}
              disabled={step === STEPS.length - 1}
              className="bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Next &rarr;
            </button>
          </div>

          <div className="text-white/70 text-xs hidden sm:block">
            {step === 0 && "Parts ka inspection — saare hisse alag-alag"}
            {step === 1 && "Base brackets aur stakes wooden deck par fix karo"}
            {step === 2 && "Brackets mein poles khade karo"}
            {step === 3 && "Beams, rails aur braces se frame jodo"}
            {step === 4 && "BLACK connectors se joints mazboot karo"}
            {step === 5 && "Ridge beam aur rafters lagao, ridge cap dhapo"}
            {step === 6 && "GI pipes fabric sleeves mein daalo, andar ka kapda lagao"}
            {step === 7 && "Roof canvas aur deewar ka kapda lagao"}
            {step === 8 && "Eye-screws, rassi, buckle straps, glass door lagao"}
          </div>

          <button
            onClick={autoAssemble}
            className="bg-brown hover:bg-brown-light text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Auto Assemble
          </button>
        </div>
      </div>
    </div>
  );
}
