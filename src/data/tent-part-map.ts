// Maps each 3D model group to its BOM entry in safari-tent-d2-series.ts
// category + bomName are used to look up parts from product.parts[category]

export type PartCategory = "wooden" | "metal" | "fabric" | "hardware" | "interior";

export interface TentPart {
  id: string;
  label: string;
  category: PartCategory;
  bomName?: string; // matches name in product.parts[category], undefined = visual-only
  // fallback info for parts not in BOM (interior, deck, etc.)
  fallback?: {
    description: string;
    material: string;
    role: string;
    qty?: number;
  };
}

export const PART_REGISTRY: TentPart[] = [
  // ── STRUCTURE ──
  { id: "ridge-beam", label: "Ridge Pole", category: "wooden", bomName: "Ridge Beam" },
  { id: "roof-canvas", label: "Roof Membrane", category: "fabric", bomName: "Roof Fabric (Chhat ka Kapda)" },
  { id: "ridge-connector", label: "Ridge Hub Connector", category: "metal", bomName: "Ridge Connectors" },
  { id: "eave-connector", label: "Eave Node Connector", category: "metal", bomName: "Eave Connectors" },
  { id: "vertical-poles", label: "Wall Columns", category: "wooden", bomName: "Poles" },
  { id: "base-brackets", label: "Column Base Plates", category: "metal", bomName: "Base Brackets" },
  { id: "rafters", label: "Rafters", category: "wooden", bomName: "Rafters" },
  { id: "eave-beams", label: "Wall Plate Beams", category: "wooden", bomName: "Beams" },
  { id: "base-rails", label: "Sill Beams", category: "wooden", bomName: "Rails" },
  { id: "strut-beams", label: "Collar Ties", category: "wooden", bomName: "Braces" },

  // ── ENVELOPE ──
  { id: "wall-canvas", label: "Wall Skin Panels", category: "fabric", bomName: "Wall Fabric (Deewar ka Kapda)" },
  { id: "gable-triangle", label: "Gable End Panel", category: "fabric", bomName: "Wall Fabric (Deewar ka Kapda)" },
  { id: "windows", label: "Windows (PVC)", category: "fabric", fallback: { description: "Clear PVC window panels with mesh inserts — 3 per side wall, roll-up design", material: "Clear PVC, 0.5mm", role: "Ventilation & light", qty: 6 } },
  { id: "door-frame", label: "Door Frame", category: "metal", bomName: "Pole-Top T-Joints" },
  { id: "door-flap", label: "Door Flap", category: "fabric", bomName: "Wall Fabric (Deewar ka Kapda)" },
  { id: "ground-skirt", label: "Sod Cloth", category: "fabric", bomName: "Ground Skirt (Zameen ki Patti)" },

  // ── BASE ──
  { id: "wooden-deck", label: "Wooden Deck", category: "wooden", fallback: { description: "Raised timber platform (35cm) with joists at 400mm c/c, 25mm decking boards, concrete pier blocks", material: "Treated Pine Wood", role: "Foundation platform", qty: 1 } },
  { id: "guy-ropes", label: "Valance Tie-Down Rope", category: "hardware", fallback: { description: "Zigzag rope lacing through valance grommets down to short pegs near the tent edge — tensions the drip valance and keeps the eave fabric taut against wind uplift", material: "6mm polyester cord, ~25m total", role: "Valance tensioning", qty: 1 } },
  { id: "lateral-guy-lines", label: "Lateral Guy Lines", category: "hardware", bomName: "Guy Ropes", fallback: { description: "5 structural guy lines per side (10 total) running from the eave beam down to ground stakes at ~45° — provides lateral bracing against wind load and keeps the tent frame stable", material: "8mm braided polyester, 3m per line", role: "Structural stability anchoring", qty: 10 } },
  { id: "stakes", label: "Helical Ground Anchors", category: "hardware", bomName: "Helical Screw Anchors" },

  // ── ADVANCED STRUCTURE ──
  { id: "gable-poles", label: "Gable Poles", category: "wooden", bomName: "Gable Pole" },
  { id: "side-rails", label: "Mid-Wall Rails", category: "wooden", fallback: { description: "Horizontal rails at mid-wall height connecting frames — provides wall bracing and inner fabric attachment points", material: "Treated Pine/Eucalyptus, 60mm dia", role: "Wall bracing", qty: 6 } },
  { id: "king-post", label: "King Post", category: "wooden", bomName: "King Post" },
  { id: "purlins", label: "Purlins", category: "wooden", bomName: "Purlins" },
  { id: "porch-posts", label: "Porch Posts", category: "wooden", bomName: "Porch Posts" },
  { id: "porch-beams", label: "Porch Beams", category: "wooden", bomName: "Porch Beams" },
  { id: "hurricane-clips", label: "Hurricane Clips", category: "metal", bomName: "Hurricane Clips" },
  { id: "ridge-cap", label: "Ridge Cap", category: "metal", bomName: "Ridge Cap" },

  // ── INTERIOR ──
  { id: "bed", label: "Bed", category: "interior", fallback: { description: "Queen bed with wooden frame, headboard, mattress, pillows & duvet", material: "Wood / Cotton", role: "Guest sleeping", qty: 1 } },
  { id: "nightstand", label: "Nightstand + Lamp", category: "interior", fallback: { description: "Wooden nightstand with table lamp", material: "Wood / Fabric shade", role: "Bedside storage & lighting", qty: 1 } },
  { id: "sofa", label: "Sofa", category: "interior", fallback: { description: "2-seater sofa with cushions, placed against right wall", material: "Wood frame / Fabric upholstery", role: "Guest seating", qty: 1 } },
  { id: "coffee-table", label: "Coffee Table", category: "interior", fallback: { description: "Small wooden coffee table with cylindrical legs", material: "Solid Wood", role: "Living area surface", qty: 1 } },
  { id: "dresser", label: "Dresser + Mirror", category: "interior", fallback: { description: "Vanity dresser with wall-mounted mirror", material: "Wood / Glass", role: "Guest grooming", qty: 1 } },
  { id: "wardrobe", label: "Wardrobe", category: "interior", fallback: { description: "Standing wardrobe for guest clothing storage", material: "Solid Wood", role: "Storage", qty: 1 } },
  { id: "luggage-rack", label: "Luggage Rack", category: "interior", fallback: { description: "Foldable X-frame luggage rack near entrance", material: "Wood", role: "Luggage storage", qty: 1 } },
  { id: "floor-rug", label: "Floor Rug", category: "interior", fallback: { description: "Central runner rug along walkway + bedroom area rug", material: "Woven Cotton/Jute", role: "Floor covering & comfort", qty: 2 } },
  { id: "porch-swing", label: "Porch Swing", category: "interior", fallback: { description: "Wooden bench swing suspended from porch beam by manila ropes — seats 2, with backrest", material: "Treated Pine + 12mm Manila Rope", role: "Porch seating", qty: 1 } },
  { id: "porch-table", label: "Porch Table Set", category: "interior", fallback: { description: "Small wooden table (600×600mm) with 2 bamboo stools for outdoor dining/drinks", material: "Solid Wood / Bamboo", role: "Porch dining", qty: 1 } },
  { id: "glass-door", label: "Glass Sliding Door", category: "metal", fallback: { description: "Aluminum-framed tempered glass sliding door (optional upgrade from canvas flap), 2000×2200mm double panel", material: "Anodized Aluminum + 8mm Tempered Glass", role: "Front entrance (optional)", qty: 1 } },
  { id: "gi-pipes", label: "Liner Support Battens", category: "wooden", fallback: { description: "Horizontal wooden dowel pipes inserted into inner fabric sleeves — support inner lining and maintain wall/ceiling shape", material: "Treated Pine/Eucalyptus, 25mm dia", role: "Inner fabric frame support", qty: 10 } },

  { id: "inner-fabric", label: "Interior Drop Liner", category: "fabric", fallback: { description: "Poly-cotton inner lining — 2 side panels (6800×3800mm) with wood pipe sleeves + 2 ceiling panels (6800×2600mm). Creates double-wall insulation, hides frame, gives resort-finish interior", material: "180-250 GSM Poly-cotton (beige/cream)", role: "Interior finishing & insulation", qty: 4 } },

  // ── MATERIAL DETAILS ──
  { id: "eyelets", label: "Brass Grommets", category: "hardware", fallback: { description: "Brass-finish metal eyelets punched into canvas at rope & stake attachment points — reinforced with fabric washers", material: "Brass-plated Steel, 12mm ID", role: "Canvas tensioning & anchoring", qty: 32 } },
  { id: "door-zipper", label: "YKK Zippers", category: "hardware", fallback: { description: "Heavy-duty YKK #10 coil zippers on door panel — dual-slider for inside/outside access, UV-resistant tape", material: "YKK #10 Coil, Nylon tape", role: "Door open/close mechanism", qty: 2 } },
  { id: "velcro-strips", label: "Hook-Loop Fasteners", category: "hardware", fallback: { description: "Industrial-grade 3M Dual Lock velcro strips for canvas-to-frame attachment along eave beams and ground skirt edges", material: "3M Dual Lock SJ3550", role: "Quick-attach canvas fastening", qty: 24 } },

  // ── SEWING & STITCHING ──
  { id: "roof-seams", label: "Roof Seams & PU Tape", category: "fabric", fallback: { description: "Double-lap felled seams joining roof panels (25mm fold, stitched twice 18mm apart) + 22mm hot-melt PU seam tape applied at 160-180°C for waterproofing", material: "V-46 UV-resistant bonded polyester thread + 22mm PU tape", role: "Waterproof panel joining", qty: 8 } },
  { id: "drip-valance", label: "Eave Drip Valance", category: "fabric", fallback: { description: "180mm hanging fabric valance along roof eave edges with brass grommets every 0.5m — channels rainwater away from walls", material: "360-500 GSM PU-coated canvas", role: "Rain drip edge", qty: 2 } },
  { id: "door-binding", label: "Door Jamb Webbing", category: "hardware", fallback: { description: "50mm nylon webbing edge-bound around 2000×1650mm door cutout — double-stitched bartack at corners, velcro closure strips on inner face", material: "50mm Nylon Webbing + V-69 thread", role: "Door edge reinforcement", qty: 1 } },
  { id: "hanging-tabs", label: "Suspension Loops", category: "hardware", fallback: { description: "25mm webbing loops (80mm exposed) sewn to inner ceiling panel every 340mm — bartack reinforced, used for hanging lights/mosquito nets", material: "25mm Nylon Webbing", role: "Interior suspension points", qty: 40 } },
  { id: "pipe-sleeves", label: "Batten Pockets", category: "fabric", fallback: { description: "80mm-wide fabric tubes sewn horizontally across inner side panels — 5 per side at 400, 800, 1200, 2200, 3200mm heights. Open ends for wood pipe insertion", material: "280-380 GSM cotton canvas", role: "Inner fabric frame support", qty: 10 } },
  { id: "edge-binding", label: "Selvage Binding Tape", category: "hardware", fallback: { description: "25-50mm nylon webbing bound along all raw canvas edges — 50mm on stress points (door, grommets), 25mm on others. ~40m total", material: "Nylon Webbing, 25-50mm", role: "Raw edge protection & reinforcement", qty: 1 } },
];

export const CATEGORY_COLORS: Record<PartCategory, string> = {
  wooden: "#6B4226",
  metal: "#2C3E50",
  fabric: "#1B5E20",
  hardware: "#4A4A4A",
  interior: "#8D6E63",
};

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  wooden: "Structural Frame",
  metal: "Connections & Joints",
  fabric: "Building Envelope",
  hardware: "Anchoring & Fasteners",
  interior: "Interior Fit-Out",
};
