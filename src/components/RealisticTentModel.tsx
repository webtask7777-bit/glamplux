"use client";

import React, { useRef, useMemo, useState, useCallback } from "react";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import {
  getWoodColorTexture, getWoodGrainNormalMap,
  getCanvasWeaveTexture, getCanvasWeaveNormalMap,
  getBrushedMetalTexture, getBrushedMetalNormalMap,
  getGrassTexture, getGravelTexture, getRugTexture,
  getPVCCoatedTexture, getPVCCoatedNormalMap,
  cloneWithRepeat,
} from "./tentTextures";
import { product } from "@/data/safari-tent-d2-series";
import {
  PART_REGISTRY,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  type PartCategory,
  type TentPart,
} from "@/data/tent-part-map";

// ═══════════════════════════════════════════════════════════════
// MODEL A — Compact Safari Tent (36 sqm) from Manufacturing Guide
// ═══════════════════════════════════════════════════════════════
const L = 8.53;
const W = 4.26;
const RIDGE_H = 3.65;
const WALL_H = 1.8;
const EAVE_OH = 0.6;
const DECK_H = 0.35;
const FRAME_COUNT = 4;
const FRAME_SPACING = 2.8;
const POLE_DIA = 0.10;     // 100mm — matches real Jumei tent thick bamboo/pine poles
const RIDGE_DIA = 0.12;    // 120mm ridge beam — thicker than wall poles
const CYL_SEG = 24;        // Cylinder segments — smooth round appearance (was 12)
const DOOR_W = 1.8;   // reduced from 2.0 to avoid overlap with gable poles
const DOOR_H = 1.8;   // porch beam height ke barabar
const WIN_W = 0.8;
const WIN_H = 0.6;
const hW = W / 2;
const SLOPE_ANGLE = Math.atan2(RIDGE_H - WALL_H, hW);

// Connector sleeve dimensions — MASSIVE black steel (defining visual feature of Jumei tent)
const SLEEVE_WALL = 0.028;    // 28mm wall thickness — chunky industrial look
const POLE_SLEEVE_OR = (POLE_DIA + 2 * SLEEVE_WALL) / 2;  // 0.078
const RIDGE_SLEEVE_OR = (RIDGE_DIA + 2 * SLEEVE_WALL) / 2; // 0.088
const SLEEVE_LEN = 0.28;     // 280mm sleeve length — prominent at every joint
const BOLT_R = 0.011;
const BOLT_H = 0.024;

// ═══════════════════════════════════════════════════════════════
// VIEW MODE SYSTEM — Sketchfab-style layer toggling
// ═══════════════════════════════════════════════════════════════
type ViewMode = "all" | "skeleton" | "roof" | "walls" | "interior" | "floor" | "exploded" | "xray" | "annotations" | "hardwareOnly" | "envelopeOnly";

// Which explode-layer each part belongs to (Y offset in exploded view)
const PART_EXPLODE_LAYER: Record<string, number> = {
  // Roof layer — floats up
  "roof-canvas": 4, "gable-triangle": 4, "roof-seams": 3.8, "eyelets": 3.5,
  // Frame layer — stays near original
  "ridge-beam": 2, "ridge-connector": 2, "rafters": 2, "strut-beams": 2,
  "purlins": 2, "hurricane-clips": 2, "ridge-cap": 2.5,
  "eave-beams": 1, "eave-connector": 1, "vertical-poles": 1,
  "gable-poles": 1, "side-rails": 0.5,
  "porch-posts": 1, "porch-beams": 1,
  // Wall layer — shifts slightly
  "wall-canvas": 0, "windows": 0, "door-frame": 0, "door-flap": 0,
  "door-zipper": 0, "door-binding": 0, "velcro-strips": 0, "edge-binding": 0, "ground-skirt": -0.5,
  // Inner layer
  "inner-fabric": -0.5, "gi-pipes": -0.5, "pipe-sleeves": -0.5, "hanging-tabs": -0.5,
  // Interior layer — drops down
  "bed": -2, "nightstand": -2, "sofa": -2, "coffee-table": -2,
  "dresser": -2, "wardrobe": -2, "luggage-rack": -2, "floor-rug": -2,
  "porch-swing": -1.5, "porch-table": -1.5, "glass-door": 0,
  // Base — drops most
  "wooden-deck": -3.5, "base-rails": -3.5, "base-brackets": -3.5,
  // Anchoring
  "guy-ropes": 3.5, "lateral-guy-lines": 3.5, "stakes": -3.5,
};

// Which parts are visible per view mode
const VIEW_MODE_PARTS: Record<ViewMode, string[] | "all"> = {
  all: "all",
  skeleton: [
    "ridge-beam", "ridge-connector", "rafters", "eave-beams", "eave-connector",
    "vertical-poles", "strut-beams", "base-rails", "base-brackets",
    "purlins", "porch-posts", "porch-beams", "hurricane-clips", "ridge-cap",
    "gable-poles", "side-rails",
    "guy-ropes", "lateral-guy-lines", "stakes",
  ],
  roof: [
    "roof-canvas", "gable-triangle", "roof-seams", "eyelets",
    "ridge-beam", "ridge-connector", "rafters", "eave-beams", "eave-connector",
    "vertical-poles", "strut-beams", "guy-ropes", "lateral-guy-lines", "stakes",
    "purlins", "porch-posts", "porch-beams", "hurricane-clips", "ridge-cap",
    "gable-poles", "side-rails",
  ],
  walls: [
    "wall-canvas", "gable-triangle", "windows", "door-frame", "door-flap", "glass-door", "door-zipper",
    "door-binding", "velcro-strips", "edge-binding", "ground-skirt",
    "vertical-poles", "eave-beams", "base-rails", "base-brackets", "eave-connector",
    "gable-poles", "side-rails",
    "guy-ropes", "lateral-guy-lines", "stakes",
  ],
  interior: [
    "bed", "nightstand", "sofa", "coffee-table", "dresser", "wardrobe",
    "luggage-rack", "floor-rug", "porch-swing", "porch-table",
    "inner-fabric", "gi-pipes", "pipe-sleeves",
    "hanging-tabs", "wooden-deck", "base-rails", "base-brackets",
    "vertical-poles", "eave-beams", "strut-beams", "rafters",
    "ridge-beam", "ridge-connector",
  ],
  floor: [
    "wooden-deck", "base-rails", "base-brackets", "floor-rug",
  ],
  exploded: "all",
  xray: "all",
  annotations: "all",
  hardwareOnly: [
    "ridge-connector", "eave-connector", "base-brackets", "door-frame",
    "eyelets", "door-zipper", "velcro-strips", "door-binding", "edge-binding",
    "hanging-tabs", "guy-ropes", "lateral-guy-lines", "stakes", "hurricane-clips", "ridge-cap",
    // Ghost reference frame (rendered at 12% opacity)
    "vertical-poles", "eave-beams", "ridge-beam", "base-rails", "rafters",
  ],
  envelopeOnly: [
    "roof-canvas", "wall-canvas", "gable-triangle", "windows", "door-flap",
    "ground-skirt", "inner-fabric", "pipe-sleeves", "roof-seams",
    "guy-ropes", "lateral-guy-lines", "stakes",
    // Ghost reference frame (rendered at 12% opacity)
    "vertical-poles", "eave-beams", "ridge-beam", "base-rails", "rafters",
  ],
};

// Assembly sequence for exploded view badges
const ASSEMBLY_SEQUENCE: Record<string, { step: number; phase: string }> = {
  "wooden-deck": { step: 1, phase: "Foundation" }, "base-rails": { step: 1, phase: "Foundation" },
  "base-brackets": { step: 2, phase: "Base Plates" },
  "vertical-poles": { step: 3, phase: "Wall Columns" }, "gable-poles": { step: 3, phase: "Wall Columns" }, "side-rails": { step: 3, phase: "Wall Columns" },
  "eave-beams": { step: 4, phase: "Wall Plates" }, "eave-connector": { step: 4, phase: "Wall Plates" },
  "rafters": { step: 5, phase: "Roof Frame" }, "ridge-beam": { step: 5, phase: "Roof Frame" }, "ridge-connector": { step: 5, phase: "Roof Frame" },
  "purlins": { step: 5, phase: "Roof Frame" }, "hurricane-clips": { step: 5, phase: "Roof Frame" }, "ridge-cap": { step: 5, phase: "Roof Frame" },
  "porch-posts": { step: 4, phase: "Wall Plates" }, "porch-beams": { step: 4, phase: "Wall Plates" },
  "strut-beams": { step: 6, phase: "Collar Ties" },
  "roof-canvas": { step: 7, phase: "Roof Membrane" }, "gable-triangle": { step: 7, phase: "Roof Membrane" }, "roof-seams": { step: 7, phase: "Roof Membrane" }, "eyelets": { step: 7, phase: "Roof Membrane" },
  "wall-canvas": { step: 8, phase: "Wall Skin" }, "door-frame": { step: 8, phase: "Wall Skin" }, "door-flap": { step: 8, phase: "Wall Skin" }, "windows": { step: 8, phase: "Wall Skin" }, "door-zipper": { step: 8, phase: "Wall Skin" }, "door-binding": { step: 8, phase: "Wall Skin" }, "velcro-strips": { step: 8, phase: "Wall Skin" }, "edge-binding": { step: 8, phase: "Wall Skin" },
  "ground-skirt": { step: 9, phase: "Sod Cloth" },
  "inner-fabric": { step: 10, phase: "Interior Liner" }, "gi-pipes": { step: 10, phase: "Interior Liner" }, "pipe-sleeves": { step: 10, phase: "Interior Liner" }, "hanging-tabs": { step: 10, phase: "Interior Liner" },
  "guy-ropes": { step: 11, phase: "Anchoring" }, "lateral-guy-lines": { step: 11, phase: "Anchoring" }, "stakes": { step: 11, phase: "Anchoring" },
  "bed": { step: 12, phase: "Fit-Out" }, "nightstand": { step: 12, phase: "Fit-Out" }, "sofa": { step: 12, phase: "Fit-Out" }, "coffee-table": { step: 12, phase: "Fit-Out" }, "dresser": { step: 12, phase: "Fit-Out" }, "wardrobe": { step: 12, phase: "Fit-Out" }, "luggage-rack": { step: 12, phase: "Fit-Out" }, "floor-rug": { step: 12, phase: "Fit-Out" },
  "porch-swing": { step: 13, phase: "Porch Furnishing" }, "porch-table": { step: 13, phase: "Porch Furnishing" },
  "glass-door": { step: 8, phase: "Wall Skin" },
};

const VIEW_MODES_ROW1: { mode: ViewMode; label: string; desc: string }[] = [
  { mode: "all", label: "All", desc: "Complete tent" },
  { mode: "skeleton", label: "Skeleton", desc: "Structural frame only" },
  { mode: "roof", label: "Roof", desc: "Roof membrane & frame" },
  { mode: "walls", label: "Walls", desc: "Wall envelope" },
  { mode: "interior", label: "Interior", desc: "Interior fit-out" },
  { mode: "floor", label: "Floor", desc: "Foundation platform" },
];

const VIEW_MODES_ROW2: { mode: ViewMode; label: string; desc: string }[] = [
  { mode: "exploded", label: "Exploded", desc: "Assembly sequence" },
  { mode: "xray", label: "X-Ray", desc: "See through fabric" },
  { mode: "annotations", label: "Annotated", desc: "All labels visible" },
  { mode: "hardwareOnly", label: "Hardware", desc: "Connections & fasteners only" },
  { mode: "envelopeOnly", label: "Envelope", desc: "Building envelope only" },
];

// ─── View Mode Context ───
const ViewModeContext = React.createContext<ViewMode>("all");

// ─── BOM lookup helper ───
function lookupBOM(part: TentPart) {
  if (part.fallback) return { name: part.label, ...part.fallback };
  if (!part.bomName) return null;
  const cats = ["wooden", "metal", "fabric", "hardware"] as const;
  for (const cat of cats) {
    const arr = product.parts[cat];
    if (!arr) continue;
    const found = arr.find((p: { name: string }) => p.name === part.bomName);
    if (found) return found;
  }
  return null;
}

// ─── Pole Component ───
function Pole({
  from, to, dia = POLE_DIA, color = "#D4A96A", roughness = 0.72, metalness = 0,
}: {
  from: [number, number, number]; to: [number, number, number];
  dia?: number; color?: string; roughness?: number; metalness?: number;
}) {
  const woodTex = useMemo(() => getWoodColorTexture(), []);
  const woodNorm = useMemo(() => getWoodGrainNormalMap(), []);
  const { position, quaternion, length } = useMemo(() => {
    const s = new THREE.Vector3(...from);
    const e = new THREE.Vector3(...to);
    const mid = s.clone().add(e).multiplyScalar(0.5);
    const dir = e.clone().sub(s);
    const len = dir.length();
    dir.normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return { position: mid.toArray() as [number, number, number], quaternion: q, length: len };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} castShadow receiveShadow>
      <cylinderGeometry args={[dia / 2, dia / 2 + 0.002, length, CYL_SEG]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} envMapIntensity={0.3} map={woodTex} normalMap={woodNorm} normalScale={new THREE.Vector2(0.3, 0.3)} />
    </mesh>
  );
}

// ─── Beam Component ───
function Beam({ from, to, w = 0.08, h = 0.08, color = "#B08B50" }: {
  from: [number, number, number]; to: [number, number, number];
  w?: number; h?: number; color?: string;
}) {
  const woodTex = useMemo(() => getWoodColorTexture(), []);
  const woodNorm = useMemo(() => getWoodGrainNormalMap(), []);
  const { position, quaternion, length } = useMemo(() => {
    const s = new THREE.Vector3(...from);
    const e = new THREE.Vector3(...to);
    const mid = s.clone().add(e).multiplyScalar(0.5);
    const dir = e.clone().sub(s);
    const len = dir.length();
    dir.normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return { position: mid.toArray() as [number, number, number], quaternion: q, length: len };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} castShadow receiveShadow>
      <boxGeometry args={[w, h, length]} />
      <meshStandardMaterial color={color} roughness={0.72} envMapIntensity={0.25} map={woodTex} normalMap={woodNorm} normalScale={new THREE.Vector2(0.3, 0.3)} />
    </mesh>
  );
}

// ─── Connectors ───
function BaseBracket({ pos }: { pos: [number, number, number] }) {
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const metalNorm = useMemo(() => getBrushedMetalNormalMap(), []);
  const mat = <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} normalMap={metalNorm} normalScale={new THREE.Vector2(0.2, 0.2)} />;
  const boltMat = <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />;
  return (
    <group position={pos}>
      {/* Thick flat base plate — prominent mounting flange */}
      <mesh position={[0, 0.007, 0]}>
        <cylinderGeometry args={[0.085, 0.09, 0.014, CYL_SEG]} />{mat}
      </mesh>
      {/* Vertical sleeve — pole inserts from above */}
      <mesh position={[0, 0.014 + SLEEVE_LEN / 2, 0]}>
        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
      </mesh>
      {/* 4 deck screw bolt heads — wider spacing to match flange */}
      {[[0.058, 0.058], [-0.058, 0.058], [0.058, -0.058], [-0.058, -0.058]].map(([bx, bz], i) => (
        <mesh key={`db-${i}`} position={[bx, 0.015, bz]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, 0.012, 6]} />{boltMat}
        </mesh>
      ))}
      {/* 2 pole-pinch bolt heads on sleeve, opposite sides */}
      {[1, -1].map((s, i) => (
        <mesh key={`pb-${i}`} position={[s * POLE_SLEEVE_OR, 0.014 + SLEEVE_LEN * 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
        </mesh>
      ))}
    </group>
  );
}

function EaveConnector({ pos, side, way, beamDir = 1 }: {
  pos: [number, number, number]; side: 1 | -1; way: 3 | 4; beamDir?: 1 | -1;
}) {
  // Cylindrical sleeves welded at junction — matches Jumei manufacturing guide
  // 3-way (end): pole + beam (one Z dir) + rafter
  // 4-way (mid): pole + beam (pass-through Z) + rafter
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const metalNorm = useMemo(() => getBrushedMetalNormalMap(), []);
  const mat = <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} normalMap={metalNorm} normalScale={new THREE.Vector2(0.2, 0.2)} />;
  const boltMat = <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />;

  // Rafter sleeve offset from junction along rafter direction
  const rOffX = -side * (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
  const rOffY = (SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);

  return (
    <group position={pos}>
      {/* Sleeve 1: Vertical — pole from below */}
      <mesh position={[0, -SLEEVE_LEN / 2, 0]}>
        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
      </mesh>
      {/* Vertical sleeve bolts */}
      {[1, -1].map((s, i) => (
        <mesh key={`vb-${i}`} position={[s * POLE_SLEEVE_OR, -SLEEVE_LEN * 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
        </mesh>
      ))}

      {/* Sleeve 2: Beam along Z */}
      {way === 4 ? (
        <>
          {/* 4-way: pass-through tube */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN * 1.5, CYL_SEG]} />{mat}
          </mesh>
          {/* Bolt pairs at both ends */}
          {[1, -1].map((zs, i) => (
            <mesh key={`bb-${i}`} position={[POLE_SLEEVE_OR, 0, zs * SLEEVE_LEN * 0.5]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
            </mesh>
          ))}
        </>
      ) : (
        <>
          {/* 3-way: single arm toward beamDir */}
          <mesh position={[0, 0, beamDir * SLEEVE_LEN / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
          </mesh>
          <mesh position={[POLE_SLEEVE_OR, 0, beamDir * SLEEVE_LEN * 0.5]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
          </mesh>
        </>
      )}

      {/* Sleeve 3: Rafter — angled along rafter direction (inward+up) */}
      {/* Euler Z rotation to align Y-axis with rafter: side * (π/2 - SLOPE_ANGLE) */}
      <mesh position={[rOffX, rOffY, 0]} rotation={[0, 0, side * (Math.PI / 2 - SLOPE_ANGLE)]}>
        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
      </mesh>
      {/* Rafter sleeve bolts — on Z faces (always perpendicular to rafter plane) */}
      {[1, -1].map((s, i) => (
        <mesh key={`rb-${i}`}
          position={[rOffX, rOffY, s * POLE_SLEEVE_OR]}
          rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
        </mesh>
      ))}
    </group>
  );
}

function RidgeConnector({ pos, way, beamDir = 1 }: { pos: [number, number, number]; way: 3 | 4; beamDir?: 1 | -1 }) {
  // Cylindrical sleeves only — inverted V + horizontal beam arm(s)
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const metalNorm = useMemo(() => getBrushedMetalNormalMap(), []);
  const mat = <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} normalMap={metalNorm} normalScale={new THREE.Vector2(0.2, 0.2)} />;
  const boltMat = <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />;

  // Rafter sleeve offsets (center of each sleeve arm from junction)
  const rOffX = (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
  const rOffY = (SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);

  return (
    <group position={pos}>
      {/* Left rafter sleeve — along left rafter direction */}
      <mesh rotation={[0, 0, -(Math.PI / 2 - SLOPE_ANGLE)]} position={[-rOffX, -rOffY, 0]}>
        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
      </mesh>
      {/* Left rafter bolts — Z faces */}
      {[1, -1].map((s, i) => (
        <mesh key={`lb-${i}`} position={[-rOffX, -rOffY, s * POLE_SLEEVE_OR]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
        </mesh>
      ))}

      {/* Right rafter sleeve — along right rafter direction */}
      <mesh rotation={[0, 0, Math.PI / 2 - SLOPE_ANGLE]} position={[rOffX, -rOffY, 0]}>
        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
      </mesh>
      {/* Right rafter bolts — Z faces */}
      {[1, -1].map((s, i) => (
        <mesh key={`rrb-${i}`} position={[rOffX, -rOffY, s * POLE_SLEEVE_OR]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
        </mesh>
      ))}

      {/* Ridge beam sleeve along Z */}
      {way === 4 ? (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[RIDGE_SLEEVE_OR, RIDGE_SLEEVE_OR, SLEEVE_LEN * 1.4, CYL_SEG]} />{mat}
          </mesh>
          {[1, -1].map((zs, i) => (
            <mesh key={`rbb-${i}`} position={[RIDGE_SLEEVE_OR, 0, zs * SLEEVE_LEN * 0.5]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
            </mesh>
          ))}
        </>
      ) : (
        <>
          <mesh position={[0, 0, beamDir * SLEEVE_LEN / 2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[RIDGE_SLEEVE_OR, RIDGE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />{mat}
          </mesh>
          <mesh position={[RIDGE_SLEEVE_OR, 0, beamDir * SLEEVE_LEN * 0.5]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[BOLT_R, BOLT_R, BOLT_H, 6]} />{boltMat}
          </mesh>
        </>
      )}
    </group>
  );
}

// ─── Roof Canvas (single piece — drapes over ridge) — PVC Coated Fabric 750G/M2 ───
// Subdivided mesh with natural catenary sag between rafter supports
function RoofSlopes({ bodyStart, bodyEnd }: { bodyStart: number; bodyEnd: number }) {
  const pvcTex = useMemo(() => getPVCCoatedTexture(), []);
  const pvcNorm = useMemo(() => getPVCCoatedNormalMap(), []);
  const geo = useMemo(() => {
    const porchExt = 2.0;
    const rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
    const rdx = hW / rafLen;
    const rdy = (RIDGE_H - WALL_H) / rafLen;
    const ext = EAVE_OH;
    const rw = hW + rdx * ext + POLE_DIA / 2 + 0.05;  // wraps past beam + connector sleeves
    const rf = bodyEnd + porchExt + EAVE_OH + 0.15, rb = bodyStart - EAVE_OH - 0.15;
    const ridgeY = RIDGE_H + RIDGE_DIA / 2 + 0.12;
    const rafterTipY = WALL_H - rdy * ext;
    const eaveY = rafterTipY + 0.11 / 2 + POLE_DIA / 2;
    const ohTipY = eaveY;
    const valH = 0.18;  // 180mm drip valance per manufacturing spec
    const valOff = POLE_DIA / 2 + 0.04;

    // ── Rafter support Z-positions — fabric rests on rafters here ──
    const fTotal = (FRAME_COUNT - 1) * FRAME_SPACING;
    const fStart = -fTotal / 2;
    const fzs = Array.from({ length: FRAME_COUNT }, (_, i) => fStart + i * FRAME_SPACING);
    const supportZs = [...fzs, bodyEnd + 2.0]; // frames + porch post
    const SAG = 0.055; // 5.5cm max sag at mid-slope between supports

    // Sag factor: 0 at rafter supports, peaks to 1 at midspan
    function sagAt(z: number): number {
      if (z <= supportZs[0] || z >= supportZs[supportZs.length - 1]) return 0;
      for (let si = 0; si < supportZs.length - 1; si++) {
        if (z >= supportZs[si] && z <= supportZs[si + 1]) {
          const t = (z - supportZs[si]) / (supportZs[si + 1] - supportZs[si]);
          return Math.sin(Math.PI * t);
        }
      }
      return 0;
    }

    // ── Z-slices: regular steps + exact support positions ──
    const zSet = new Set<string>();
    for (let z = rb; z <= rf + 0.001; z += 0.28) zSet.add(z.toFixed(4));
    for (const sz of supportZs) zSet.add(sz.toFixed(4));
    zSet.add(rf.toFixed(4));
    const zSlices = Array.from(zSet).map(Number).sort((a, b) => a - b);
    const nZ = zSlices.length;

    // ── 7 vertices per slice: valL, eaveL, midL, ridge, midR, eaveR, valR ──
    const V = 7;
    const midX = rw * 0.5;
    const midBaseY = (ohTipY + ridgeY) / 2;
    const totalW = 2 * (rw + valOff);
    const pos: number[] = [];
    const uvs: number[] = [];

    for (let i = 0; i < nZ; i++) {
      const z = zSlices[i];
      const s = sagAt(z);
      const vt = (z - rb) / (rf - rb);
      // 0: left valance bottom
      pos.push(-(rw + valOff), ohTipY - valH - s * SAG * 0.3, z);
      uvs.push(0, vt);
      // 1: left eave
      pos.push(-rw, ohTipY - s * SAG * 0.15, z);
      uvs.push(valOff / totalW, vt);
      // 2: left mid-slope (max sag here — unsupported between ridge beam & wall plate beam)
      pos.push(-midX, midBaseY - s * SAG, z);
      uvs.push(0.25, vt);
      // 3: ridge (continuous beam — almost no sag)
      pos.push(0, ridgeY - s * SAG * 0.02, z);
      uvs.push(0.5, vt);
      // 4: right mid-slope
      pos.push(midX, midBaseY - s * SAG, z);
      uvs.push(0.75, vt);
      // 5: right eave
      pos.push(rw, ohTipY - s * SAG * 0.15, z);
      uvs.push(1.0 - valOff / totalW, vt);
      // 6: right valance bottom
      pos.push(rw + valOff, ohTipY - valH - s * SAG * 0.3, z);
      uvs.push(1.0, vt);
    }

    // ── Indices: quad strips between adjacent Z-slices ──
    const idx: number[] = [];
    for (let i = 0; i < nZ - 1; i++) {
      const a = i * V, b = (i + 1) * V;
      for (let j = 0; j < V - 1; j++) {
        idx.push(a + j, a + j + 1, b + j + 1);
        idx.push(a + j, b + j + 1, b + j);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [bodyStart, bodyEnd]);

  // ── Shared roof-detail computation — consumed by all seam/stitch/hem overlays ──
  const roofDetail = useMemo(() => {
    const porchExt = 2.0;
    const rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
    const rdx = hW / rafLen;
    const rdy = (RIDGE_H - WALL_H) / rafLen;
    const ext = EAVE_OH;
    const rw = hW + rdx * ext + POLE_DIA / 2 + 0.05;
    const ridgeY = RIDGE_H + RIDGE_DIA / 2 + 0.12;
    const rafterTipY = WALL_H - rdy * ext;
    const ohTipY = rafterTipY + 0.11 / 2 + POLE_DIA / 2;
    const valH = 0.18;
    const valOff = POLE_DIA / 2 + 0.04;
    const SAG = 0.055;

    const rf = bodyEnd + porchExt + EAVE_OH + 0.15;
    const rb = bodyStart - EAVE_OH - 0.15;
    const fTotal = (FRAME_COUNT - 1) * FRAME_SPACING;
    const fStart = -fTotal / 2;
    const fzs = Array.from({ length: FRAME_COUNT }, (_, i) => fStart + i * FRAME_SPACING);
    const supportZs = [...fzs, bodyEnd + 2.0];

    const sagAt = (z: number): number => {
      if (z <= supportZs[0] || z >= supportZs[supportZs.length - 1]) return 0;
      for (let si = 0; si < supportZs.length - 1; si++) {
        if (z >= supportZs[si] && z <= supportZs[si + 1]) {
          const t = (z - supportZs[si]) / (supportZs[si + 1] - supportZs[si]);
          return Math.sin(Math.PI * t);
        }
      }
      return 0;
    };

    const zSet = new Set<string>();
    for (let z = rb; z <= rf + 0.001; z += 0.28) zSet.add(z.toFixed(4));
    for (const sz of supportZs) zSet.add(sz.toFixed(4));
    zSet.add(rf.toFixed(4));
    const zSlices = Array.from(zSet).map(Number).sort((a, b) => a - b);

    return { rw, ridgeY, ohTipY, valH, valOff, SAG, zSlices, sagAt };
  }, [bodyStart, bodyEnd]);

  return (
    <>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#2F3828" side={THREE.DoubleSide} roughness={0.55} metalness={0.05} envMapIntensity={0.3} map={pvcTex} normalMap={pvcNorm} normalScale={new THREE.Vector2(0.1, 0.1)} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
      </mesh>

      {/* ─── SEAM DETAILS — INTEGRATED WITH ROOF MEMBRANE ─── */}
      {/* Ridge cap stripe — 350mm band at apex, follows roof sag */}
      {useMemo(() => {
        const { ridgeY, SAG, zSlices, sagAt } = roofDetail;
        return zSlices.map((z) => {
          const s = sagAt(z);
          const y = ridgeY - s * SAG * 0.02 + 0.01;
          return (
            <mesh key={`ridge-stripe-${z.toFixed(2)}`} position={[0, y, z]}>
              <boxGeometry args={[0.35, 0.002, 0.28]} />
              <meshStandardMaterial color="#1a1a1a" side={THREE.DoubleSide} roughness={0.4} metalness={0.15} />
            </mesh>
          );
        });
      }, [roofDetail])}

      {/* Webbing hem stripe at valance bottom — 50mm nylon webbing, follows roof z-slices */}
      {useMemo(() => {
        const { rw, ohTipY, valH, valOff, SAG, zSlices, sagAt } = roofDetail;
        const hemX = rw + valOff + 0.025;
        return [-1, 1].flatMap((side) =>
          zSlices.map((z) => {
            const s = sagAt(z);
            const y = ohTipY - valH - s * SAG * 0.3 - 0.025;
            return (
              <mesh key={`hem-${side}-${z.toFixed(2)}`} position={[side * hemX, y, z]}>
                <boxGeometry args={[0.05, 0.003, 0.28]} />
                <meshStandardMaterial color="#3a3a2a" side={THREE.DoubleSide} roughness={0.65} metalness={0.02} />
              </mesh>
            );
          })
        );
      }, [roofDetail])}

      {/* ─── VISIBLE STITCHING — V-46 thread double stitch pattern ─── */}
      {/* Ridge cap double stitch: thin continuous thread lines inner + outer (18mm spacing) */}
      {useMemo(() => {
        const { ridgeY, SAG, zSlices, sagAt } = roofDetail;
        return zSlices.flatMap((z) => {
          const s = sagAt(z);
          const y = ridgeY - s * SAG * 0.02 + 0.01;
          return [
            <mesh key={`stitch-inner-${z.toFixed(2)}`} position={[0, y, z]} renderOrder={1}>
              <boxGeometry args={[0.003, 0.003, 0.28]} />
              <meshStandardMaterial color="#3d2817" side={THREE.DoubleSide} roughness={0.35} metalness={0.2} polygonOffset polygonOffsetFactor={1} />
            </mesh>,
            <mesh key={`stitch-outer-${z.toFixed(2)}`} position={[0, y - 0.018, z]} renderOrder={1}>
              <boxGeometry args={[0.003, 0.003, 0.28]} />
              <meshStandardMaterial color="#3d2817" side={THREE.DoubleSide} roughness={0.35} metalness={0.2} polygonOffset polygonOffsetFactor={1} />
            </mesh>
          ];
        });
      }, [roofDetail])}

      {/* Seam line stitching — thin thread lines along the longitudinal panel joints at 1/3 and 2/3 of the way down each slope. Placed on the actual roof surface (straight-line interpolation from ridge to eave, with the same piecewise sag factor as the canvas mesh midpoint). */}
      {useMemo(() => {
        const { rw, ridgeY, ohTipY, SAG, zSlices, sagAt } = roofDetail;
        // Sag factor along slope fraction f (0 at ridge, 1 at eave) — matches the canvas
        // 4-vertex polyline: 0.02 at ridge, 1.0 at mid-slope, 0.15 at eave.
        const sagFac = (f: number): number =>
          f <= 0.5 ? 0.02 + (1.0 - 0.02) * (f / 0.5) : 1.0 + (0.15 - 1.0) * ((f - 0.5) / 0.5);
        return [-1, 1].flatMap((side) =>
          [0.33, 0.67].flatMap((frac) => {
            const seamX = side * rw * frac;
            const slopeY = ridgeY * (1 - frac) + ohTipY * frac;
            const sf = sagFac(frac);
            return zSlices.map((z) => {
              const s = sagAt(z);
              const y = slopeY - s * SAG * sf + 0.005;
              return (
                <mesh key={`seam-stitch-${side}-${frac}-${z.toFixed(2)}`} position={[seamX, y, z]} renderOrder={1}>
                  <boxGeometry args={[0.003, 0.003, 0.28]} />
                  <meshStandardMaterial color="#3d2817" side={THREE.DoubleSide} roughness={0.35} metalness={0.2} polygonOffset polygonOffsetFactor={1} />
                </mesh>
              );
            });
          })
        );
      }, [roofDetail])}
    </>
  );
}

function GableTriangle({ z, ridgeY, wallTop }: { z: number; ridgeY: number; wallTop: number }) {
  // Fills the triangular gap between wall canvas top edge and roof canvas underside
  // Bottom edge = wall canvas top (WALL_H), sides = just outside poles, peak = roof canvas ridge
  const canvasTex = useMemo(() => getCanvasWeaveTexture(), []);
  const geo = useMemo(() => {
    const ox = hW + 0.01;  // match wall canvas X extent
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([
      -ox, wallTop, 0,   // v0: bottom-left (wall canvas top-left)
       ox, wallTop, 0,   // v1: bottom-right (wall canvas top-right)
       0,  ridgeY,  0,   // v2: peak (matches roof canvas ridge Y)
    ], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([
      0, 0,  1, 0,  0.5, 1,  // v0(left), v1(right), v2(peak)
    ], 2));
    g.setIndex([0, 1, 2]); g.computeVertexNormals();
    return g;
  }, [ridgeY, wallTop]);
  return <mesh geometry={geo} position={[0, 0, z]} castShadow receiveShadow><meshStandardMaterial color="#F5EDE0" side={THREE.DoubleSide} roughness={0.92} envMapIntensity={0.1} map={canvasTex} /></mesh>;
}

// ─── WALL CANVAS — single sewn sleeve wrapping all 4 sides with door cutout ───
function WallCanvas({ bodyStart, bodyEnd }: { bodyStart: number; bodyEnd: number }) {
  const canvasTex = useMemo(() => getCanvasWeaveTexture(), []);
  const canvasNorm = useMemo(() => getCanvasWeaveNormalMap(), []);
  const geo = useMemo(() => {
    const ox = hW + 0.01;   // just outside poles
    const dj = DOOR_W / 2;  // door jamb half-width
    const g = new THREE.BufferGeometry();
    // 12 vertices: 6 perimeter positions × 2 (bottom y=0, top y=WALL_H)
    g.setAttribute("position", new THREE.Float32BufferAttribute([
      -ox, 0,      bodyStart - 0.01,  // v0  front-left bottom
      -ox, WALL_H, bodyStart - 0.01,  // v1  front-left top
       ox, 0,      bodyStart - 0.01,  // v2  front-right bottom
       ox, WALL_H, bodyStart - 0.01,  // v3  front-right top
       ox, 0,      bodyEnd + 0.01,    // v4  back-right bottom
       ox, WALL_H, bodyEnd + 0.01,    // v5  back-right top
       dj, 0,      bodyEnd + 0.01,    // v6  door-right bottom
       dj, WALL_H, bodyEnd + 0.01,    // v7  door-right top
      -dj, 0,      bodyEnd + 0.01,    // v8  door-left bottom
      -dj, WALL_H, bodyEnd + 0.01,    // v9  door-left top
      -ox, 0,      bodyEnd + 0.01,    // v10 back-left bottom
      -ox, WALL_H, bodyEnd + 0.01,    // v11 back-left top
    ], 3));
    // UV perimeter unwrap — cumulative distance for U, height for V
    const depth = bodyEnd - bodyStart + 0.02;
    const frontW = 2 * ox;
    const backPartR = ox - dj;
    const backPartL = ox - dj;
    const u0 = 0;
    const u2 = frontW;
    const u4 = u2 + depth;
    const u6 = u4 + backPartR;
    const totalPerim = frontW + depth * 2 + backPartR + backPartL;
    const u8 = totalPerim - depth - backPartL;
    const u10 = totalPerim - depth;
    g.setAttribute("uv", new THREE.Float32BufferAttribute([
      u0,  0,   u0,  1,   // v0, v1
      u2,  0,   u2,  1,   // v2, v3
      u4,  0,   u4,  1,   // v4, v5
      u6,  0,   u6,  1,   // v6, v7
      u8,  0,   u8,  1,   // v8, v9
      u10, 0,   u10, 1,   // v10, v11
    ], 2));
    // 5 quads = 10 triangles (door gap between v6-v7 and v8-v9)
    g.setIndex([
      0, 2, 3,  0, 3, 1,       // front wall
      2, 4, 5,  2, 5, 3,       // right side
      4, 6, 7,  4, 7, 5,       // back-right of door
      8, 10, 11,  8, 11, 9,    // back-left of door
      10, 0, 1,  10, 1, 11,    // left side
    ]);
    g.computeVertexNormals();
    return g;
  }, [bodyStart, bodyEnd]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial color="#E8DCC8" side={THREE.DoubleSide} roughness={0.94} envMapIntensity={0.1} map={canvasTex} normalMap={canvasNorm} normalScale={new THREE.Vector2(0.15, 0.15)} />
    </mesh>
  );
}

// ─── INNER WALL LINING — beige fabric inside the wall poles ───
function InnerWallLining({ bodyStart, bodyEnd }: { bodyStart: number; bodyEnd: number }) {
  const canvasTex = useMemo(() => getCanvasWeaveTexture(), []);
  const geo = useMemo(() => {
    const ix = hW - 0.06;    // 6cm inward from wall poles
    const dj = DOOR_W / 2;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([
      -ix, 0,      bodyStart + 0.02,  // v0
      -ix, WALL_H, bodyStart + 0.02,  // v1
       ix, 0,      bodyStart + 0.02,  // v2
       ix, WALL_H, bodyStart + 0.02,  // v3
       ix, 0,      bodyEnd - 0.02,    // v4
       ix, WALL_H, bodyEnd - 0.02,    // v5
       dj, 0,      bodyEnd - 0.02,    // v6  door-right
       dj, WALL_H, bodyEnd - 0.02,    // v7
      -dj, 0,      bodyEnd - 0.02,    // v8  door-left
      -dj, WALL_H, bodyEnd - 0.02,    // v9
      -ix, 0,      bodyEnd - 0.02,    // v10
      -ix, WALL_H, bodyEnd - 0.02,    // v11
    ], 3));
    // UV perimeter unwrap
    const depth = bodyEnd - bodyStart - 0.04;
    const frontW = 2 * ix;
    const backPartR = ix - dj;
    const backPartL = ix - dj;
    const u0 = 0;
    const u2 = frontW;
    const u4 = u2 + depth;
    const u6 = u4 + backPartR;
    const totalPerim = frontW + depth * 2 + backPartR + backPartL;
    const u8 = totalPerim - depth - backPartL;
    const u10 = totalPerim - depth;
    g.setAttribute("uv", new THREE.Float32BufferAttribute([
      u0,  0,   u0,  1,   // v0, v1
      u2,  0,   u2,  1,   // v2, v3
      u4,  0,   u4,  1,   // v4, v5
      u6,  0,   u6,  1,   // v6, v7
      u8,  0,   u8,  1,   // v8, v9
      u10, 0,   u10, 1,   // v10, v11
    ], 2));
    g.setIndex([
      0, 2, 3,  0, 3, 1,       // front
      2, 4, 5,  2, 5, 3,       // right
      4, 6, 7,  4, 7, 5,       // back-right of door
      8, 10, 11,  8, 11, 9,    // back-left of door
      10, 0, 1,  10, 1, 11,    // left
    ]);
    g.computeVertexNormals();
    return g;
  }, [bodyStart, bodyEnd]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#F5EDE0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
    </mesh>
  );
}

// ─── INNER CEILING LINING — beige fabric under the rafters ───
function InnerCeilingLining({ bodyStart, bodyEnd }: { bodyStart: number; bodyEnd: number }) {
  const canvasTex = useMemo(() => getCanvasWeaveTexture(), []);
  const geo = useMemo(() => {
    const ix = hW - 0.06;                            // meets inner wall top
    const ridgeInY = RIDGE_H - 0.08;                 // slightly below ridge beam
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([
      -ix, WALL_H,   bodyStart + 0.02,  // v0 left-back eave
       0,  ridgeInY, bodyStart + 0.02,  // v1 ridge-back
       ix, WALL_H,   bodyStart + 0.02,  // v2 right-back eave
      -ix, WALL_H,   bodyEnd - 0.02,    // v3 left-front eave
       0,  ridgeInY, bodyEnd - 0.02,    // v4 ridge-front
       ix, WALL_H,   bodyEnd - 0.02,    // v5 right-front eave
    ], 3));
    // UV mapping — same pattern as roof slopes
    g.setAttribute("uv", new THREE.Float32BufferAttribute([
      1, 0,  0, 0,  1, 0,   // v0,v1,v2 (back: eave,ridge,eave)
      1, 1,  0, 1,  1, 1,   // v3,v4,v5 (front: eave,ridge,eave)
    ], 2));
    g.setIndex([0, 1, 4,  0, 4, 3,   1, 2, 5,  1, 5, 4]);
    g.computeVertexNormals();
    return g;
  }, [bodyStart, bodyEnd]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#F5EDE0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
    </mesh>
  );
}

// ═══════════════════════════════════════════════════════════════
// INTERACTIVE PART GROUP — wraps meshes, adds hover/click/highlight
// ═══════════════════════════════════════════════════════════════
function PartGroup({
  partId, children, labelPos,
  hoveredId, selectedId, onHover, onSelect,
}: {
  partId: string;
  children: React.ReactNode;
  labelPos: [number, number, number];
  hoveredId: string | null;
  selectedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const origOpacities = useRef<Map<THREE.Material, { opacity: number; transparent: boolean; depthWrite: boolean }>>(new Map());
  const viewMode = React.useContext(ViewModeContext);
  const visibleSet = VIEW_MODE_PARTS[viewMode];
  const isVisible = visibleSet === "all" || visibleSet.includes(partId);
  const explodeY = viewMode === "exploded" ? (PART_EXPLODE_LAYER[partId] ?? 0) : 0;
  const isHovered = hoveredId === partId;
  const isSelected = selectedId === partId;
  const isActive = isHovered || isSelected;
  const showLabel = isActive || viewMode === "annotations";

  const part = PART_REGISTRY.find(p => p.id === partId);
  const catColor = part ? CATEGORY_COLORS[part.category] : "#888";
  const assemblyInfo = ASSEMBLY_SEQUENCE[partId];

  // Apply emissive highlight + X-Ray mode opacity
  React.useEffect(() => {
    if (!groupRef.current) return;
    const emissive = new THREE.Color(isSelected ? "#FFD080" : isHovered ? "#FFE8B0" : "#000000");
    const intensity = isSelected ? 0.35 : isHovered ? 0.2 : 0;
    const isXray = viewMode === "xray";
    const isFabric = part?.category === "fabric";

    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        const mat = child.material;

        // Cache original opacity values
        if (!origOpacities.current.has(mat)) {
          origOpacities.current.set(mat, {
            opacity: mat.opacity,
            transparent: mat.transparent,
            depthWrite: mat.depthWrite,
          });
        }

        mat.emissive = emissive;
        mat.emissiveIntensity = intensity;

        // X-Ray: make fabric parts ghosted
        if (isXray && isFabric) {
          mat.opacity = 0.15;
          mat.transparent = true;
          mat.depthWrite = false;
        } else if ((viewMode === "hardwareOnly" || viewMode === "envelopeOnly") && part?.category === "wooden") {
          // Ghost structural reference in isolated modes
          mat.opacity = 0.12;
          mat.transparent = true;
          mat.depthWrite = false;
        } else {
          const orig = origOpacities.current.get(mat);
          if (orig) {
            mat.opacity = orig.opacity;
            mat.transparent = orig.transparent;
            mat.depthWrite = orig.depthWrite;
          }
        }
        mat.needsUpdate = true;
      }
    });
  }, [isHovered, isSelected, viewMode, part?.category]);

  const handlePointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(partId);
    document.body.style.cursor = "pointer";
  }, [partId, onHover]);

  const handlePointerOut = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    document.body.style.cursor = "auto";
  }, [onHover]);

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(partId);
  }, [partId, onSelect]);

  if (!isVisible) return null;

  return (
    <group
      ref={groupRef}
      position={explodeY ? [0, explodeY, 0] : undefined}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {children}
      {/* Part label — visible on hover/select, or always in annotations mode */}
      {showLabel && part && (
        <Html position={labelPos} center distanceFactor={viewMode === "annotations" ? 10 : 8} zIndexRange={[100, 0]}>
          <div style={{ pointerEvents: "none", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{
              width: 10, height: 10, borderRadius: "50%",
              background: catColor, border: "2px solid #fff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.4)",
            }} />
            <div style={{
              background: isSelected ? "rgba(217,119,6,0.95)" : viewMode === "annotations" ? "rgba(30,30,30,0.85)" : "rgba(0,0,0,0.8)",
              color: "#fff", padding: "3px 8px", borderRadius: 4,
              fontSize: viewMode === "annotations" ? 9 : 11, fontFamily: "sans-serif", fontWeight: 600,
              boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
            }}>{part.label}</div>
          </div>
        </Html>
      )}
      {/* Assembly sequence badge — only in exploded view */}
      {viewMode === "exploded" && assemblyInfo && (
        <Html position={[labelPos[0] - 0.3, labelPos[1] + 0.15, labelPos[2]]} center distanceFactor={8} zIndexRange={[101, 0]}>
          <div style={{
            pointerEvents: "none", width: 22, height: 22, borderRadius: "50%",
            background: "linear-gradient(135deg, #F59E0B, #D97706)",
            color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 800, fontFamily: "monospace",
            boxShadow: "0 2px 8px rgba(217,119,6,0.5)", border: "2px solid #fff",
          }}>{assemblyInfo.step}</div>
        </Html>
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// TENT SCENE — all geometry wrapped in PartGroups
// ═══════════════════════════════════════════════════════════════
function TentScene({
  hoveredId, selectedId, onHover, onSelect, viewMode,
}: {
  hoveredId: string | null; selectedId: string | null;
  onHover: (id: string | null) => void; onSelect: (id: string) => void;
  viewMode: ViewMode;
}) {
  const frameZs = useMemo(() => {
    const total = (FRAME_COUNT - 1) * FRAME_SPACING;
    const start = -total / 2;
    return Array.from({ length: FRAME_COUNT }, (_, i) => start + i * FRAME_SPACING);
  }, []);

  const bodyEnd = frameZs[FRAME_COUNT - 1];
  const bodyStart = frameZs[0];
  const deckW = W + 0.4;
  const deckL = L + 2.0 + 0.4;  // +2m porch extension

  // ─── Procedural textures (module-level singletons, useMemo just caches ref) ───
  const woodTex = useMemo(() => getWoodColorTexture(), []);
  const woodNorm = useMemo(() => getWoodGrainNormalMap(), []);
  const canvasTex = useMemo(() => getCanvasWeaveTexture(), []);
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const metalNorm = useMemo(() => getBrushedMetalNormalMap(), []);
  const grassTexOuter = useMemo(() => getGrassTexture(), []);
  const grassTexInner = useMemo(() => cloneWithRepeat(getGrassTexture(), 6, 6), []);
  const gravelTex = useMemo(() => getGravelTexture(), []);
  const rugTex = useMemo(() => getRugTexture(), []);
  const deckWoodTex = useMemo(() => cloneWithRepeat(getWoodColorTexture(), 16, 20), []);

  // ─── Shared roof canvas edge coordinates — rafter extends to drip valance line ───
  const porchExt = 2.0;
  const _rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
  const _rdx = hW / _rafLen;
  const _rdy = (RIDGE_H - WALL_H) / _rafLen;
  const _ext = EAVE_OH; // rafter overhang = full eave overhang (0.6m)
  const rw = hW + _rdx * _ext + POLE_DIA / 2 + 0.05;  // wraps past beam + connector sleeves
  const canvasRb = bodyStart;
  const canvasRf = bodyEnd + porchExt;
  const ridgeY = RIDGE_H + RIDGE_DIA / 2 + 0.12;
  const eaveY = WALL_H - _rdy * _ext + 0.11 / 2 + POLE_DIA / 2; // canvas at beam center level
  const ohTipY = eaveY;

  // shared interaction props
  const ip = { hoveredId, selectedId, onHover, onSelect };

  return (
    <group position={[0, -1.2, 0]}>
      {/* Ground — layered terrain for realism */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#5A7A42" roughness={0.98} map={grassTexOuter} />
      </mesh>
      {/* Inner grass ring — lighter */}
      <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#6B8E4A" roughness={0.96} map={grassTexInner} />
      </mesh>
      {/* Gravel pad under tent */}
      <mesh position={[0, -0.003, 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W + 2.5, L * 0.7 + 4]} />
        <meshStandardMaterial color="#9B9580" roughness={0.92} map={gravelTex} />
      </mesh>

      {/* ─── WOODEN DECK — individual planks like real tent (image 60/228) ─── */}
      <PartGroup partId="wooden-deck" labelPos={[0, DECK_H + 0.15, bodyEnd * 0.5]} {...ip}>
        {/* ─── DIAGONAL PARQUET DECK — 45° rotated planks in a tight grid, framed by a darker wood border ─── */}

        {/* Solid wood base plate — visible at the edges as a thin wood frame around the diagonal plank field */}
        <mesh position={[0, DECK_H - 0.016, 1.0]} receiveShadow>
          <boxGeometry args={[deckW, 0.006, deckL]} />
          <meshStandardMaterial color="#6E4A24" roughness={0.92} map={woodTex} />
        </mesh>

        {/* Diagonal plank field — every plank rotated +45° around Y, tiled on a diagonal grid */}
        {(() => {
          const plankL = 0.55;
          const plankW = 0.13;
          const plankT = 0.025;
          const gap = 0.004;
          const rot = Math.PI / 4; // +45°
          const stepL = plankL + gap;
          const stepW = plankW + gap;
          const sin45 = Math.SQRT1_2;
          const cos45 = Math.SQRT1_2;
          // Half the bounding-box extent of a 45°-rotated plank — plank cannot overhang past this
          const halfBbox = 0.707 * (plankL + plankW) / 2;
          const inset = halfBbox + 0.03; // 30mm visible wood-frame border of the base plate

          const planks: React.ReactNode[] = [];
          const deckCz = 1.0;
          const xMin = -deckW / 2 + inset;
          const xMax =  deckW / 2 - inset;
          const zMin = deckCz - deckL / 2 + inset;
          const zMax = deckCz + deckL / 2 - inset;

          // Range that guarantees full coverage of the inner deck area
          const range = Math.ceil(Math.max(deckL, deckW) / Math.min(stepL, stepW)) + 4;

          for (let i = -range; i <= range; i++) {
            for (let j = -range; j <= range; j++) {
              // Transform (i, j) grid into world-space diagonal by rotating +45°
              const cx = (i * stepL + j * stepW) * sin45;
              const cz = deckCz + (i * stepL - j * stepW) * cos45;
              if (cx < xMin || cx > xMax) continue;
              if (cz < zMin || cz > zMax) continue;

              // Varied wood shade for a natural parquet look
              const hash = Math.abs(i * 31 + j * 17) % 3;
              const shade = hash === 0 ? "#C4A47A" : hash === 1 ? "#B89870" : "#A88868";

              planks.push(
                <mesh
                  key={`dp-${i}-${j}`}
                  position={[cx, DECK_H, cz]}
                  rotation={[0, rot, 0]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[plankW, plankT, plankL]} />
                  <meshStandardMaterial
                    color={shade}
                    roughness={0.82}
                    envMapIntensity={0.15}
                    map={deckWoodTex}
                    normalMap={woodNorm}
                    normalScale={new THREE.Vector2(0.25, 0.25)}
                  />
                </mesh>
              );
            }
          }
          return planks;
        })()}

        {/* Deck support joists running along X (width) underneath */}
        {(() => {
          const joistSpacing = 0.5;
          const joistCount = Math.floor(deckL / joistSpacing);
          const startZ = 1.0 - deckL / 2 + joistSpacing / 2;
          const joists: React.ReactNode[] = [];
          for (let i = 0; i < joistCount; i++) {
            joists.push(
              <mesh key={`joist-${i}`} position={[0, DECK_H - 0.06, startZ + i * joistSpacing]}>
                <boxGeometry args={[deckW, 0.07, 0.06]} />
                <meshStandardMaterial color="#9A7850" roughness={0.85} map={woodTex} />
              </mesh>
            );
          }
          return joists;
        })()}
        {/* Edge trim boards — outer raised frame */}
        {[
          { p: [-deckW / 2, DECK_H + 0.015, 1.0], s: [0.05, 0.04, deckL] },
          { p: [deckW / 2, DECK_H + 0.015, 1.0], s: [0.05, 0.04, deckL] },
          { p: [0, DECK_H + 0.015, 1.0 + deckL / 2], s: [deckW, 0.04, 0.05] },
          { p: [0, DECK_H + 0.015, 1.0 - deckL / 2], s: [deckW, 0.04, 0.05] },
        ].map((e, i) => (
          <mesh key={`trim-${i}`} position={e.p as [number, number, number]}><boxGeometry args={e.s as [number, number, number]} /><meshStandardMaterial color="#A08050" roughness={0.8} map={woodTex} /></mesh>
        ))}
      </PartGroup>

      {/* ─── STRUCTURAL FRAME ─── */}
      <group position={[0, DECK_H, 0]}>

        {/* Base Brackets */}
        <PartGroup partId="base-brackets" labelPos={[-hW, 0.12, frameZs[0]]} {...ip}>          {frameZs.flatMap((fz, fi) => [
            <BaseBracket key={`bb-l-${fi}`} pos={[-hW, 0, fz]} />,
            <BaseBracket key={`bb-r-${fi}`} pos={[hW, 0, fz]} />,
          ])}
        </PartGroup>

        {/* Vertical Poles — extend up into eave connector vertical sleeve */}
        <PartGroup partId="vertical-poles" labelPos={[-hW - 0.15, WALL_H * 0.5, frameZs[1]]} {...ip}>          {frameZs.flatMap((fz, fi) => [
            <Pole key={`vp-l-${fi}`} from={[-hW, 0.15, fz]} to={[-hW, WALL_H, fz]} />,
            <Pole key={`vp-r-${fi}`} from={[hW, 0.15, fz]} to={[hW, WALL_H, fz]} />,
          ])}
        </PartGroup>

        {/* Eave 4-way connectors — wall column + rafter up + rafter down + horizontal Z beam (wall skin rail) */}
        <PartGroup partId="eave-connector" labelPos={[hW + 0.15, WALL_H + 0.1, frameZs[1]]} {...ip}>
          {/* Horizontal wall-top beams at ±hW, WALL_H — wall skin panels attach here */}
          <Pole from={[-hW, WALL_H, bodyStart]} to={[-hW, WALL_H, bodyEnd]} dia={POLE_DIA} />
          <Pole from={[hW, WALL_H, bodyStart]} to={[hW, WALL_H, bodyEnd]} dia={POLE_DIA} />
          {frameZs.flatMap((fz, fi) =>
            [-1, 1].map((side) => {
              // Rafter sleeve offsets — up toward ridge
              const rUpX = -side * (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
              const rUpY = (SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);
              // Rafter sleeve offsets — down toward overhang
              const rDnX = side * (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
              const rDnY = -(SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);
              const rafRot = side * (Math.PI / 2 - SLOPE_ANGLE);
              const isEnd = fi === 0 || fi === FRAME_COUNT - 1;
              const beamDir: number = fi === 0 ? 1 : -1;
              return (
              <group key={`ec-${side}-${fi}`} position={[side * hW, WALL_H, fz]}>
                {/* Central hub sphere */}
                <mesh><sphereGeometry args={[0.06, CYL_SEG, CYL_SEG]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} /></mesh>
                {/* Vertical sleeve — wall column (down) */}
                <mesh position={[0, -SLEEVE_LEN / 2, 0]}>
                  <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
                {/* Rafter sleeve UP — toward ridge */}
                <mesh position={[rUpX, rUpY, 0]} rotation={[0, 0, rafRot]}>
                  <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
                {/* Rafter sleeve DOWN — toward overhang */}
                <mesh position={[rDnX, rDnY, 0]} rotation={[0, 0, rafRot]}>
                  <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
                {/* Horizontal Z sleeve — wall-top beam pass-through (wall skin rail) */}
                {isEnd ? (
                  <mesh position={[0, 0, beamDir * SLEEVE_LEN / 2]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                ) : (
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN * 1.4, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                )}
              </group>
              );
            })
          )}
        </PartGroup>

        {/* Rafters — extend past eave connector sleeve (outward) and into ridge connector sleeve */}
        {/* Rafter direction unit vector: [hW, RIDGE_H-WALL_H] normalized */}
        <PartGroup partId="rafters" labelPos={[-hW * 0.5, (WALL_H + RIDGE_H) / 2, frameZs[2]]} {...ip}>          {frameZs.flatMap((fz, fi) => {
            const rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
            const dx = hW / rafLen;
            const dy = (RIDGE_H - WALL_H) / rafLen;
            const ext = EAVE_OH; // rafter extends to drip valance line — full eave overhang
            const stop = RIDGE_DIA / 2 + 0.01; // stop at ridge beam surface
            return [
              <Pole key={`raf-l-${fi}`} dia={0.11}
                from={[-hW - dx * ext, WALL_H - dy * ext, fz]}
                to={[-dx * stop, RIDGE_H - dy * stop, fz]} />,
              <Pole key={`raf-r-${fi}`} dia={0.11}
                from={[hW + dx * ext, WALL_H - dy * ext, fz]}
                to={[dx * stop, RIDGE_H - dy * stop, fz]} />,
            ];
          })}
        </PartGroup>

        {/* Ridge Connectors — end frames = 3-way, middle frames = 4-way */}
        {/* Ridge connectors now integrated into ridge-beam PartGroup above */}

        {/* Ridge Beam — at RIDGE_H, passes THROUGH 4-way connectors with rafters */}
        <PartGroup partId="ridge-beam" labelPos={[0, RIDGE_H + 0.15, 0]} {...ip}>          <Pole from={[0, RIDGE_H, bodyStart - EAVE_OH]} to={[0, RIDGE_H, bodyEnd + 2.0 + EAVE_OH]} dia={RIDGE_DIA} color="#B08B50" />
          {/* 4-way connectors: ridge beam (Z pass-through) + left rafter + right rafter */}
          {frameZs.map((fz, fi) => {
            const isEnd = fi === 0 || fi === FRAME_COUNT - 1;
            const beamDir: 1 | -1 = fi === 0 ? 1 : -1;
            return (
            <group key={`rbs-${fi}`} position={[0, RIDGE_H, fz]}>
              {/* Central hub */}
              <mesh><sphereGeometry args={[0.065, CYL_SEG, CYL_SEG]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} /></mesh>
              {/* Ridge beam sleeve along Z — 4-way: pass-through, 3-way: single arm */}
              {isEnd ? (
                <mesh position={[0, 0, beamDir * SLEEVE_LEN / 2]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[RIDGE_SLEEVE_OR, RIDGE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
              ) : (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[RIDGE_SLEEVE_OR, RIDGE_SLEEVE_OR, SLEEVE_LEN * 1.4, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
              )}
              {/* Left rafter sleeve — down-left along slope */}
              <mesh position={[-0.09 * Math.cos(SLOPE_ANGLE), -0.09 * Math.sin(SLOPE_ANGLE), 0]}
                rotation={[0, 0, Math.PI / 2 + SLOPE_ANGLE]}>
                <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, 0.18, CYL_SEG]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
              </mesh>
              {/* Right rafter sleeve — down-right along slope */}
              <mesh position={[0.09 * Math.cos(SLOPE_ANGLE), -0.09 * Math.sin(SLOPE_ANGLE), 0]}
                rotation={[0, 0, -(Math.PI / 2 + SLOPE_ANGLE)]}>
                <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, 0.18, CYL_SEG]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
            );
          })}
        </PartGroup>

        {/* Eave / Wall Plate Beams — at rafter tip (edge), ON TOP of rafter */}
        {(() => {
          const rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
          const rdx = hW / rafLen;
          const rdy = (RIDGE_H - WALL_H) / rafLen;
          const edgeX = hW + rdx * EAVE_OH; // rafter tip X
          const edgeRafY = WALL_H - rdy * EAVE_OH; // rafter center Y at tip
          const wpY = edgeRafY + 0.11 / 2 + POLE_DIA / 2; // on top of rafter at tip
          return (
        <PartGroup partId="eave-beams" labelPos={[edgeX + 0.15, wpY, (bodyStart + bodyEnd) / 2]} {...ip}>          <Pole from={[-edgeX, wpY, bodyStart - EAVE_OH + 0.10]} to={[-edgeX, wpY, bodyEnd + porchExt + EAVE_OH - 0.10]} />
          <Pole from={[edgeX, wpY, bodyStart - EAVE_OH + 0.10]} to={[edgeX, wpY, bodyEnd + porchExt + EAVE_OH - 0.10]} />
          {/* Steel connector sleeves at each frame junction + porch post */}
          {[...frameZs, bodyEnd + 2.0].flatMap((fz, fi) =>
            [-1, 1].map((side) => (
              <group key={`ebs${side}${fi}`} position={[side * edgeX, wpY, fz]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[POLE_DIA / 2 + 0.015, POLE_DIA / 2 + 0.015, SLEEVE_LEN * 1.3, CYL_SEG]} />
                  <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                </mesh>
              </group>
            ))
          )}
        </PartGroup>
          );
        })()}

        {/* Base Rails — round poles like all other frame members */}
        <PartGroup partId="base-rails" labelPos={[-hW, 0.06, (bodyStart + bodyEnd) / 2]} {...ip}>          <Pole from={[-hW, 0.06, bodyStart]} to={[-hW, 0.06, bodyEnd]} dia={0.08} color="#B08B50" />
          <Pole from={[hW, 0.06, bodyStart]} to={[hW, 0.06, bodyEnd]} dia={0.08} color="#B08B50" />
          <Pole from={[-hW, 0.06, bodyStart]} to={[hW, 0.06, bodyStart]} dia={0.08} color="#B08B50" />
          <Pole from={[-hW, 0.06, bodyEnd]} to={[hW, 0.06, bodyEnd]} dia={0.08} color="#B08B50" />
        </PartGroup>

        {/* Collar ties removed — not present in real Jumei tent */}

        {/* Side Rails + Diagonal Wall Braces — visible in image 120 "Rails and braces" */}
        <PartGroup partId="side-rails" labelPos={[-hW - 0.15, WALL_H * 0.45, 0]} {...ip}>
          {frameZs.slice(0, -1).map((fz, fi) => (
            <React.Fragment key={`rails-${fi}`}>
              {/* Horizontal mid-wall rails */}
              <Pole from={[-hW, WALL_H * 0.45, fz]} to={[-hW, WALL_H * 0.45, frameZs[fi + 1]]} dia={0.08} />
              <Pole from={[hW, WALL_H * 0.45, fz]} to={[hW, WALL_H * 0.45, frameZs[fi + 1]]} dia={0.08} />
              {/* Diagonal braces — from base of one frame to mid-rail of next frame */}
              <Pole from={[-hW, 0.06, fz]} to={[-hW, WALL_H * 0.45, frameZs[fi + 1]]} dia={0.05} color="#C8A060" />
              <Pole from={[hW, 0.06, fz]} to={[hW, WALL_H * 0.45, frameZs[fi + 1]]} dia={0.05} color="#C8A060" />
            </React.Fragment>
          ))}

          {/* ── Side rails: last wall column → porch post (both sides) ── */}
          {(() => {
            const porchZ = bodyEnd + 2.0;
            const lastFz = frameZs[frameZs.length - 1]; // bodyEnd
            const railH = WALL_H * 0.45;
            return (
              <>
                {/* Horizontal mid-wall rails — left & right */}
                <Pole from={[-hW, railH, lastFz]} to={[-hW, railH, porchZ]} dia={0.08} />
                <Pole from={[hW, railH, lastFz]} to={[hW, railH, porchZ]} dia={0.08} />
                {/* Diagonal braces */}
                <Pole from={[-hW, 0.06, lastFz]} to={[-hW, railH, porchZ]} dia={0.05} color="#C8A060" />
                <Pole from={[hW, 0.06, lastFz]} to={[hW, railH, porchZ]} dia={0.05} color="#C8A060" />
              </>
            );
          })()}

          {/* ── Front face rails: wall column → gable pole (sides of door, not blocking entry) ── */}
          {(() => {
            const gableX = DOOR_W / 2 + 0.02;
            const railH = WALL_H * 0.45;
            return (
              <>
                {/* Left wall column → left gable pole */}
                <Pole from={[-hW, railH, bodyEnd]} to={[-gableX, railH, bodyEnd]} dia={0.08} />
                {/* Right wall column → right gable pole */}
                <Pole from={[hW, railH, bodyEnd]} to={[gableX, railH, bodyEnd]} dia={0.08} />
                {/* Diagonal braces */}
                <Pole from={[-hW, 0.06, bodyEnd]} to={[-gableX, railH, bodyEnd]} dia={0.05} color="#C8A060" />
                <Pole from={[hW, 0.06, bodyEnd]} to={[gableX, railH, bodyEnd]} dia={0.05} color="#C8A060" />
              </>
            );
          })()}
        </PartGroup>

        {/* Gable Poles — back: center vertical / front: 2 poles flanking door (image 228) */}
        <PartGroup partId="gable-poles" labelPos={[0.15, RIDGE_H * 0.5, bodyStart]} {...ip}>
          {/* Back gable center pole removed */}
          {/* Front gable — 2 poles flanking door, straight up to rafter intersection */}
          {[-1, 1].map((side) => {
            const gx = side * (DOOR_W / 2 + 0.02);
            const absGx = DOOR_W / 2 + 0.02;
            // Rafter line: from (±hW, WALL_H) to (0, RIDGE_H) — find Y at gable pole X
            const junctionY = WALL_H + (hW - absGx) * (RIDGE_H - WALL_H) / hW;
            // Rafter sleeve offsets — same SLOPE_ANGLE as main rafters
            const SL = 0.16;
            const rUpX = -side * (SL / 2) * Math.cos(SLOPE_ANGLE);
            const rUpY = (SL / 2) * Math.sin(SLOPE_ANGLE);
            const rDnX = side * (SL / 2) * Math.cos(SLOPE_ANGLE);
            const rDnY = -(SL / 2) * Math.sin(SLOPE_ANGLE);
            const rafRot = side * (Math.PI / 2 - SLOPE_ANGLE);
            return (
              <React.Fragment key={`gable-front-${side}`}>
                {/* Straight pole from ground to rafter junction */}
                <Pole from={[gx, 0, bodyEnd]} to={[gx, junctionY, bodyEnd]} dia={0.10} />
                <BaseBracket pos={[gx, 0, bodyEnd]} />
                {/* 3-way connector at rafter junction — pole + rafter up + rafter down */}
                <group position={[gx, junctionY, bodyEnd]}>
                  <mesh><sphereGeometry args={[0.055, CYL_SEG, CYL_SEG]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} /></mesh>
                  {/* Vertical sleeve — pole from below */}
                  <mesh position={[0, -SL / 2, 0]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SL, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Rafter sleeve UP — toward ridge */}
                  <mesh position={[rUpX, rUpY, 0]} rotation={[0, 0, rafRot]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SL, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Rafter sleeve DOWN — toward eave overhang */}
                  <mesh position={[rDnX, rDnY, 0]} rotation={[0, 0, rafRot]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SL, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                </group>
              </React.Fragment>
            );
          })}
          {/* Gable-end horizontal rails + braces — BACK gable only (front gable has door opening) */}
          {/* Mid-wall horizontal rail — left half */}
          <Pole from={[-hW, WALL_H * 0.45, bodyStart]} to={[0, WALL_H * 0.45, bodyStart]} dia={0.06} />
          {/* Mid-wall horizontal rail — right half */}
          <Pole from={[0, WALL_H * 0.45, bodyStart]} to={[hW, WALL_H * 0.45, bodyStart]} dia={0.06} />
          {/* Diagonal brace — left: from base-rail up to mid-rail at gable pole */}
          <Pole from={[-hW, 0.06, bodyStart]} to={[0, WALL_H * 0.45, bodyStart]} dia={0.05} color="#C8A060" />
          {/* Diagonal brace — right: from base-rail up to mid-rail at gable pole */}
          <Pole from={[hW, 0.06, bodyStart]} to={[0, WALL_H * 0.45, bodyStart]} dia={0.05} color="#C8A060" />
        </PartGroup>

        {/* Purlins removed — not present in real tent */}

        {/* ─── PORCH / VERANDA — extends 2m forward from front frame ─── */}
        {(() => {
          const porchExt = 2.0;
          const porchZ = bodyEnd + porchExt;
          const porchPostH = WALL_H;
          return (
            <>
              {/* Porch Posts — 2 front columns with rafters + 3-way connectors */}
              <PartGroup partId="porch-posts" labelPos={[-hW - 0.15, porchPostH * 0.5, porchZ]} {...ip}>
                <Pole from={[-hW, 0.15, porchZ]} to={[-hW, porchPostH, porchZ]} />
                <Pole from={[hW, 0.15, porchZ]} to={[hW, porchPostH, porchZ]} />
                <BaseBracket pos={[-hW, 0, porchZ]} />
                <BaseBracket pos={[hW, 0, porchZ]} />

                {/* Porch rafters — same slope as main, overhang to EAVE_OH, stop at ridge surface */}
                {(() => {
                  const rafLen = Math.sqrt(hW * hW + (RIDGE_H - WALL_H) ** 2);
                  const dx = hW / rafLen;
                  const dy = (RIDGE_H - WALL_H) / rafLen;
                  const ext = EAVE_OH;
                  const stop = RIDGE_DIA / 2 + 0.01;
                  return [
                    <Pole key="praf-l" dia={0.11}
                      from={[-hW - dx * ext, WALL_H - dy * ext, porchZ]}
                      to={[-dx * stop, RIDGE_H - dy * stop, porchZ]} />,
                    <Pole key="praf-r" dia={0.11}
                      from={[hW + dx * ext, WALL_H - dy * ext, porchZ]}
                      to={[dx * stop, RIDGE_H - dy * stop, porchZ]} />,
                  ];
                })()}

                {/* 3-way eave connectors at porch post tops — column + rafter up + rafter down */}
                {[-1, 1].map((side) => {
                  const rUpX = -side * (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
                  const rUpY = (SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);
                  const rDnX = side * (SLEEVE_LEN / 2) * Math.cos(SLOPE_ANGLE);
                  const rDnY = -(SLEEVE_LEN / 2) * Math.sin(SLOPE_ANGLE);
                  const rafRot = side * (Math.PI / 2 - SLOPE_ANGLE);
                  return (
                    <group key={`pec-${side}`} position={[side * hW, WALL_H, porchZ]}>
                      <mesh><sphereGeometry args={[0.055, CYL_SEG, CYL_SEG]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} /></mesh>
                      {/* Vertical sleeve */}
                      <mesh position={[0, -SLEEVE_LEN / 2, 0]}>
                        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                      </mesh>
                      {/* Rafter sleeve UP */}
                      <mesh position={[rUpX, rUpY, 0]} rotation={[0, 0, rafRot]}>
                        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                      </mesh>
                      {/* Rafter sleeve DOWN */}
                      <mesh position={[rDnX, rDnY, 0]} rotation={[0, 0, rafRot]}>
                        <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, SLEEVE_LEN, CYL_SEG]} />
                        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                      </mesh>
                    </group>
                  );
                })}

                {/* 4-way ridge connector at porch Z — full Z pass-through + rafters (matching middle frames) */}
                <group position={[0, RIDGE_H, porchZ]}>
                  {/* Central hub — sphere at junction */}
                  <mesh>
                    <sphereGeometry args={[0.065, CYL_SEG, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Ridge Z-axis sleeve — full pass-through (4-way, not 3-way) */}
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[RIDGE_SLEEVE_OR, RIDGE_SLEEVE_OR, SLEEVE_LEN * 1.4, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Left rafter sleeve — down-left along slope */}
                  <mesh position={[-0.09 * Math.cos(SLOPE_ANGLE), -0.09 * Math.sin(SLOPE_ANGLE), 0]}
                    rotation={[0, 0, Math.PI / 2 + SLOPE_ANGLE]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, 0.18, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Right rafter sleeve — down-right along slope */}
                  <mesh position={[0.09 * Math.cos(SLOPE_ANGLE), -0.09 * Math.sin(SLOPE_ANGLE), 0]}
                    rotation={[0, 0, -(Math.PI / 2 + SLOPE_ANGLE)]}>
                    <cylinderGeometry args={[POLE_SLEEVE_OR, POLE_SLEEVE_OR, 0.18, CYL_SEG]} />
                    <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} />
                  </mesh>
                  {/* Bolts — 4 at ±90° in XY plane */}
                  {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, bi) => (
                    <React.Fragment key={`bolt-${bi}`}>
                      {/* Top bolt */}
                      <mesh position={[(RIDGE_SLEEVE_OR + BOLT_R + 0.002) * Math.cos(angle), (RIDGE_SLEEVE_OR + BOLT_R + 0.002) * Math.sin(angle), BOLT_H]}>
                        <cylinderGeometry args={[BOLT_R, BOLT_R * 0.95, BOLT_R * 2, 6]} />
                        <meshStandardMaterial color="#555" roughness={0.5} metalness={0.7} />
                      </mesh>
                      {/* Bottom bolt */}
                      <mesh position={[(RIDGE_SLEEVE_OR + BOLT_R + 0.002) * Math.cos(angle), (RIDGE_SLEEVE_OR + BOLT_R + 0.002) * Math.sin(angle), -BOLT_H]}>
                        <cylinderGeometry args={[BOLT_R, BOLT_R * 0.95, BOLT_R * 2, 6]} />
                        <meshStandardMaterial color="#555" roughness={0.5} metalness={0.7} />
                      </mesh>
                    </React.Fragment>
                  ))}
                </group>
              </PartGroup>

              {/* Porch beams removed — clean open porch */}
            </>
          );
        })()}

        {/* ─── HURRICANE CLIPS — steel straps at rafter-ridge junctions ─── */}
        <PartGroup partId="hurricane-clips" labelPos={[0.15, RIDGE_H - 0.1, frameZs[0]]} {...ip}>
          {frameZs.flatMap((fz, fi) =>
            [-1, 1].map((side) => (
              <mesh key={`hc-${fi}-${side}`} position={[side * 0.05, RIDGE_H - 0.02, fz]}>
                <boxGeometry args={[0.04, 0.08, 0.003]} />
                <meshStandardMaterial color="#B0B0B0" metalness={0.7} roughness={0.35} map={metalTex} />
              </mesh>
            ))
          )}
        </PartGroup>

        {/* Ridge cap removed — not needed, 3-way connectors at ridge instead */}

        {/* ─── ROOF CANVAS ─── */}
        <PartGroup partId="roof-canvas" labelPos={[-hW * 0.5, (WALL_H + RIDGE_H) / 2 + 0.2, bodyEnd * 0.4]} {...ip}>          <RoofSlopes bodyStart={bodyStart} bodyEnd={bodyEnd} />
        </PartGroup>


        {/* ─── WALL CANVAS ─── opaque cotton canvas, hangs from eave beam via clip-buckle straps ─── */}
        <PartGroup partId="wall-canvas" labelPos={[-hW - 0.15, WALL_H * 0.7, bodyEnd * 0.3]} {...ip}>          <WallCanvas bodyStart={bodyStart} bodyEnd={bodyEnd} />
          {/* Clip-buckle hanging straps along eave — left & right sides */}
          {[-1, 1].map((side) =>
            Array.from({ length: Math.floor((bodyEnd - bodyStart) / 0.5) + 1 }, (_, i) => bodyStart + i * 0.5)
              .filter(z => z <= bodyEnd)
              .map((dz, i) => (
                <group key={`hang-${side}-${i}`} position={[side * hW, 0, dz]}>
                  {/* Canvas tab — short fabric strip sewn to canvas top edge, wraps over eave beam */}
                  <mesh position={[side * 0.005, WALL_H + POLE_DIA / 4, 0]}>
                    <boxGeometry args={[0.025, POLE_DIA / 2 + 0.02, 0.04]} />
                    <meshStandardMaterial color="#D4C4A8" roughness={0.9} />
                  </mesh>
                  {/* Metal clip — spring clip that grips the eave beam */}
                  <mesh position={[side * 0.005, WALL_H + POLE_DIA / 2 + 0.01, 0]}>
                    <boxGeometry args={[0.018, 0.016, 0.03]} />
                    <meshStandardMaterial color="#777" metalness={0.7} roughness={0.3} />
                  </mesh>
                  {/* D-ring on canvas — visible brass ring */}
                  <mesh position={[side * 0.015, WALL_H - 0.03, dz > (bodyStart + bodyEnd) / 2 ? 0.001 : -0.001]} rotation={[0, 0, Math.PI / 2]}>
                    <torusGeometry args={[0.018, 0.004, 8, 16]} />
                    <meshStandardMaterial color="#C5A43B" metalness={0.8} roughness={0.25} />
                  </mesh>
                </group>
              ))
          )}
        </PartGroup>

        {/* ─── INNER FABRIC LINING — wall + ceiling panels ─── */}
        <PartGroup partId="inner-fabric" labelPos={[0, WALL_H * 0.5, (bodyStart + bodyEnd) / 2]} {...ip}>          <InnerWallLining bodyStart={bodyStart} bodyEnd={bodyEnd} />
          <InnerCeilingLining bodyStart={bodyStart} bodyEnd={bodyEnd} />
        </PartGroup>

        {/* Gable Triangles */}
        <PartGroup partId="gable-triangle" labelPos={[0, WALL_H + (RIDGE_H - WALL_H) * 0.4, bodyStart - 0.1]} {...ip}>          <GableTriangle z={bodyStart} ridgeY={ridgeY} wallTop={WALL_H} />
          <GableTriangle z={bodyEnd} ridgeY={ridgeY} wallTop={WALL_H} />
        </PartGroup>

        {/* ─── WINDOWS ─── */}
        <PartGroup partId="windows" labelPos={[hW + 0.1, WALL_H * 0.5, (frameZs[1] + frameZs[2]) / 2]} {...ip}>          {frameZs.slice(0, -1).map((fz, fi) => {
            const midZ = (fz + frameZs[fi + 1]) / 2;
            return (
              <React.Fragment key={`wins-${fi}`}>
                <group position={[-hW - 0.02, WALL_H * 0.5, midZ]}><mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[WIN_W, WIN_H]} /><meshStandardMaterial color="#D8F0FA" transparent opacity={0.25} roughness={0.05} side={THREE.DoubleSide} /></mesh></group>
                <group position={[hW + 0.02, WALL_H * 0.5, midZ]}><mesh rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[WIN_W, WIN_H]} /><meshStandardMaterial color="#D8F0FA" transparent opacity={0.25} roughness={0.05} side={THREE.DoubleSide} /></mesh></group>
              </React.Fragment>
            );
          })}
        </PartGroup>

        {/* ─── DOOR ─── frame sits on deck surface (Y=0 in this group = deck level) */}
        <PartGroup partId="door-frame" labelPos={[0, DOOR_H + 0.15, bodyEnd + 0.1]} {...ip}>          <group position={[0, 0, bodyEnd + 0.03]}>
            {/* Jambs: full height from deck (Y=0) to door top (DOOR_H) */}
            <mesh position={[-DOOR_W / 2, DOOR_H / 2, 0]}><boxGeometry args={[0.04, DOOR_H, 0.04]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} /></mesh>
            <mesh position={[DOOR_W / 2, DOOR_H / 2, 0]}><boxGeometry args={[0.04, DOOR_H, 0.04]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} /></mesh>
            {/* Lintel at door top */}
            <mesh position={[0, DOOR_H, 0]}><boxGeometry args={[DOOR_W + 0.04, 0.04, 0.04]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} /></mesh>
            {/* Threshold at deck surface */}
            <mesh position={[0, 0.02, 0]}><boxGeometry args={[DOOR_W + 0.04, 0.04, 0.04]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.5} map={metalTex} /></mesh>
          </group>
        </PartGroup>

        <PartGroup partId="door-flap" labelPos={[DOOR_W * 0.6, DOOR_H * 0.5, bodyEnd + 0.15]} {...ip}>          <mesh position={[DOOR_W / 2 + 0.15, DOOR_H / 2, bodyEnd + 0.08]} rotation={[0, -0.6, 0]}>
            <planeGeometry args={[DOOR_W / 2, DOOR_H]} /><meshStandardMaterial color="#E8DCC8" side={THREE.DoubleSide} roughness={0.94} envMapIntensity={0.1} map={canvasTex} />
          </mesh>
        </PartGroup>

        {/* ─── EYELETS — brass grommets along roof membrane valance bottom edge & ground skirt ─── */}
        {(() => {
          const valH = 0.18; // 180mm drip valance per manufacturing spec
          const valOff = POLE_DIA / 2 + 0.04;
          const gromX = rw + valOff; // valance outside edge X
          const gromY = ohTipY - valH - 0.01; // matches RoofSlopes valance bottom Y
          const zStart = bodyStart;
          const zEnd = bodyEnd + 2.0; // up to porch post
          const spacing = 0.4; // every 40cm
          const count = Math.floor((zEnd - zStart) / spacing) + 1;
          return (
        <PartGroup partId="eyelets" labelPos={[-gromX - 0.1, gromY, (bodyStart + bodyEnd) / 2]} {...ip}>          {/* Roof valance edge grommets — left side */}
          {Array.from({ length: count }, (_, i) => zStart + i * spacing)
            .filter(z => z <= zEnd).map((ez, i) => (
            <group key={`el-${i}`} position={[-gromX, gromY, ez]} rotation={[0, 0, Math.PI / 2]}>
              <mesh><torusGeometry args={[0.018, 0.004, 8, 16]} /><meshStandardMaterial color="#C5A43B" metalness={0.8} roughness={0.25} /></mesh>
            </group>
          ))}
          {/* Roof valance edge grommets — right side */}
          {Array.from({ length: count }, (_, i) => zStart + i * spacing)
            .filter(z => z <= zEnd).map((ez, i) => (
            <group key={`er-${i}`} position={[gromX, gromY, ez]} rotation={[0, 0, Math.PI / 2]}>
              <mesh><torusGeometry args={[0.018, 0.004, 8, 16]} /><meshStandardMaterial color="#C5A43B" metalness={0.8} roughness={0.25} /></mesh>
            </group>
          ))}
          {/* Ground skirt bottom eyelets — left & right */}
          {[-hW - 0.02, hW + 0.02].map((ex, si) =>
            Array.from({ length: 6 }, (_, i) => bodyStart + (i + 0.5) * ((bodyEnd - bodyStart) / 6)).map((ez, i) => (
              <group key={`eg-${si}-${i}`} position={[ex, -DECK_H + 0.02, ez]} rotation={[0, 0, Math.PI / 2]}>
                <mesh><torusGeometry args={[0.014, 0.003, 8, 16]} /><meshStandardMaterial color="#C5A43B" metalness={0.8} roughness={0.25} /></mesh>
              </group>
            ))
          )}
        </PartGroup>
          );
        })()}

        {/* ─── YKK ZIPPER — dual track on door opening edges ─── */}
        <PartGroup partId="door-zipper" labelPos={[-DOOR_W / 2 - 0.15, WALL_H * 0.5, bodyEnd + 0.15]} {...ip}>          {/* Left zipper track */}
          <mesh position={[-DOOR_W / 2 + 0.02, WALL_H / 2, bodyEnd + 0.025]}>
            <boxGeometry args={[0.012, WALL_H - 0.1, 0.008]} />
            <meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Right zipper track */}
          <mesh position={[DOOR_W / 2 - 0.02, WALL_H / 2, bodyEnd + 0.025]}>
            <boxGeometry args={[0.012, WALL_H - 0.1, 0.008]} />
            <meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Zipper teeth — left track */}
          {Array.from({ length: 18 }, (_, i) => 0.05 + i * (WALL_H - 0.15) / 18).map((ty, i) => (
            <mesh key={`ztl-${i}`} position={[-DOOR_W / 2 + 0.02, ty, bodyEnd + 0.03]}>
              <boxGeometry args={[0.018, 0.03, 0.004]} />
              <meshStandardMaterial color="#888" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          {/* Zipper teeth — right track */}
          {Array.from({ length: 18 }, (_, i) => 0.05 + i * (WALL_H - 0.15) / 18).map((ty, i) => (
            <mesh key={`ztr-${i}`} position={[DOOR_W / 2 - 0.02, ty, bodyEnd + 0.03]}>
              <boxGeometry args={[0.018, 0.03, 0.004]} />
              <meshStandardMaterial color="#888" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          {/* Zipper slider — left (pulled up) */}
          <mesh position={[-DOOR_W / 2 + 0.02, WALL_H * 0.7, bodyEnd + 0.035]}>
            <boxGeometry args={[0.024, 0.04, 0.012]} />
            <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Zipper pull tab — left */}
          <mesh position={[-DOOR_W / 2 + 0.02, WALL_H * 0.7 - 0.03, bodyEnd + 0.042]}>
            <torusGeometry args={[0.01, 0.002, 6, 12]} />
            <meshStandardMaterial color="#D05020" metalness={0.3} roughness={0.5} />
          </mesh>
        </PartGroup>

        {/* ─── 3M VELCRO — strips along eave beam & ground skirt attachment ─── */}
        <PartGroup partId="velcro-strips" labelPos={[hW + 0.08, WALL_H + 0.05, bodyEnd * 0.6]} {...ip}>          {/* Along left eave beam — canvas attachment velcro */}
          <mesh position={[-hW - 0.005, WALL_H + 0.01, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.2, 0.025, 0.006]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.95} />
          </mesh>
          {/* Along right eave beam */}
          <mesh position={[hW + 0.005, WALL_H + 0.01, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.2, 0.025, 0.006]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.95} />
          </mesh>
          {/* Along front base — ground skirt velcro */}
          <mesh position={[0, -0.005, bodyStart - 0.01]}>
            <boxGeometry args={[W + 0.3, 0.025, 0.006]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.95} />
          </mesh>
          {/* Along back base — left of door */}
          <mesh position={[-(DOOR_W / 2 + (W - DOOR_W) / 4), -0.005, bodyEnd + 0.01]}>
            <boxGeometry args={[(W - DOOR_W) / 2, 0.025, 0.006]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.95} />
          </mesh>
          {/* Along back base — right of door */}
          <mesh position={[(DOOR_W / 2 + (W - DOOR_W) / 4), -0.005, bodyEnd + 0.01]}>
            <boxGeometry args={[(W - DOOR_W) / 2, 0.025, 0.006]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.95} />
          </mesh>
        </PartGroup>

        {/* ─── ROOF SEAMS & PU TAPE — stitch lines across slope where panels join ─── */}
        <PartGroup partId="roof-seams" labelPos={[-(hW * 0.4), (WALL_H + RIDGE_H) / 2 + 0.35, bodyStart + 1.5]} {...ip}>          {(() => {
            const panelW = 2.38; // 3 panels per slope, each ~2380mm along Z
            const oh = EAVE_OH;
            const rw = hW + oh;  // 2.73 — full half-width with overhang
            const ridgeY = RIDGE_H + RIDGE_DIA / 2 + 0.12;  // matches roof canvas
            const ohTipY = ridgeY - rw * (ridgeY - (WALL_H + POLE_DIA / 2)) / hW; // ~1.33
            const slopeLen = Math.sqrt(rw * rw + (ridgeY - ohTipY) * (ridgeY - ohTipY)); // ~3.33
            const slopeAng = Math.atan2(ridgeY - ohTipY, rw); // ~0.72 rad
            const midX = rw / 2;
            const midY = (ridgeY + ohTipY) / 2; // ~2.52

            const seams: React.ReactNode[] = [];
            for (let si = 1; si < 3; si++) {
              const sz = bodyStart + si * panelW;
              if (sz > bodyEnd - 0.3) break;
              // Left slope — seam runs from ridge (0, ridgeY) to left eave (-rw, ohTipY)
              seams.push(
                <group key={`rs-l-${si}`}>
                  <mesh position={[-midX, midY, sz]} rotation={[0, 0, slopeAng]}>
                    <boxGeometry args={[slopeLen, 0.004, 0.008]} />
                    <meshStandardMaterial color="#3A3A2A" roughness={0.9} />
                  </mesh>
                  <mesh position={[-midX, midY + 0.004, sz]} rotation={[0, 0, slopeAng]}>
                    <boxGeometry args={[slopeLen, 0.002, 0.022]} />
                    <meshStandardMaterial color="#4A5A3A" roughness={0.4} metalness={0.15} transparent opacity={0.7} />
                  </mesh>
                </group>
              );
              // Right slope — mirror
              seams.push(
                <group key={`rs-r-${si}`}>
                  <mesh position={[midX, midY, sz]} rotation={[0, 0, -slopeAng]}>
                    <boxGeometry args={[slopeLen, 0.004, 0.008]} />
                    <meshStandardMaterial color="#3A3A2A" roughness={0.9} />
                  </mesh>
                  <mesh position={[midX, midY + 0.004, sz]} rotation={[0, 0, -slopeAng]}>
                    <boxGeometry args={[slopeLen, 0.002, 0.022]} />
                    <meshStandardMaterial color="#4A5A3A" roughness={0.4} metalness={0.15} transparent opacity={0.7} />
                  </mesh>
                </group>
              );
            }
            // Ridge PU tape — runs along Z at the top where both slopes meet
            seams.push(
              <mesh key="ridge-seam" position={[0, ridgeY + 0.005, (bodyStart + bodyEnd) / 2]}>
                <boxGeometry args={[0.022, 0.003, bodyEnd - bodyStart + 2 * (oh + 0.3)]} />
                <meshStandardMaterial color="#4A5A3A" roughness={0.4} metalness={0.15} transparent opacity={0.7} />
              </mesh>
            );
            return seams;
          })()}
        </PartGroup>

        {/* Drip valance integrated into RoofSlopes geometry */}

        {/* ─── DOOR WEBBING BINDING — 50mm nylon webbing around door cutout ─── */}
        <PartGroup partId="door-binding" labelPos={[-DOOR_W / 2 - 0.2, WALL_H * 0.3, bodyEnd + 0.08]} {...ip}>          <group position={[0, 0, bodyEnd + 0.02]}>
            {/* Left jamb binding */}
            <mesh position={[-DOOR_W / 2, WALL_H / 2, 0]}>
              <boxGeometry args={[0.05, WALL_H, 0.008]} />
              <meshStandardMaterial color="#4A4A3A" roughness={0.7} />
            </mesh>
            {/* Right jamb binding */}
            <mesh position={[DOOR_W / 2, WALL_H / 2, 0]}>
              <boxGeometry args={[0.05, WALL_H, 0.008]} />
              <meshStandardMaterial color="#4A4A3A" roughness={0.7} />
            </mesh>
            {/* Top lintel binding */}
            <mesh position={[0, WALL_H, 0]}>
              <boxGeometry args={[DOOR_W + 0.05, 0.05, 0.008]} />
              <meshStandardMaterial color="#4A4A3A" roughness={0.7} />
            </mesh>
            {/* Bottom threshold binding */}
            <mesh position={[0, 0.005, 0]}>
              <boxGeometry args={[DOOR_W + 0.05, 0.05, 0.008]} />
              <meshStandardMaterial color="#4A4A3A" roughness={0.7} />
            </mesh>
            {/* Corner bartack reinforcements (darker squares) */}
            {[[-DOOR_W / 2, WALL_H], [DOOR_W / 2, WALL_H], [-DOOR_W / 2, 0], [DOOR_W / 2, 0]].map(([cx, cy], ci) => (
              <mesh key={`bt-${ci}`} position={[cx, cy, 0.005]}>
                <boxGeometry args={[0.06, 0.06, 0.005]} />
                <meshStandardMaterial color="#2A2A1A" roughness={0.8} />
              </mesh>
            ))}
          </group>
        </PartGroup>

        {/* ─── HANGING TABS — webbing loops on inner ceiling for lights/nets ─── */}
        <PartGroup partId="hanging-tabs" labelPos={[0.3, RIDGE_H - 0.3, (bodyStart + bodyEnd) / 2]} {...ip}>          {Array.from({ length: Math.floor((bodyEnd - bodyStart - 0.4) / 0.34) }, (_, i) => bodyStart + 0.2 + i * 0.34).map((tz, i) => (
            <React.Fragment key={`ht-${i}`}>
              {/* Left slope tab */}
              <group position={[-hW * 0.35, RIDGE_H - 0.6, tz]}>
                <mesh><boxGeometry args={[0.025, 0.08, 0.004]} /><meshStandardMaterial color="#8B8060" roughness={0.75} /></mesh>
                <mesh position={[0, -0.04, 0]}><torusGeometry args={[0.008, 0.002, 6, 10]} /><meshStandardMaterial color="#8B8060" roughness={0.7} /></mesh>
              </group>
              {/* Right slope tab */}
              <group position={[hW * 0.35, RIDGE_H - 0.6, tz]}>
                <mesh><boxGeometry args={[0.025, 0.08, 0.004]} /><meshStandardMaterial color="#8B8060" roughness={0.75} /></mesh>
                <mesh position={[0, -0.04, 0]}><torusGeometry args={[0.008, 0.002, 6, 10]} /><meshStandardMaterial color="#8B8060" roughness={0.7} /></mesh>
              </group>
            </React.Fragment>
          ))}
        </PartGroup>

        {/* ─── GI PIPE SLEEVES — fabric tubes: 3 on wall + 2 on inner ceiling slope ─── */}
        <PartGroup partId="pipe-sleeves" labelPos={[-hW + 0.15, 0.6, bodyStart + 1.0]} {...ip}>          {/* Wall sleeves — horizontal tubes along Z at wall heights (0.4, 0.8, 1.2m) */}
          {[0.4, 0.8, 1.2].map((ph, pi) => (
            <React.Fragment key={`ps-wall-${pi}`}>
              <mesh position={[-hW + 0.04, ph, (bodyStart + bodyEnd) / 2]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.042, 0.042, bodyEnd - bodyStart - 0.2, 16]} />
                <meshStandardMaterial color="#D5CCBA" roughness={0.88} transparent opacity={0.6} />
              </mesh>
              <mesh position={[hW - 0.04, ph, (bodyStart + bodyEnd) / 2]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.042, 0.042, bodyEnd - bodyStart - 0.2, 16]} />
                <meshStandardMaterial color="#D5CCBA" roughness={0.88} transparent opacity={0.6} />
              </mesh>
            </React.Fragment>
          ))}
          {/* Ceiling slope sleeves — horizontal tubes along Z, positioned on slope (2.2, 3.2m) */}
          {[2.2, 3.2].map((ph, pi) => {
            const frac = (ph - WALL_H) / (RIDGE_H - WALL_H);
            const sx = hW * (1 - frac) - 0.06; // X inward from rafter
            return (
              <React.Fragment key={`ps-slope-${pi}`}>
                <mesh position={[-sx, ph, (bodyStart + bodyEnd) / 2]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.042, 0.042, bodyEnd - bodyStart - 0.2, 16]} />
                  <meshStandardMaterial color="#D5CCBA" roughness={0.88} transparent opacity={0.6} />
                </mesh>
                <mesh position={[sx, ph, (bodyStart + bodyEnd) / 2]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.042, 0.042, bodyEnd - bodyStart - 0.2, 16]} />
                  <meshStandardMaterial color="#D5CCBA" roughness={0.88} transparent opacity={0.6} />
                </mesh>
              </React.Fragment>
            );
          })}
        </PartGroup>

        {/* ─── EDGE BINDING — nylon webbing on all raw canvas edges ─── */}
        <PartGroup partId="edge-binding" labelPos={[hW + 0.2, WALL_H - 0.05, bodyStart - 0.2]} {...ip}>          {/* Wall canvas bottom edge — left & right */}
          <mesh position={[-hW - 0.01, 0.015, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.3, 0.03, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
          <mesh position={[hW + 0.01, 0.015, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.3, 0.03, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
          {/* Wall canvas top edge — left & right */}
          <mesh position={[-hW - 0.01, WALL_H - 0.01, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.3, 0.025, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
          <mesh position={[hW + 0.01, WALL_H - 0.01, (bodyStart + bodyEnd) / 2]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[bodyEnd - bodyStart + 0.3, 0.025, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
          {/* Front wall bottom edge */}
          <mesh position={[0, 0.015, bodyStart - 0.01]}>
            <boxGeometry args={[W + 0.02, 0.03, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
          {/* Front wall top edge */}
          <mesh position={[0, WALL_H - 0.01, bodyStart - 0.01]}>
            <boxGeometry args={[W + 0.02, 0.025, 0.005]} />
            <meshStandardMaterial color="#6B6B55" roughness={0.75} />
          </mesh>
        </PartGroup>

        {/* ─── WOOD PIPES — 3 on wall + 2 on ceiling slope (inner fabric support) ─── */}
        <PartGroup partId="gi-pipes" labelPos={[-hW + 0.1, 0.8, (bodyStart + bodyEnd) / 2]} {...ip}>          {/* Wall pipes (0.4, 0.8, 1.2m) */}
          {[0.4, 0.8, 1.2].map((ph, pi) => (
            <React.Fragment key={`wp-wall-${pi}`}>
              <Pole from={[-hW + 0.05, ph, bodyStart + 0.1]} to={[-hW + 0.05, ph, bodyEnd - 0.1]} dia={0.025} color="#C49A6C" roughness={0.78} />
              <Pole from={[hW - 0.05, ph, bodyStart + 0.1]} to={[hW - 0.05, ph, bodyEnd - 0.1]} dia={0.025} color="#C49A6C" roughness={0.78} />
            </React.Fragment>
          ))}
          {/* Ceiling slope pipes (2.2, 3.2m from floor — follow rafter angle) */}
          {[2.2, 3.2].map((ph, pi) => {
            const frac = (ph - WALL_H) / (RIDGE_H - WALL_H);
            const px = hW * (1 - frac) - 0.06;
            return (
              <React.Fragment key={`wp-slope-${pi}`}>
                <Pole from={[-px, ph, bodyStart + 0.1]} to={[-px, ph, bodyEnd - 0.1]} dia={0.025} color="#C49A6C" roughness={0.78} />
                <Pole from={[px, ph, bodyStart + 0.1]} to={[px, ph, bodyEnd - 0.1]} dia={0.025} color="#C49A6C" roughness={0.78} />
              </React.Fragment>
            );
          })}
        </PartGroup>

        {/* ─── GROUND SKIRT ─── canvas flap from wall base to ground, all 4 sides */}
        <PartGroup partId="ground-skirt" labelPos={[-hW - 0.15, -DECK_H / 2, bodyEnd * 0.3]} {...ip}>
          {(() => {
            const porchZ = bodyEnd + 2.0;
            const fullLen = porchZ - bodyStart + 0.4; // full length including porch
            const midZ = (bodyStart + porchZ) / 2;
            return (
              <>
                {/* Left side — vertical drop (bodyStart to porch) */}
                <mesh position={[-hW - 0.02, -DECK_H / 2, midZ]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[fullLen, DECK_H]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
                </mesh>
                {/* Left side — ground flap */}
                <mesh position={[-hW - 0.17, -DECK_H + 0.005, midZ]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.3, fullLen]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.94} map={canvasTex} />
                </mesh>
                {/* Right side — vertical drop (bodyStart to porch) */}
                <mesh position={[hW + 0.02, -DECK_H / 2, midZ]} rotation={[0, -Math.PI / 2, 0]}>
                  <planeGeometry args={[fullLen, DECK_H]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
                </mesh>
                {/* Right side — ground flap */}
                <mesh position={[hW + 0.17, -DECK_H + 0.005, midZ]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.3, fullLen]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.94} map={canvasTex} />
                </mesh>
                {/* Back wall side — vertical drop */}
                <mesh position={[0, -DECK_H / 2, bodyStart - 0.02]}>
                  <planeGeometry args={[W + 0.4, DECK_H]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
                </mesh>
                {/* Back wall side — ground flap */}
                <mesh position={[0, -DECK_H + 0.005, bodyStart - 0.17]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[W + 0.4, 0.3]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.94} map={canvasTex} />
                </mesh>
                {/* Porch front — vertical drop */}
                <mesh position={[0, -DECK_H / 2, porchZ + 0.02]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[W + 0.4, DECK_H]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.92} map={canvasTex} />
                </mesh>
                {/* Porch front — ground flap */}
                <mesh position={[0, -DECK_H + 0.005, porchZ + 0.17]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[W + 0.4, 0.3]} />
                  <meshStandardMaterial color="#D9CFC0" side={THREE.DoubleSide} roughness={0.94} map={canvasTex} />
                </mesh>
              </>
            );
          })()}
        </PartGroup>

        {/* ─── INTERIOR — all Y positions offset by DECK_H so furniture sits ON deck ─── */}

        {/* ── Floor Rugs ── */}
        <PartGroup partId="floor-rug" labelPos={[0, DECK_H + 0.06, (bodyStart + bodyEnd) / 2]} {...ip}>
          {/* Central runner rug — pathway from door to bed */}
          <mesh position={[0, DECK_H + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, (bodyEnd - bodyStart) - 1.0]} />
            <meshStandardMaterial color="#8B7355" roughness={0.95} map={rugTex} />
          </mesh>
          {/* Bedroom area rug — under bed zone */}
          <mesh position={[-0.9, DECK_H + 0.018, bodyStart + 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 2.8]} />
            <meshStandardMaterial color="#6B5B4A" roughness={0.96} map={rugTex} />
          </mesh>
          {/* Rug border accent */}
          <mesh position={[-0.9, DECK_H + 0.019, bodyStart + 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 2.4]} />
            <meshStandardMaterial color="#9B8568" roughness={0.94} map={rugTex} />
          </mesh>
          {/* Lounge area rug — under sofa zone */}
          <mesh position={[-0.6, DECK_H + 0.018, bodyEnd - 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.2, 2.0]} />
            <meshStandardMaterial color="#7A6B5A" roughness={0.96} map={rugTex} />
          </mesh>
        </PartGroup>

        {/* ── King-Size Bed — wooden frame, layered bedding, headboard ── */}
        <PartGroup partId="bed" labelPos={[-0.9, DECK_H + 0.7, bodyStart + 1.2]} {...ip}>
          <group position={[-0.9, DECK_H, bodyStart + 1.2]}>
            {/* Bed frame — 4 legs */}
            {[[-0.72, -0.95], [0.72, -0.95], [-0.72, 0.95], [0.72, 0.95]].map(([lx, lz], i) => (
              <mesh key={`bl${i}`} position={[lx, 0.075, lz]}>
                <boxGeometry args={[0.07, 0.15, 0.07]} />
                <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
              </mesh>
            ))}
            {/* Frame side rails */}
            <mesh position={[-0.72, 0.14, 0]}><boxGeometry args={[0.06, 0.05, 1.96]} /><meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} /></mesh>
            <mesh position={[0.72, 0.14, 0]}><boxGeometry args={[0.06, 0.05, 1.96]} /><meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} /></mesh>
            <mesh position={[0, 0.14, -0.95]}><boxGeometry args={[1.5, 0.05, 0.06]} /><meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} /></mesh>
            <mesh position={[0, 0.14, 0.95]}><boxGeometry args={[1.5, 0.05, 0.06]} /><meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} /></mesh>
            {/* Slat base */}
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={`slat${i}`} position={[0, 0.17, -0.78 + i * 0.22]}>
                <boxGeometry args={[1.38, 0.02, 0.08]} />
                <meshStandardMaterial color="#B09060" roughness={0.82} map={woodTex} />
              </mesh>
            ))}
            {/* Mattress */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[1.42, 0.18, 1.88]} />
              <meshStandardMaterial color="#F8F4EC" roughness={0.92} map={canvasTex} />
            </mesh>
            {/* Fitted sheet — white */}
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[1.44, 0.02, 1.9]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
            </mesh>
            {/* Flat sheet — folded down at top */}
            <mesh position={[0, 0.40, 0.15]}>
              <boxGeometry args={[1.36, 0.015, 1.5]} />
              <meshStandardMaterial color="#F0EDE5" roughness={0.9} />
            </mesh>
            {/* Duvet / comforter — olive green, slightly rumpled look */}
            <mesh position={[0, 0.43, 0.20]}>
              <boxGeometry args={[1.46, 0.06, 1.3]} />
              <meshStandardMaterial color="#6B7B5E" roughness={0.88} map={canvasTex} />
            </mesh>
            {/* Duvet fold-down at top */}
            <mesh position={[0, 0.42, -0.52]}>
              <boxGeometry args={[1.36, 0.04, 0.25]} />
              <meshStandardMaterial color="#F0EDE5" roughness={0.9} />
            </mesh>
            {/* Pillows — 2 large + 2 decorative */}
            <mesh position={[-0.35, 0.46, -0.72]}>
              <boxGeometry args={[0.55, 0.12, 0.35]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
            </mesh>
            <mesh position={[0.35, 0.46, -0.72]}>
              <boxGeometry args={[0.55, 0.12, 0.35]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
            </mesh>
            {/* Small accent pillows */}
            <mesh position={[-0.30, 0.50, -0.55]}>
              <boxGeometry args={[0.30, 0.10, 0.22]} />
              <meshStandardMaterial color="#8B7355" roughness={0.9} />
            </mesh>
            <mesh position={[0.30, 0.50, -0.55]}>
              <boxGeometry args={[0.30, 0.10, 0.22]} />
              <meshStandardMaterial color="#6B7B5E" roughness={0.9} />
            </mesh>
            {/* Bed runner — decorative strip across foot */}
            <mesh position={[0, 0.47, 0.70]}>
              <boxGeometry args={[1.46, 0.025, 0.45]} />
              <meshStandardMaterial color="#4A3A2A" roughness={0.92} map={canvasTex} />
            </mesh>
            {/* Headboard — panelled wood */}
            <mesh position={[0, 0.60, -0.98]}>
              <boxGeometry args={[1.56, 0.72, 0.04]} />
              <meshStandardMaterial color="#7A5530" roughness={0.78} map={woodTex} />
            </mesh>
            {/* Headboard panel insets */}
            {[-0.45, 0, 0.45].map((px, pi) => (
              <mesh key={`hp${pi}`} position={[px, 0.60, -0.955]}>
                <boxGeometry args={[0.42, 0.55, 0.015]} />
                <meshStandardMaterial color="#8B6545" roughness={0.75} map={woodTex} />
              </mesh>
            ))}
          </group>
        </PartGroup>

        {/* ── Nightstand — with drawer, lamp, and book ── */}
        <PartGroup partId="nightstand" labelPos={[0.0, DECK_H + 0.75, bodyStart + 0.35]} {...ip}>
          <group position={[0.0, DECK_H, bodyStart + 0.35]}>
            {/* 4 tapered legs */}
            {[[-0.16, -0.15], [0.16, -0.15], [-0.16, 0.15], [0.16, 0.15]].map(([lx, lz], i) => (
              <mesh key={`nl${i}`} position={[lx, 0.17, lz]}>
                <cylinderGeometry args={[0.015, 0.02, 0.34, 8]} />
                <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
              </mesh>
            ))}
            {/* Table top */}
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.42, 0.03, 0.38]} />
              <meshStandardMaterial color="#A07040" roughness={0.75} map={woodTex} />
            </mesh>
            {/* Drawer box */}
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[0.36, 0.14, 0.32]} />
              <meshStandardMaterial color="#9B6838" roughness={0.78} map={woodTex} />
            </mesh>
            {/* Drawer face */}
            <mesh position={[0.18, 0.24, 0]}>
              <boxGeometry args={[0.01, 0.12, 0.28]} />
              <meshStandardMaterial color="#A87848" roughness={0.72} map={woodTex} />
            </mesh>
            {/* Drawer handle — brass knob */}
            <mesh position={[0.195, 0.24, 0]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshStandardMaterial color="#C4A050" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Table lamp — base + shade */}
            <mesh position={[0, 0.39, 0]}>
              <cylinderGeometry args={[0.06, 0.07, 0.04, 12]} />
              <meshStandardMaterial color="#B89870" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.08, 8]} />
              <meshStandardMaterial color="#C4A878" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.025, 0.10, 0.14, 12]} />
              <meshStandardMaterial color="#FAF0D0" roughness={0.85} transparent opacity={0.85} />
            </mesh>
            {/* Small book stack */}
            <mesh position={[-0.10, 0.38, 0.08]}>
              <boxGeometry args={[0.10, 0.04, 0.14]} />
              <meshStandardMaterial color="#4A5A3A" roughness={0.9} />
            </mesh>
            <mesh position={[-0.10, 0.40, 0.08]} rotation={[0, 0.08, 0]}>
              <boxGeometry args={[0.09, 0.025, 0.12]} />
              <meshStandardMaterial color="#8B4040" roughness={0.9} />
            </mesh>
          </group>
        </PartGroup>

        {/* ── Sofa — proper cushions, armrests, wooden legs ── */}
        <PartGroup partId="sofa" labelPos={[-1.3, DECK_H + 0.6, bodyEnd - 1.5]} {...ip}>
          <group position={[-1.3, DECK_H, bodyEnd - 1.5]}>
            {/* Wooden frame base */}
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[0.68, 0.08, 1.3]} />
              <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
            </mesh>
            {/* 4 legs */}
            {[[-0.28, -0.58], [0.28, -0.58], [-0.28, 0.58], [0.28, 0.58]].map(([lx, lz], i) => (
              <mesh key={`sl${i}`} position={[lx, 0.04, lz]}>
                <boxGeometry args={[0.04, 0.08, 0.04]} />
                <meshStandardMaterial color="#6B4525" roughness={0.82} map={woodTex} />
              </mesh>
            ))}
            {/* Seat cushion — 2-seater */}
            <mesh position={[-0.02, 0.24, -0.28]} castShadow>
              <boxGeometry args={[0.58, 0.16, 0.55]} />
              <meshStandardMaterial color="#7A6B5A" roughness={0.88} map={canvasTex} />
            </mesh>
            <mesh position={[-0.02, 0.24, 0.28]}>
              <boxGeometry args={[0.58, 0.16, 0.55]} />
              <meshStandardMaterial color="#7A6B5A" roughness={0.88} map={canvasTex} />
            </mesh>
            {/* Back cushions */}
            <mesh position={[0.28, 0.42, -0.28]}>
              <boxGeometry args={[0.12, 0.35, 0.52]} />
              <meshStandardMaterial color="#7A6B5A" roughness={0.88} map={canvasTex} />
            </mesh>
            <mesh position={[0.28, 0.42, 0.28]}>
              <boxGeometry args={[0.12, 0.35, 0.52]} />
              <meshStandardMaterial color="#7A6B5A" roughness={0.88} map={canvasTex} />
            </mesh>
            {/* Armrests */}
            <mesh position={[0.10, 0.32, -0.62]}>
              <boxGeometry args={[0.50, 0.10, 0.08]} />
              <meshStandardMaterial color="#6B5B4A" roughness={0.88} map={canvasTex} />
            </mesh>
            <mesh position={[0.10, 0.32, 0.62]}>
              <boxGeometry args={[0.50, 0.10, 0.08]} />
              <meshStandardMaterial color="#6B5B4A" roughness={0.88} map={canvasTex} />
            </mesh>
            {/* Throw pillows */}
            <mesh position={[0.15, 0.42, -0.42]} rotation={[0, 0, -0.15]}>
              <boxGeometry args={[0.08, 0.22, 0.22]} />
              <meshStandardMaterial color="#C4956A" roughness={0.9} />
            </mesh>
            <mesh position={[0.15, 0.42, 0.42]} rotation={[0, 0, -0.15]}>
              <boxGeometry args={[0.08, 0.22, 0.22]} />
              <meshStandardMaterial color="#4A5A3A" roughness={0.9} />
            </mesh>
          </group>
        </PartGroup>

        {/* ── Coffee Table — with lower shelf and decor ── */}
        <PartGroup partId="coffee-table" labelPos={[-0.3, DECK_H + 0.35, bodyEnd - 1.5]} {...ip}>
          <group position={[-0.3, DECK_H, bodyEnd - 1.5]}>
            {/* 4 legs — round turned */}
            {[[-0.22, -0.27], [0.22, -0.27], [-0.22, 0.27], [0.22, 0.27]].map(([tx, tz], i) => (
              <mesh key={`ctl${i}`} position={[tx, 0.18, tz]}>
                <cylinderGeometry args={[0.018, 0.022, 0.36, 8]} />
                <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
              </mesh>
            ))}
            {/* Table top */}
            <mesh position={[0, 0.37, 0]} castShadow>
              <boxGeometry args={[0.55, 0.035, 0.65]} />
              <meshStandardMaterial color="#B08B50" roughness={0.7} map={woodTex} />
            </mesh>
            {/* Lower shelf */}
            <mesh position={[0, 0.10, 0]}>
              <boxGeometry args={[0.44, 0.02, 0.54]} />
              <meshStandardMaterial color="#9B7B45" roughness={0.75} map={woodTex} />
            </mesh>
            {/* Decor on table — small tray */}
            <mesh position={[0, 0.40, 0]}>
              <boxGeometry args={[0.22, 0.015, 0.28]} />
              <meshStandardMaterial color="#5A4A35" roughness={0.85} />
            </mesh>
            {/* Candle on tray */}
            <mesh position={[0, 0.44, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.06, 8]} />
              <meshStandardMaterial color="#F5F0E0" roughness={0.9} />
            </mesh>
            {/* Books on lower shelf */}
            <mesh position={[0.08, 0.13, 0]}>
              <boxGeometry args={[0.14, 0.04, 0.20]} />
              <meshStandardMaterial color="#3A4A5A" roughness={0.9} />
            </mesh>
          </group>
        </PartGroup>

        {/* ── Dresser — with drawers, handles, and round mirror ── */}
        <PartGroup partId="dresser" labelPos={[1.4, DECK_H + 1.1, -0.5]} {...ip}>
          <group position={[1.4, DECK_H, -0.5]}>
            {/* Main body */}
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.45, 0.68, 0.85]} />
              <meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} />
            </mesh>
            {/* Top surface */}
            <mesh position={[0, 0.70, 0]}>
              <boxGeometry args={[0.47, 0.02, 0.87]} />
              <meshStandardMaterial color="#A07040" roughness={0.72} map={woodTex} />
            </mesh>
            {/* 3 drawers */}
            {[0.52, 0.34, 0.16].map((dy, i) => (
              <React.Fragment key={`drw${i}`}>
                <mesh position={[-0.22, dy, 0]}>
                  <boxGeometry args={[0.01, 0.14, 0.78]} />
                  <meshStandardMaterial color="#9B7040" roughness={0.72} map={woodTex} />
                </mesh>
                {/* 2 handles per drawer */}
                <mesh position={[-0.235, dy, -0.15]}>
                  <capsuleGeometry args={[0.008, 0.06, 4, 8]} />
                  <meshStandardMaterial color="#C4A050" metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[-0.235, dy, 0.15]}>
                  <capsuleGeometry args={[0.008, 0.06, 4, 8]} />
                  <meshStandardMaterial color="#C4A050" metalness={0.7} roughness={0.3} />
                </mesh>
              </React.Fragment>
            ))}
            {/* Round mirror on wall behind dresser */}
            <mesh position={[-0.01, 1.15, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.015, 24]} />
              <meshStandardMaterial color="#D8E8F0" metalness={0.7} roughness={0.08} />
            </mesh>
            {/* Mirror frame ring */}
            <mesh position={[-0.01, 1.15, 0]}>
              <torusGeometry args={[0.28, 0.015, 8, 24]} />
              <meshStandardMaterial color="#C4A050" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* Decor on top — small vase */}
            <mesh position={[0, 0.76, 0.25]}>
              <cylinderGeometry args={[0.03, 0.04, 0.08, 8]} />
              <meshStandardMaterial color="#D4C4A0" roughness={0.7} />
            </mesh>
          </group>
        </PartGroup>

        {/* ── Wardrobe — double door with handles ── */}
        <PartGroup partId="wardrobe" labelPos={[1.4, DECK_H + 1.1, bodyStart + 0.6]} {...ip}>
          <group position={[1.4, DECK_H, bodyStart + 0.6]}>
            {/* Main body */}
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.52, 1.08, 0.75]} />
              <meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} />
            </mesh>
            {/* Top crown */}
            <mesh position={[0, 1.10, 0]}>
              <boxGeometry args={[0.56, 0.03, 0.78]} />
              <meshStandardMaterial color="#A07040" roughness={0.72} map={woodTex} />
            </mesh>
            {/* Left door panel */}
            <mesh position={[-0.255, 0.55, -0.18]}>
              <boxGeometry args={[0.01, 0.95, 0.33]} />
              <meshStandardMaterial color="#9B7040" roughness={0.72} map={woodTex} />
            </mesh>
            {/* Right door panel */}
            <mesh position={[-0.255, 0.55, 0.18]}>
              <boxGeometry args={[0.01, 0.95, 0.33]} />
              <meshStandardMaterial color="#9B7040" roughness={0.72} map={woodTex} />
            </mesh>
            {/* Door handles */}
            <mesh position={[-0.27, 0.55, -0.04]}>
              <capsuleGeometry args={[0.008, 0.05, 4, 8]} />
              <meshStandardMaterial color="#C4A050" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[-0.27, 0.55, 0.04]}>
              <capsuleGeometry args={[0.008, 0.05, 4, 8]} />
              <meshStandardMaterial color="#C4A050" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Base plinth */}
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.54, 0.06, 0.77]} />
              <meshStandardMaterial color="#6B4525" roughness={0.82} map={woodTex} />
            </mesh>
          </group>
        </PartGroup>

        {/* ── Luggage Rack — folding X-frame with canvas straps ── */}
        <PartGroup partId="luggage-rack" labelPos={[1.2, DECK_H + 0.45, bodyEnd - 1.0]} {...ip}>
          <group position={[1.2, DECK_H, bodyEnd - 1.0]}>
            {/* X-frame legs */}
            {[-0.28, 0.28].map((lz, i) => (
              <React.Fragment key={`lr${i}`}>
                <mesh position={[-0.02, 0.18, lz]} rotation={[0, 0, 0.18]}>
                  <boxGeometry args={[0.025, 0.38, 0.025]} />
                  <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
                </mesh>
                <mesh position={[0.02, 0.18, lz]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.025, 0.38, 0.025]} />
                  <meshStandardMaterial color="#7A5530" roughness={0.8} map={woodTex} />
                </mesh>
              </React.Fragment>
            ))}
            {/* Canvas straps — 3 horizontal */}
            {[-0.15, 0, 0.15].map((sz, i) => (
              <mesh key={`strap${i}`} position={[0, 0.30, sz]}>
                <boxGeometry args={[0.60, 0.008, 0.08]} />
                <meshStandardMaterial color="#C4B090" roughness={0.92} map={canvasTex} />
              </mesh>
            ))}
            {/* Side rails */}
            <mesh position={[0, 0.36, -0.28]}>
              <boxGeometry args={[0.65, 0.025, 0.025]} />
              <meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} />
            </mesh>
            <mesh position={[0, 0.36, 0.28]}>
              <boxGeometry args={[0.65, 0.025, 0.025]} />
              <meshStandardMaterial color="#8B6040" roughness={0.78} map={woodTex} />
            </mesh>
          </group>
        </PartGroup>

        {/* ─── PORCH SWING — wooden bench suspended by ropes from porch beam (image 228 left side) ─── */}
        <PartGroup partId="porch-swing" labelPos={[-hW * 0.5, DECK_H + 1.0, bodyEnd + 1.3]} {...ip}>
          {(() => {
            const swX = -hW * 0.5;       // Left side of porch
            const swZ = bodyEnd + 1.3;    // Center of porch depth
            const seatY = DECK_H + 0.48;  // Seat height
            const beamY = WALL_H;         // Porch beam height (rope attach point)
            const seatW = 1.1, seatD = 0.42;
            return (
              <group position={[swX, 0, swZ]}>
                {/* Seat plank */}
                <mesh position={[0, seatY, 0]} castShadow>
                  <boxGeometry args={[seatW, 0.035, seatD]} />
                  <meshStandardMaterial color="#C4A47A" roughness={0.8} map={woodTex} />
                </mesh>
                {/* Backrest */}
                <mesh position={[0, seatY + 0.22, -seatD / 2 + 0.02]} castShadow>
                  <boxGeometry args={[seatW, 0.38, 0.025]} />
                  <meshStandardMaterial color="#B89870" roughness={0.8} map={woodTex} />
                </mesh>
                {/* Armrests — left & right */}
                {[-1, 1].map((s) => (
                  <mesh key={`arm-${s}`} position={[s * seatW / 2, seatY + 0.08, 0]}>
                    <boxGeometry args={[0.04, 0.03, seatD]} />
                    <meshStandardMaterial color="#A08050" roughness={0.8} map={woodTex} />
                  </mesh>
                ))}
                {/* 4 suspension ropes — from seat corners up to porch beam */}
                {[[-seatW / 2 + 0.05, -seatD / 2 + 0.05], [seatW / 2 - 0.05, -seatD / 2 + 0.05],
                  [-seatW / 2 + 0.05, seatD / 2 - 0.05], [seatW / 2 - 0.05, seatD / 2 - 0.05]].map(([rx, rz], ri) => (
                  <Pole key={`rope-${ri}`}
                    from={[rx, seatY, rz]}
                    to={[rx * 0.8, beamY + DECK_H - 0.05, rz * 0.5]}
                    dia={0.012} color="#8B7355" />
                ))}
                {/* Rope knots at beam — small cylinders */}
                {[-seatW / 2 + 0.04, seatW / 2 - 0.04].map((kx, ki) => (
                  <mesh key={`knot-${ki}`} position={[kx * 0.8, beamY + DECK_H - 0.04, 0]}>
                    <sphereGeometry args={[0.018, 8, 8]} />
                    <meshStandardMaterial color="#6B5335" roughness={0.9} />
                  </mesh>
                ))}
              </group>
            );
          })()}
        </PartGroup>

        {/* ─── PORCH TABLE SET — small table + 2 stools (image 228 right side) ─── */}
        <PartGroup partId="porch-table" labelPos={[hW * 0.5, DECK_H + 0.6, bodyEnd + 1.3]} {...ip}>
          {(() => {
            const tX = hW * 0.5;         // Right side of porch
            const tZ = bodyEnd + 1.3;     // Center of porch depth
            const tableH = 0.72;
            const tableW = 0.6, tableD = 0.6;
            return (
              <group position={[tX, DECK_H, tZ]}>
                {/* Table top */}
                <mesh position={[0, tableH, 0]} castShadow>
                  <boxGeometry args={[tableW, 0.035, tableD]} />
                  <meshStandardMaterial color="#B89870" roughness={0.75} map={woodTex} />
                </mesh>
                {/* Table legs — 4 round poles */}
                {[[-tableW / 2 + 0.04, -tableD / 2 + 0.04], [tableW / 2 - 0.04, -tableD / 2 + 0.04],
                  [-tableW / 2 + 0.04, tableD / 2 - 0.04], [tableW / 2 - 0.04, tableD / 2 - 0.04]].map(([lx, lz], li) => (
                  <mesh key={`tleg-${li}`} position={[lx, tableH / 2, lz]}>
                    <cylinderGeometry args={[0.02, 0.022, tableH, CYL_SEG]} />
                    <meshStandardMaterial color="#A07040" roughness={0.8} map={woodTex} />
                  </mesh>
                ))}
                {/* Cross braces under table */}
                <mesh position={[0, tableH * 0.3, 0]}>
                  <boxGeometry args={[tableW - 0.1, 0.02, 0.02]} />
                  <meshStandardMaterial color="#A07040" roughness={0.8} map={woodTex} />
                </mesh>
                <mesh position={[0, tableH * 0.3, 0]}>
                  <boxGeometry args={[0.02, 0.02, tableD - 0.1]} />
                  <meshStandardMaterial color="#A07040" roughness={0.8} map={woodTex} />
                </mesh>

                {/* Stool 1 — left of table */}
                <group position={[-tableW / 2 - 0.35, 0, 0]}>
                  <mesh position={[0, 0.44, 0]}>
                    <cylinderGeometry args={[0.15, 0.15, 0.03, CYL_SEG]} />
                    <meshStandardMaterial color="#C4A47A" roughness={0.8} map={woodTex} />
                  </mesh>
                  {/* 4 splayed legs */}
                  {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, si) => {
                    const lx = Math.cos(a) * 0.1;
                    const lz = Math.sin(a) * 0.1;
                    return (
                      <mesh key={`s1l-${si}`} position={[lx, 0.22, lz]} rotation={[-lz * 0.4, 0, lx * 0.4]}>
                        <cylinderGeometry args={[0.012, 0.014, 0.44, 8]} />
                        <meshStandardMaterial color="#A08050" roughness={0.8} map={woodTex} />
                      </mesh>
                    );
                  })}
                </group>

                {/* Stool 2 — right of table */}
                <group position={[tableW / 2 + 0.35, 0, 0]}>
                  <mesh position={[0, 0.44, 0]}>
                    <cylinderGeometry args={[0.15, 0.15, 0.03, CYL_SEG]} />
                    <meshStandardMaterial color="#C4A47A" roughness={0.8} map={woodTex} />
                  </mesh>
                  {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, si) => {
                    const lx = Math.cos(a) * 0.1;
                    const lz = Math.sin(a) * 0.1;
                    return (
                      <mesh key={`s2l-${si}`} position={[lx, 0.22, lz]} rotation={[-lz * 0.4, 0, lx * 0.4]}>
                        <cylinderGeometry args={[0.012, 0.014, 0.44, 8]} />
                        <meshStandardMaterial color="#A08050" roughness={0.8} map={woodTex} />
                      </mesh>
                    );
                  })}
                </group>
              </group>
            );
          })()}
        </PartGroup>

        {/* ─── GLASS SLIDING DOOR — optional upgrade, aluminum frame + tempered glass (image 228) ─── */}
        <PartGroup partId="glass-door" labelPos={[0, DOOR_H / 2, bodyEnd + 0.12]} {...ip}>
          <group position={[0, 0, bodyEnd + 0.06]}>
            {/* Outer aluminum frame — dark grey anodized */}
            {/* Top rail */}
            <mesh position={[0, DOOR_H, 0]}>
              <boxGeometry args={[DOOR_W + 0.06, 0.05, 0.06]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.35} metalness={0.6} map={metalTex} />
            </mesh>
            {/* Bottom rail / threshold */}
            <mesh position={[0, 0.025, 0]}>
              <boxGeometry args={[DOOR_W + 0.06, 0.05, 0.06]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.35} metalness={0.6} map={metalTex} />
            </mesh>
            {/* Left frame */}
            <mesh position={[-DOOR_W / 2 - 0.025, DOOR_H / 2, 0]}>
              <boxGeometry args={[0.05, DOOR_H, 0.06]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.35} metalness={0.6} map={metalTex} />
            </mesh>
            {/* Right frame */}
            <mesh position={[DOOR_W / 2 + 0.025, DOOR_H / 2, 0]}>
              <boxGeometry args={[0.05, DOOR_H, 0.06]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.35} metalness={0.6} map={metalTex} />
            </mesh>
            {/* Center mullion — where panels meet */}
            <mesh position={[0, DOOR_H / 2, 0]}>
              <boxGeometry args={[0.03, DOOR_H - 0.1, 0.06]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.35} metalness={0.6} map={metalTex} />
            </mesh>

            {/* Glass panel LEFT — tempered glass with slight blue-green tint */}
            <mesh position={[-DOOR_W / 4, DOOR_H / 2, 0.005]}>
              <planeGeometry args={[DOOR_W / 2 - 0.06, DOOR_H - 0.12]} />
              <meshStandardMaterial color="#C8E8F0" transparent opacity={0.22} roughness={0.05} metalness={0.1} side={THREE.DoubleSide} />
            </mesh>
            {/* Glass panel RIGHT */}
            <mesh position={[DOOR_W / 4, DOOR_H / 2, 0.005]}>
              <planeGeometry args={[DOOR_W / 2 - 0.06, DOOR_H - 0.12]} />
              <meshStandardMaterial color="#C8E8F0" transparent opacity={0.22} roughness={0.05} metalness={0.1} side={THREE.DoubleSide} />
            </mesh>

            {/* Door handles — small horizontal bars */}
            <mesh position={[-0.08, DOOR_H * 0.48, 0.04]}>
              <boxGeometry args={[0.12, 0.015, 0.02]} />
              <meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0.08, DOOR_H * 0.48, 0.04]}>
              <boxGeometry args={[0.12, 0.015, 0.02]} />
              <meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Sliding track — thin rail at top and bottom */}
            <mesh position={[0, DOOR_H - 0.015, 0.025]}>
              <boxGeometry args={[DOOR_W - 0.04, 0.008, 0.015]} />
              <meshStandardMaterial color="#666" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.055, 0.025]}>
              <boxGeometry args={[DOOR_W - 0.04, 0.008, 0.015]} />
              <meshStandardMaterial color="#666" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        </PartGroup>

        {/* ─── VALANCE TIE-DOWN ROPE — zigzag cord laced through drip-valance grommets down to hook rings on the existing sill beams (base-rails) along the column-base-plate line. Tensions the valance fabric so wind can't lift it. NOT the structural guy lines — those are the separate <lateral-guy-lines> PartGroup below. ─── */}
        <PartGroup partId="guy-ropes" labelPos={[-rw - 0.8, ohTipY * 0.5, 0]} {...ip}>
          {(() => {
            const valH = 0.18; // 180mm drip valance — matches RoofSlopes
            const valOff = POLE_DIA / 2 + 0.04;
            const gromX = rw + valOff;
            const gromY = ohTipY - valH - 0.01; // matches RoofSlopes grommet Y
            // Rope terminates on the existing sill beam (base-rails) at the column-base-plate line
            const sillX = hW;   // base-rails X (inside the grommet line → rope slopes inward)
            const sillY = 0.06; // base-rails Y (top of sill beam)
            const ropeDia = 0.016;
            const ropeColor = "#C8B888";
            // Grommet Z range: back wall to porch post
            const zStart = bodyStart;
            const porchZ = bodyEnd + 2.0;
            const zEnd = porchZ;
            const spacing = 0.4;
            const gromZs = Array.from(
              { length: Math.floor((zEnd - zStart) / spacing) + 1 },
              (_, i) => zStart + i * spacing
            ).filter(z => z <= zEnd);

            // Rope segment between two 3D points
            const RopeSeg = ({ a, b, k }: { a: [number, number, number]; b: [number, number, number]; k: string }) => {
              const s = new THREE.Vector3(...a);
              const e = new THREE.Vector3(...b);
              const mid = s.clone().add(e).multiplyScalar(0.5);
              const dir = e.clone().sub(s);
              const segLen = dir.length();
              dir.normalize();
              const q = new THREE.Quaternion();
              q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
              return (
                <mesh key={k} position={mid.toArray() as [number, number, number]} quaternion={q}>
                  <cylinderGeometry args={[ropeDia / 2, ropeDia / 2, segLen, 8]} />
                  <meshStandardMaterial color={ropeColor} roughness={0.9} />
                </mesh>
              );
            };

            return [-1, 1].map((side) => {
              const topX = side * gromX;
              const botX = side * sillX; // rope bottom sits on the sill beam (base-rails line)
              const botY = sillY;
              const segs: React.ReactNode[] = [];

              // Zigzag: grommet[0] → sill[0] → grommet[1] → sill[1] → ...
              for (let i = 0; i < gromZs.length; i++) {
                const gz = gromZs[i];
                // Down & inward: grommet → hook on sill beam
                segs.push(
                  <RopeSeg key={`d-${side}-${i}`} k={`d-${side}-${i}`}
                    a={[topX, gromY, gz]} b={[botX, botY, gz]} />
                );
                // Diagonal up to next grommet (if not last)
                if (i < gromZs.length - 1) {
                  const nz = gromZs[i + 1];
                  segs.push(
                    <RopeSeg key={`u-${side}-${i}`} k={`u-${side}-${i}`}
                      a={[botX, botY, gz]} b={[topX, gromY, nz]} />
                  );
                }
              }

              // Hook rings welded to the top of the sill beam at every grommet Z position.
              // The zigzag rope passes through these hooks. Axis aligned along Z so the
              // torus "mouth" faces outward (along X) for the rope to thread through.
              const hooks = gromZs.map((gz, i) => (
                <mesh
                  key={`hook-${side}-${i}`}
                  position={[botX, botY + 0.045, gz]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <torusGeometry args={[0.022, 0.0035, 10, 18]} />
                  <meshStandardMaterial color="#555" metalness={0.85} roughness={0.3} />
                </mesh>
              ));

              return (
                <React.Fragment key={`zigzag-${side}`}>
                  {segs}
                  {hooks}
                </React.Fragment>
              );
            });
          })()}
        </PartGroup>

        {/* ─── LATERAL GUY LINES — 5 structural tension ropes per side tied through a D-ring on a webbing reinforcement patch stitched to the WALL CANVAS just BELOW the eave node connector hub. Real safari tents tie here because (a) the load goes straight into the metal eave connector hub sitting directly above the patch, (b) the patch is on the flat vertical wall canvas so the D-ring sits outward and the rope runs down-and-out naturally, and (c) the rope angle to the ground stake stays in the efficient 45–55° range. ─── */}
        <PartGroup partId="lateral-guy-lines" labelPos={[-hW - 2.0, WALL_H * 0.6, frameZs[2]]} {...ip}>
          {(() => {
            // ── Attach the reinforcement patch BELOW THE EAVE NODE CONNECTOR ──
            // Eave connector hub sits at (±hW, WALL_H, fz). The patch anchors 10cm below the hub
            // on the outer face of the wall canvas (which is at X = ±hW, i.e. the outer wall pole
            // line). The canvas here is vertical, so the patch normal is pure ±X.
            const hubDrop = 0.10;               // drop below the eave connector hub
            const topX = hW + POLE_DIA / 2 + 0.005;  // outer face of the wall canvas
            const topY = WALL_H - hubDrop;      // 10cm below the hub

            // Wall canvas outward normal is pure horizontal: +X on right side, -X on left side.
            // Keep "sdx/sdy" names so the per-rope code below (which computes nx = sdy*side, ny = sdx)
            // still works. For a vertical wall the tangent-along-canvas goes straight down in Y, so
            // sdx = 0 (no X component of tangent) and sdy = 1 (full Y component of tangent). Plugging
            // those into nx = sdy*side, ny = sdx yields (±1, 0) — the correct outward horizontal normal.
            const sdx = 0;
            const sdy = 1;

            // Long ground stake — 2m outward from the patch
            const stakeOut = 2.0;
            const stakeX = topX + stakeOut;
            const stakeY = -DECK_H - 0.02;

            const ropeDia = 0.018;
            const ropeColor = "#B8A878";
            const anchorZs = [...frameZs, bodyEnd + 2.0]; // 5 anchors per side (4 frames + porch)

            // Rope cylinder between two world points
            const RopeSeg = ({ a, b, k }: { a: [number, number, number]; b: [number, number, number]; k: string }) => {
              const s = new THREE.Vector3(...a);
              const e = new THREE.Vector3(...b);
              const mid = s.clone().add(e).multiplyScalar(0.5);
              const dir = e.clone().sub(s);
              const segLen = dir.length();
              dir.normalize();
              const q = new THREE.Quaternion();
              q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
              return (
                <mesh key={k} position={mid.toArray() as [number, number, number]} quaternion={q}>
                  <cylinderGeometry args={[ropeDia / 2, ropeDia / 2, segLen, 8]} />
                  <meshStandardMaterial color={ropeColor} roughness={0.9} />
                </mesh>
              );
            };

            return [-1, 1].map((side) =>
              anchorZs.map((az, i) => {
                // Canvas outward normal at the seam point (up-and-out from the tent interior).
                // Perpendicular to the slope direction, pointing away from the canvas underside.
                const nx = sdy * side;
                const ny = sdx;

                // Quaternion that rotates the default +Z face of a flat box/torus to lie
                // on the canvas surface with its normal matching the canvas outward normal.
                // Local frame inside the group: +Z = canvas outward normal, XY = canvas plane.
                const patchQ = new THREE.Quaternion().setFromUnitVectors(
                  new THREE.Vector3(0, 0, 1),
                  new THREE.Vector3(nx, ny, 0)
                );

                // Group anchored flush on the canvas surface — everything inside is in
                // the canvas-local frame so stitch lines and the webbing strap sit correctly.
                const anchorWorld: [number, number, number] = [
                  side * topX + nx * 0.0015,
                  topY + ny * 0.0015,
                  az,
                ];

                // D-ring center in local frame is (0, 0, 0.02) → world position for the rope start
                const loopPos: [number, number, number] = [
                  anchorWorld[0] + nx * 0.02,
                  anchorWorld[1] + ny * 0.02,
                  az,
                ];

                // Ground stake position
                const stakePos: [number, number, number] = [side * stakeX, stakeY, az];

                // Stitch thread color — matches V-46 bonded polyester used on the seams
                const stitchColor = "#1a1208";
                const stitchBar = (pos: [number, number, number], size: [number, number, number], rot: [number, number, number] = [0, 0, 0], k: string) => (
                  <mesh key={k} position={pos} rotation={rot}>
                    <boxGeometry args={size} />
                    <meshStandardMaterial color={stitchColor} side={THREE.DoubleSide} roughness={0.9} />
                  </mesh>
                );

                return (
                  <React.Fragment key={`lgl-${side}-${i}`}>
                    <group position={anchorWorld} quaternion={patchQ}>
                      {/* ── Reinforcement OVERLAP patch — heavy canvas square, sewn flush to the roof membrane ── */}
                      <mesh position={[0, 0, 0.0008]}>
                        <boxGeometry args={[0.16, 0.16, 0.0015]} />
                        <meshStandardMaterial color="#5C4A35" side={THREE.DoubleSide} roughness={0.95} />
                      </mesh>

                      {/* ── Box stitch — 4 perimeter thread lines sewing the patch edges to the canvas ── */}
                      {stitchBar([0, 0.07, 0.0018], [0.15, 0.0015, 0.0005], [0, 0, 0], `bs-t-${side}-${i}`)}
                      {stitchBar([0, -0.07, 0.0018], [0.15, 0.0015, 0.0005], [0, 0, 0], `bs-b-${side}-${i}`)}
                      {stitchBar([-0.07, 0, 0.0018], [0.0015, 0.15, 0.0005], [0, 0, 0], `bs-l-${side}-${i}`)}
                      {stitchBar([0.07, 0, 0.0018], [0.0015, 0.15, 0.0005], [0, 0, 0], `bs-r-${side}-${i}`)}

                      {/* ── X-stitch diagonals — load-spreading cross stitch (standard on load-bearing tent patches) ── */}
                      {stitchBar([0, 0, 0.0018], [0.2, 0.0015, 0.0005], [0, 0, Math.PI / 4], `xs-a-${side}-${i}`)}
                      {stitchBar([0, 0, 0.0018], [0.2, 0.0015, 0.0005], [0, 0, -Math.PI / 4], `xs-b-${side}-${i}`)}

                      {/* ── Webbing strap — 30mm nylon webbing sewn across the patch, holds the D-ring ── */}
                      <mesh position={[0, 0, 0.003]}>
                        <boxGeometry args={[0.03, 0.08, 0.003]} />
                        <meshStandardMaterial color="#8B7D5B" side={THREE.DoubleSide} roughness={0.9} />
                      </mesh>

                      {/* ── Bartack stitches — 3 dense thread bars at both ends of the webbing strap ── */}
                      {stitchBar([0, 0.035, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-t1-${side}-${i}`)}
                      {stitchBar([0, 0.030, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-t2-${side}-${i}`)}
                      {stitchBar([0, 0.025, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-t3-${side}-${i}`)}
                      {stitchBar([0, -0.025, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-b1-${side}-${i}`)}
                      {stitchBar([0, -0.030, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-b2-${side}-${i}`)}
                      {stitchBar([0, -0.035, 0.0046], [0.032, 0.002, 0.0006], [0, 0, 0], `bt-b3-${side}-${i}`)}

                      {/* ── D-ring — stainless-steel ring held by the webbing strap, rope threads through ── */}
                      {/* Default torus axis is local Z; rotating by Y=π/2 puts the axis along local X so the hole faces along the slope. */}
                      <mesh position={[0, 0, 0.02]} rotation={[0, Math.PI / 2, 0]}>
                        <torusGeometry args={[0.022, 0.0045, 10, 20]} />
                        <meshStandardMaterial color="#a0a0a0" metalness={0.85} roughness={0.3} />
                      </mesh>
                    </group>

                    {/* Rope from D-ring center → long ground stake */}
                    <RopeSeg a={loopPos} b={stakePos} k={`lgl-rope-${side}-${i}`} />
                    {/* Long structural ground stake */}
                    <group position={stakePos}>
                      <mesh position={[0, -0.11, 0]}>
                        <cylinderGeometry args={[0.012, 0.004, 0.22, 10]} />
                        <meshStandardMaterial color="#4a4a4a" metalness={0.7} roughness={0.3} />
                      </mesh>
                      <mesh>
                        <torusGeometry args={[0.018, 0.004, 8, 14]} />
                        <meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />
                      </mesh>
                    </group>
                  </React.Fragment>
                );
              })
            );
          })()}
        </PartGroup>

      </group>

      {/* ─── EXPLODED VIEW: Assembly Layer Guide ─── */}
      {viewMode === "exploded" && (
        <group position={[-rw - 1.8, 0, 0]}>
          {/* Vertical dashed guide line */}
          {Array.from({ length: 20 }, (_, i) => {
            const y = -3.5 + i * 0.4;
            return (
              <mesh key={`dash-${i}`} position={[0, y, 0]}>
                <boxGeometry args={[0.015, 0.15, 0.015]} />
                <meshStandardMaterial color="#D97706" opacity={0.5} transparent />
              </mesh>
            );
          })}
          {/* Layer labels */}
          {([
            { y: -3.5, label: "1 Foundation" },
            { y: -2, label: "12 Interior" },
            { y: -0.5, label: "9-10 Liner" },
            { y: 0, label: "8 Walls" },
            { y: 1, label: "3-4 Frame" },
            { y: 2, label: "5-6 Roof Frame" },
            { y: 4, label: "7 Roof Membrane" },
          ] as const).map(({ y, label }) => (
            <Html key={label} position={[-0.3, y, 0]} center distanceFactor={12}>
              <div style={{
                pointerEvents: "none", whiteSpace: "nowrap",
                background: "rgba(217,119,6,0.85)", color: "#fff",
                padding: "2px 6px", borderRadius: 3,
                fontSize: 9, fontFamily: "monospace", fontWeight: 700,
                boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
              }}>{label}</div>
            </Html>
          ))}
        </group>
      )}

      {/* Click empty space to deselect */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}
        onClick={() => onSelect("")}>
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════
// DETAIL PANEL — shows BOM info for selected part
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// PARTS INSPECTOR — categorized sidebar with part list + details
// ═══════════════════════════════════════════════════════════════

// Group parts by category
const CATEGORY_ORDER: PartCategory[] = ["wooden", "fabric", "metal", "hardware", "interior"];
const PARTS_BY_CATEGORY = CATEGORY_ORDER.map(cat => ({
  category: cat,
  label: CATEGORY_LABELS[cat],
  color: CATEGORY_COLORS[cat],
  parts: PART_REGISTRY.filter(p => p.category === cat),
}));

function PartDetailView({ part }: { part: TentPart }) {
  const bom = lookupBOM(part);
  if (!bom) return null;
  const b = bom as { qty?: number; material?: string; role?: string; sizes?: string[]; description?: string };
  return (
    <div className="space-y-2 text-xs">
      {b.qty != null && (
        <div className="flex justify-between"><span className="text-charcoal/50">Quantity</span><span className="font-semibold text-charcoal">{b.qty} pcs</span></div>
      )}
      {b.material && (
        <div className="flex justify-between gap-2"><span className="text-charcoal/50 shrink-0">Material</span><span className="font-medium text-charcoal text-right">{b.material}</span></div>
      )}
      {b.role && (
        <div className="flex justify-between gap-2"><span className="text-charcoal/50 shrink-0">Role</span><span className="font-medium text-charcoal text-right">{b.role}</span></div>
      )}
      {b.sizes && Array.isArray(b.sizes) && (
        <div><span className="text-charcoal/50">Sizes:</span>
          <div className="mt-1 flex flex-wrap gap-1">
            {b.sizes.map((s: string, i: number) => (<span key={i} className="px-1.5 py-0.5 bg-sand/20 rounded text-[10px] font-mono">{s}</span>))}
          </div>
        </div>
      )}
      {b.description && (
        <div className="pt-2 border-t border-charcoal/10">
          <p className="text-charcoal/60 leading-relaxed">{b.description}</p>
        </div>
      )}
    </div>
  );
}

function PartsInspector({
  selectedId, hoveredId, onSelect, onHover,
}: {
  selectedId: string | null; hoveredId: string | null;
  onSelect: (id: string) => void; onHover: (id: string | null) => void;
}) {
  const [openCats, setOpenCats] = useState<Set<PartCategory>>(() => new Set(CATEGORY_ORDER));

  const toggleCat = useCallback((cat: PartCategory) => {
    setOpenCats(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  }, []);

  const selectedPart = selectedId ? PART_REGISTRY.find(p => p.id === selectedId) : null;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-sand/30 overflow-hidden shadow-lg">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-charcoal to-charcoal/90 text-white shrink-0">
        <h3 className="font-bold text-sm tracking-wide">Part Inspector</h3>
        <p className="text-[10px] text-white/60 mt-0.5">{PART_REGISTRY.length} parts &middot; {CATEGORY_ORDER.length} categories</p>
      </div>

      {/* Category Accordion + Part List */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {PARTS_BY_CATEGORY.map(({ category, label, color, parts }) => (
          <div key={category}>
            {/* Category Header */}
            <button
              onClick={() => toggleCat(category)}
              className="w-full flex items-center gap-2 px-3 py-2 bg-cream/60 hover:bg-cream border-b border-sand/20 transition-colors"
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
              <span className="text-xs font-semibold text-charcoal flex-1 text-left">{label}</span>
              <span className="text-[10px] text-charcoal/40 font-mono">{parts.length}</span>
              <svg className={`w-3 h-3 text-charcoal/40 transition-transform ${openCats.has(category) ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>

            {/* Part Items */}
            {openCats.has(category) && (
              <div className="border-b border-sand/15">
                {parts.map(part => {
                  const isSelected = selectedId === part.id;
                  const isHovered = hoveredId === part.id;
                  return (
                    <button
                      key={part.id}
                      onClick={() => onSelect(part.id)}
                      onMouseEnter={() => onHover(part.id)}
                      onMouseLeave={() => onHover(null)}
                      className={`w-full text-left px-4 py-1.5 text-xs transition-all border-l-2 ${
                        isSelected
                          ? "bg-amber-50 border-l-amber-500 font-semibold text-charcoal"
                          : isHovered
                          ? "bg-sand/15 border-l-sand/50 text-charcoal"
                          : "border-l-transparent text-charcoal/70 hover:bg-sand/10 hover:text-charcoal"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? "bg-amber-500" : "bg-charcoal/20"}`} />
                        {part.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Detail View — bottom section */}
      <div className="shrink-0 border-t border-sand/30 bg-cream/30">
        {selectedPart ? (
          <div className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: CATEGORY_COLORS[selectedPart.category] }} />
              <h4 className="text-sm font-bold text-charcoal">{selectedPart.label}</h4>
              <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-medium text-white" style={{ background: CATEGORY_COLORS[selectedPart.category] }}>
                {CATEGORY_LABELS[selectedPart.category]}
              </span>
            </div>
            <PartDetailView part={selectedPart} />
          </div>
        ) : (
          <div className="p-3 text-center">
            <p className="text-[11px] text-charcoal/40">Click any part in the 3D model or list above</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════
// ─── View Mode Toolbar (overlaid on canvas bottom) ───
function ViewModeToolbar({ viewMode, onChange }: { viewMode: ViewMode; onChange: (m: ViewMode) => void }) {
  const renderRow = (modes: { mode: ViewMode; label: string; desc: string }[]) => (
    <div className="flex gap-1 overflow-x-auto">
      {modes.map(({ mode, label, desc }) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          title={desc}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all whitespace-nowrap ${
            viewMode === mode
              ? "bg-amber-500 text-white shadow-md"
              : "text-white/70 hover:text-white hover:bg-white/10"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col gap-1 bg-charcoal/85 backdrop-blur-sm rounded-xl px-2 py-1.5 shadow-xl border border-white/10">
      {renderRow(VIEW_MODES_ROW1)}
      {renderRow(VIEW_MODES_ROW2)}
    </div>
  );
}

export default function RealisticTentModel() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("all");

  const handleSelect = useCallback((id: string) => {
    setSelectedId(prev => prev === id ? null : id);
  }, []);

  return (
    <ViewModeContext.Provider value={viewMode}>
      <div className="flex flex-col lg:flex-row gap-4 w-full">
        {/* 3D Canvas */}
        <div className="relative w-full h-[400px] sm:h-[550px] lg:h-[650px] rounded-2xl overflow-hidden border border-sand/30">
          <Canvas
            camera={{ position: [4, 3, 14], fov: 42 }}
            shadows
            gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
            style={{ background: "linear-gradient(180deg, #87CEEB 0%, #C5E1F0 40%, #E8F0E0 100%)" }}
          >
            <ambientLight intensity={0.4} color="#F5EDE0" />
            <hemisphereLight args={["#87CEEB", "#5A7A42", 0.4]} />
            <directionalLight
              position={[8, 14, 6]}
              intensity={2.0}
              color="#FFF8E8"
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-left={-12}
              shadow-camera-right={12}
              shadow-camera-top={12}
              shadow-camera-bottom={-12}
              shadow-camera-near={0.5}
              shadow-camera-far={40}
              shadow-bias={-0.0005}
            />
            <directionalLight position={[-6, 8, -4]} intensity={0.3} color="#B8D4E8" />
            <directionalLight position={[0, 4, -8]} intensity={0.2} color="#E8D8C8" />
            <ContactShadows position={[0, -1.21, 0]} opacity={0.45} scale={25} blur={2.5} far={8} />
            <TentScene
              hoveredId={hoveredId}
              selectedId={selectedId}
              onHover={setHoveredId}
              onSelect={handleSelect}
              viewMode={viewMode}
            />
            <OrbitControls
              enablePan
              enableZoom
              minDistance={4}
              maxDistance={25}
              maxPolarAngle={Math.PI / 2.1}
              target={[0, 0.8, 1]}
            />
          </Canvas>
          <ViewModeToolbar viewMode={viewMode} onChange={setViewMode} />
        </div>

        {/* Parts Inspector Sidebar */}
        <div className="w-full lg:w-80 h-[300px] sm:h-[350px] lg:h-[650px]">
          <PartsInspector
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={handleSelect}
            onHover={setHoveredId}
          />
        </div>
      </div>
    </ViewModeContext.Provider>
  );
}
