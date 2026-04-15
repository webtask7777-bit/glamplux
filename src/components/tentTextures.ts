// Procedural texture generators for the 3D glamping tent model
// All textures drawn via HTML5 Canvas API → THREE.CanvasTexture
// Module-level singletons — Canvas drawing happens exactly ONCE

import * as THREE from "three";

// ═══════════════════════════════════════════════════════════════
// UTILITY
// ═══════════════════════════════════════════════════════════════

/** Seeded pseudo-random for reproducible textures */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Clone a texture with specific repeat values, cached by key */
const _cloneCache = new Map<string, THREE.CanvasTexture>();
export function cloneWithRepeat(
  base: THREE.CanvasTexture,
  rx: number,
  ry: number
): THREE.CanvasTexture {
  const key = `${base.id}-${rx}-${ry}`;
  const cached = _cloneCache.get(key);
  if (cached) return cached;
  const clone = base.clone();
  clone.repeat.set(rx, ry);
  clone.needsUpdate = true;
  _cloneCache.set(key, clone);
  return clone;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function finishTexture(canvas: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function finishNormalMap(canvas: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  // Normal maps should be in linear color space
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ═══════════════════════════════════════════════════════════════
// 1A. WOOD GRAIN — Color Map
// ═══════════════════════════════════════════════════════════════

function createWoodGrainTexture(): THREE.CanvasTexture {
  const W = 512, H = 256;
  const [canvas, ctx] = makeCanvas(W, H);
  const rand = seededRandom(42);

  // Base fill — light warm tone (color prop will tint)
  ctx.fillStyle = "#F0E8D8";
  ctx.fillRect(0, 0, W, H);

  // Grain lines — horizontal with slight Y jitter
  const grainColors = ["#E8DCCA", "#E0D0B8", "#DCC8AC", "#D4BEA0", "#D0C0A0"];
  for (let i = 0; i < 60; i++) {
    const y = rand() * H;
    const thickness = 1 + rand() * 2.5;
    ctx.strokeStyle = grainColors[Math.floor(rand() * grainColors.length)];
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(0, y);
    // Wavy grain line
    for (let x = 0; x < W; x += 20) {
      const jitter = (rand() - 0.5) * 3;
      ctx.lineTo(x + 20, y + jitter);
    }
    ctx.stroke();
  }

  // Fine grain lines — thinner, more numerous
  ctx.globalAlpha = 0.4;
  for (let i = 0; i < 40; i++) {
    const y = rand() * H;
    ctx.strokeStyle = "#D8C8B0";
    ctx.lineWidth = 0.5 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x < W; x += 15) {
      ctx.lineTo(x + 15, y + (rand() - 0.5) * 2);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  // Knots — small concentric ellipses
  for (let k = 0; k < 5; k++) {
    const kx = 40 + rand() * (W - 80);
    const ky = 20 + rand() * (H - 40);
    const kw = 8 + rand() * 12;
    const kh = 4 + rand() * 8;
    for (let r = 0; r < 4; r++) {
      ctx.strokeStyle = r < 2 ? "#C0A880" : "#B8A070";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(kx, ky, kw - r * 2, kh - r * 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Dark center
    ctx.fillStyle = "#A89060";
    ctx.beginPath();
    ctx.ellipse(kx, ky, 2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pixel noise pass — subtle brightness variation
  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 16) { // every 4th pixel
    const noise = (rand() - 0.5) * 12;
    d[i] = Math.max(0, Math.min(255, d[i] + noise));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + noise));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  return finishTexture(canvas, 2, 4);
}

let _woodColorTex: THREE.CanvasTexture | null = null;
export function getWoodColorTexture(): THREE.CanvasTexture {
  if (_woodColorTex) return _woodColorTex;
  _woodColorTex = createWoodGrainTexture();
  return _woodColorTex;
}

// ═══════════════════════════════════════════════════════════════
// 1B. WOOD GRAIN — Normal Map
// ═══════════════════════════════════════════════════════════════

function createWoodGrainNormalMap(): THREE.CanvasTexture {
  const W = 512, H = 256;
  const [canvas, ctx] = makeCanvas(W, H);
  const rand = seededRandom(42); // Same seed as color map for aligned grain

  // Neutral normal base (R=128, G=128, B=255 = flat surface pointing up)
  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, W, H);

  // Grain ridges — same positions as color grain lines
  for (let i = 0; i < 60; i++) {
    const y = rand() * H;
    const thickness = 1 + rand() * 2.5;
    // Replicate the same jitter path
    const points: number[] = [];
    for (let x = 0; x <= W; x += 20) {
      points.push(y + (rand() - 0.5) * 3);
    }

    // Highlight above grain (R > 128 = slope tilting right/up)
    ctx.strokeStyle = "rgb(142, 128, 255)";
    ctx.lineWidth = Math.max(1, thickness * 0.6);
    ctx.beginPath();
    let px = 0;
    for (let j = 0; j < points.length; j++) {
      if (j === 0) ctx.moveTo(px, points[j] - thickness * 0.5);
      else ctx.lineTo(px, points[j] - thickness * 0.5);
      px += 20;
    }
    ctx.stroke();

    // Shadow below grain (R < 128 = slope tilting other way)
    ctx.strokeStyle = "rgb(114, 128, 255)";
    ctx.lineWidth = Math.max(1, thickness * 0.6);
    ctx.beginPath();
    px = 0;
    for (let j = 0; j < points.length; j++) {
      if (j === 0) ctx.moveTo(px, points[j] + thickness * 0.5);
      else ctx.lineTo(px, points[j] + thickness * 0.5);
      px += 20;
    }
    ctx.stroke();
  }

  // Fine grain — same rand sequence
  for (let i = 0; i < 40; i++) {
    const y = rand() * H;
    rand(); // skip lineWidth random
    for (let x = 0; x < W; x += 15) rand(); // skip jitter randoms
  }

  // Skip knots (same count of rand calls)
  for (let k = 0; k < 5; k++) {
    rand(); rand(); rand(); rand(); // kx, ky, kw, kh
  }

  return finishNormalMap(canvas, 2, 4);
}

let _woodNormTex: THREE.CanvasTexture | null = null;
export function getWoodGrainNormalMap(): THREE.CanvasTexture {
  if (_woodNormTex) return _woodNormTex;
  _woodNormTex = createWoodGrainNormalMap();
  return _woodNormTex;
}

// ═══════════════════════════════════════════════════════════════
// 1C. CANVAS WEAVE — Color Map
// ═══════════════════════════════════════════════════════════════

function createCanvasWeaveTexture(): THREE.CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(101);

  // Base fill — near white (tinted by material color prop)
  ctx.fillStyle = "#F8F4EE";
  ctx.fillRect(0, 0, S, S);

  const threadSpacing = 4;
  const threadWidth = 2;

  // Horizontal weft threads
  for (let y = 0; y < S; y += threadSpacing) {
    const brightness = (Math.floor(y / threadSpacing) % 2 === 0) ? "#EDE4D4" : "#F2EBE0";
    ctx.fillStyle = brightness;
    ctx.fillRect(0, y, S, threadWidth);
  }

  // Vertical warp threads
  for (let x = 0; x < S; x += threadSpacing) {
    const brightness = (Math.floor(x / threadSpacing) % 2 === 0) ? "#E8DFC8" : "#F0E8DA";
    ctx.fillStyle = brightness;
    ctx.globalAlpha = 0.6;
    ctx.fillRect(x, 0, threadWidth, S);
  }
  ctx.globalAlpha = 1.0;

  // Over-under weave pattern — darken/lighten intersections
  for (let y = 0; y < S; y += threadSpacing) {
    for (let x = 0; x < S; x += threadSpacing) {
      const row = Math.floor(y / threadSpacing);
      const col = Math.floor(x / threadSpacing);
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
      }
      ctx.fillRect(x, y, threadWidth, threadWidth);
    }
  }

  // Scattered dark fiber specs
  for (let i = 0; i < Math.floor(S * S * 0.003); i++) {
    ctx.fillStyle = `rgba(80, 60, 40, ${0.15 + rand() * 0.15})`;
    ctx.fillRect(
      Math.floor(rand() * S),
      Math.floor(rand() * S),
      1, 1
    );
  }

  return finishTexture(canvas, 40, 40);
}

let _canvasWeaveTex: THREE.CanvasTexture | null = null;
export function getCanvasWeaveTexture(): THREE.CanvasTexture {
  if (_canvasWeaveTex) return _canvasWeaveTex;
  _canvasWeaveTex = createCanvasWeaveTexture();
  return _canvasWeaveTex;
}

// ═══════════════════════════════════════════════════════════════
// 1D. CANVAS WEAVE — Normal Map
// ═══════════════════════════════════════════════════════════════

function createCanvasWeaveNormalMap(): THREE.CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);

  // Neutral base
  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, S, S);

  const threadSpacing = 4;
  const threadWidth = 2;

  // Weave bump — alternating raised/depressed at crossings
  for (let y = 0; y < S; y += threadSpacing) {
    for (let x = 0; x < S; x += threadSpacing) {
      const row = Math.floor(y / threadSpacing);
      const col = Math.floor(x / threadSpacing);
      const raised = (row + col) % 2 === 0;
      // R channel controls X-normal: 128 = flat, >128 = right tilt, <128 = left tilt
      // G channel controls Y-normal: 128 = flat, >128 = up tilt, <128 = down tilt
      const r = raised ? 140 : 118;
      const g = raised ? 140 : 118;
      ctx.fillStyle = `rgb(${r}, ${g}, 255)`;
      ctx.fillRect(x, y, threadWidth, threadWidth);
    }
  }

  return finishNormalMap(canvas, 40, 40);
}

let _canvasWeaveNorm: THREE.CanvasTexture | null = null;
export function getCanvasWeaveNormalMap(): THREE.CanvasTexture {
  if (_canvasWeaveNorm) return _canvasWeaveNorm;
  _canvasWeaveNorm = createCanvasWeaveNormalMap();
  return _canvasWeaveNorm;
}

// ═══════════════════════════════════════════════════════════════
// 1E. BRUSHED METAL — Color Map
// ═══════════════════════════════════════════════════════════════

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(77);

  // Base gray
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, S, S);

  // Horizontal brush scratches
  for (let i = 0; i < 140; i++) {
    const y = rand() * S;
    const gray = 96 + Math.floor(rand() * 48); // 96–144 range around 128
    ctx.strokeStyle = `rgb(${gray}, ${gray}, ${gray})`;
    ctx.lineWidth = 0.5 + rand() * 0.8;
    ctx.beginPath();
    const startX = rand() * S * 0.3;
    const endX = startX + S * 0.4 + rand() * S * 0.6;
    // Slight angle jitter
    const angle = (rand() - 0.5) * 0.02;
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y + (endX - startX) * angle);
    ctx.stroke();
  }

  // Cast pits — slightly brighter spots
  for (let i = 0; i < 7; i++) {
    const px = rand() * S;
    const py = rand() * S;
    ctx.fillStyle = `rgba(160, 160, 160, ${0.3 + rand() * 0.2})`;
    ctx.fillRect(px, py, 2 + rand() * 2, 2 + rand() * 2);
  }

  return finishTexture(canvas, 4, 4);
}

let _metalTex: THREE.CanvasTexture | null = null;
export function getBrushedMetalTexture(): THREE.CanvasTexture {
  if (_metalTex) return _metalTex;
  _metalTex = createBrushedMetalTexture();
  return _metalTex;
}

// ═══════════════════════════════════════════════════════════════
// 1F. BRUSHED METAL — Normal Map
// ═══════════════════════════════════════════════════════════════

function createBrushedMetalNormalMap(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(77); // Same seed for aligned scratches

  // Neutral base
  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, S, S);

  // Scratch normals
  for (let i = 0; i < 140; i++) {
    const y = rand() * S;
    rand(); // skip gray random
    const lw = 0.5 + rand() * 0.8;
    const startX = rand() * S * 0.3;
    const endX = startX + S * 0.4 + rand() * S * 0.6;
    const angle = (rand() - 0.5) * 0.02;

    // Highlight edge above scratch
    ctx.strokeStyle = "rgb(128, 142, 255)";
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(startX, y - 0.5);
    ctx.lineTo(endX, y - 0.5 + (endX - startX) * angle);
    ctx.stroke();

    // Shadow edge below
    ctx.strokeStyle = "rgb(128, 114, 255)";
    ctx.beginPath();
    ctx.moveTo(startX, y + 0.5);
    ctx.lineTo(endX, y + 0.5 + (endX - startX) * angle);
    ctx.stroke();
  }

  // Skip cast pit rands
  for (let i = 0; i < 7; i++) {
    rand(); rand(); rand(); rand(); rand();
  }

  return finishNormalMap(canvas, 4, 4);
}

let _metalNorm: THREE.CanvasTexture | null = null;
export function getBrushedMetalNormalMap(): THREE.CanvasTexture {
  if (_metalNorm) return _metalNorm;
  _metalNorm = createBrushedMetalNormalMap();
  return _metalNorm;
}

// ═══════════════════════════════════════════════════════════════
// 1G. GRASS — Color Map
// ═══════════════════════════════════════════════════════════════

function createGrassTexture(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(33);

  // Base green
  ctx.fillStyle = "#88AA66";
  ctx.fillRect(0, 0, S, S);

  // Grass blades
  for (let i = 0; i < 400; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const h = 3 + rand() * 6;
    const g = 100 + Math.floor(rand() * 80);
    const r = 60 + Math.floor(rand() * 40);
    ctx.strokeStyle = `rgb(${r}, ${g}, ${Math.floor(r * 0.6)})`;
    ctx.lineWidth = 0.8 + rand() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 3, y - h);
    ctx.stroke();
  }

  // Dark shadow patches
  for (let i = 0; i < 25; i++) {
    ctx.fillStyle = `rgba(50, 80, 30, ${0.15 + rand() * 0.15})`;
    const px = rand() * S;
    const py = rand() * S;
    ctx.fillRect(px, py, 3 + rand() * 5, 3 + rand() * 5);
  }

  // Light patches
  for (let i = 0; i < 15; i++) {
    ctx.fillStyle = `rgba(140, 180, 100, ${0.1 + rand() * 0.1})`;
    const px = rand() * S;
    const py = rand() * S;
    ctx.fillRect(px, py, 4 + rand() * 6, 4 + rand() * 6);
  }

  return finishTexture(canvas, 10, 10);
}

let _grassTex: THREE.CanvasTexture | null = null;
export function getGrassTexture(): THREE.CanvasTexture {
  if (_grassTex) return _grassTex;
  _grassTex = createGrassTexture();
  return _grassTex;
}

// ═══════════════════════════════════════════════════════════════
// 1H. GRAVEL — Color Map
// ═══════════════════════════════════════════════════════════════

function createGravelTexture(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(55);

  // Base sandy gray
  ctx.fillStyle = "#C0B8A8";
  ctx.fillRect(0, 0, S, S);

  // Individual pebbles
  for (let i = 0; i < 250; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const rx = 1.5 + rand() * 3.5;
    const ry = 1.5 + rand() * 2.5;
    const bright = 160 + Math.floor(rand() * 50);
    ctx.fillStyle = `rgb(${bright}, ${bright - 8}, ${bright - 20})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark crevice lines between pebbles
  for (let i = 0; i < 100; i++) {
    ctx.strokeStyle = `rgba(100, 90, 70, ${0.2 + rand() * 0.15})`;
    ctx.lineWidth = 0.5 + rand() * 0.5;
    const x1 = rand() * S, y1 = rand() * S;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (rand() - 0.5) * 8, y1 + (rand() - 0.5) * 8);
    ctx.stroke();
  }

  return finishTexture(canvas, 8, 8);
}

let _gravelTex: THREE.CanvasTexture | null = null;
export function getGravelTexture(): THREE.CanvasTexture {
  if (_gravelTex) return _gravelTex;
  _gravelTex = createGravelTexture();
  return _gravelTex;
}

// ═══════════════════════════════════════════════════════════════
// 1I. RUG PATTERN — Color Map
// ═══════════════════════════════════════════════════════════════

function createRugTexture(): THREE.CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);

  // Base warm tone
  ctx.fillStyle = "#E8D8C0";
  ctx.fillRect(0, 0, S, S);

  // Concentric rectangular bands — kilim style
  const bands = [
    { inset: 4, color: "#C4A880" },
    { inset: 10, color: "#D8C8A8" },
    { inset: 16, color: "#B09868" },
    { inset: 22, color: "#D4C0A0" },
    { inset: 30, color: "#A88850" },
    { inset: 38, color: "#D0B890" },
    { inset: 46, color: "#C0A070" },
  ];

  for (const { inset, color } of bands) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(inset, inset, S - 2 * inset, S - 2 * inset);
  }

  // Center diamond motif
  const cx = S / 2, cy = S / 2;
  ctx.fillStyle = "#B89060";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 12);
  ctx.lineTo(cx + 12, cy);
  ctx.lineTo(cx, cy + 12);
  ctx.lineTo(cx - 12, cy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#A07848";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  return finishTexture(canvas, 2, 3);
}

let _rugTex: THREE.CanvasTexture | null = null;
export function getRugTexture(): THREE.CanvasTexture {
  if (_rugTex) return _rugTex;
  _rugTex = createRugTexture();
  return _rugTex;
}

// ═══════════════════════════════════════════════════════════════
// 2A. PVC COATED FABRIC — Color Map (750G/M2 roof membrane)
// ═══════════════════════════════════════════════════════════════

function createPVCCoatedTexture(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(88);

  // Base fill — light gray-white (color prop will tint to final shade)
  ctx.fillStyle = "#E8E4E0";
  ctx.fillRect(0, 0, S, S);

  // Smooth PVC surface variations — large soft brightness patches
  for (let i = 0; i < 30; i++) {
    const px = rand() * S;
    const py = rand() * S;
    const radius = 20 + rand() * 40;
    const bright = rand() > 0.5;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
    grad.addColorStop(0, bright ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)");
    grad.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
  }

  // Very faint underlying weave grid — barely visible through PVC coating
  const weaveSpacing = 6;
  ctx.globalAlpha = 0.03;
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 0.5;
  for (let y = 0; y < S; y += weaveSpacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
  }
  for (let x = 0; x < S; x += weaveSpacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, S);
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  // Tiny surface imperfections — micro-dots
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = `rgba(0, 0, 0, ${0.01 + rand() * 0.02})`;
    ctx.fillRect(
      Math.floor(rand() * S),
      Math.floor(rand() * S),
      1 + rand() * 2, 1 + rand() * 2
    );
  }

  return finishTexture(canvas, 20, 20);
}

let _pvcTex: THREE.CanvasTexture | null = null;
export function getPVCCoatedTexture(): THREE.CanvasTexture {
  if (_pvcTex) return _pvcTex;
  _pvcTex = createPVCCoatedTexture();
  return _pvcTex;
}

// ═══════════════════════════════════════════════════════════════
// 2B. PVC COATED FABRIC — Normal Map
// ═══════════════════════════════════════════════════════════════

function createPVCCoatedNormalMap(): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  const rand = seededRandom(88); // same seed for alignment

  // Neutral base
  ctx.fillStyle = "rgb(128, 128, 255)";
  ctx.fillRect(0, 0, S, S);

  // Subtle undulation — gentle large patches
  for (let i = 0; i < 30; i++) {
    const px = rand() * S;
    const py = rand() * S;
    const radius = 20 + rand() * 40;
    rand(); // skip bright check
    const r = 124 + Math.floor(rand() * 8); // 124-132 range (±4 from 128)
    const g = 124 + Math.floor(rand() * 8);
    const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
    grad.addColorStop(0, `rgb(${r}, ${g}, 255)`);
    grad.addColorStop(1, "rgb(128, 128, 255)");
    ctx.fillStyle = grad;
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
  }

  // Faint weave impression — barely-there grid bumps
  const weaveSpacing = 6;
  for (let y = 0; y < S; y += weaveSpacing) {
    ctx.strokeStyle = "rgb(130, 128, 255)"; // very slight bump
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
    ctx.strokeStyle = "rgb(126, 128, 255)";
    ctx.beginPath();
    ctx.moveTo(0, y + 1);
    ctx.lineTo(S, y + 1);
    ctx.stroke();
  }

  // Skip micro-dot rands to stay aligned
  for (let i = 0; i < 20; i++) {
    rand(); rand(); rand();
  }

  return finishNormalMap(canvas, 20, 20);
}

let _pvcNorm: THREE.CanvasTexture | null = null;
export function getPVCCoatedNormalMap(): THREE.CanvasTexture {
  if (_pvcNorm) return _pvcNorm;
  _pvcNorm = createPVCCoatedNormalMap();
  return _pvcNorm;
}
