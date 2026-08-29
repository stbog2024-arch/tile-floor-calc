/**
 * Tile calculation engine — pure functions, no UI.
 * All internal math is done in metres / square metres.
 */

export type LengthUnit = "m" | "cm" | "mm" | "ft" | "in";
export type RoomShape = "rectangle" | "square" | "l-shaped" | "custom";
export type TileLayout = "straight" | "brick" | "diagonal" | "herringbone" | "custom";
export type CalcMode = "floor" | "wall" | "both";

export const LENGTH_UNITS: { value: LengthUnit; label: string }[] = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
];

export const TILE_UNITS: { value: LengthUnit; label: string }[] = [
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "in", label: "in" },
  { value: "m", label: "m" },
];

const TO_METRES: Record<LengthUnit, number> = {
  m: 1,
  cm: 0.01,
  mm: 0.001,
  ft: 0.3048,
  in: 0.0254,
};

export function toMetres(value: number, unit: LengthUnit): number {
  if (!isFinite(value)) return 0;
  return value * TO_METRES[unit];
}

export function fromMetres(metres: number, unit: LengthUnit): number {
  return metres / TO_METRES[unit];
}

/** Feet + inches helper (e.g. 12 ft 6 in -> metres) */
export function feetInchesToMetres(feet: number, inches: number): number {
  return toMetres(feet, "ft") + toMetres(inches, "in");
}

export const SQM_PER_SQFT = 0.092903;

export interface Room {
  id: string;
  name: string;
  shape: RoomShape;
  length: number;
  width: number;
  /** second leg of an L-shape, or a directly entered area for "custom" */
  length2: number;
  width2: number;
  areaOverride: number;
  unit: LengthUnit;
  enabled: boolean;
}

export interface Wall {
  id: string;
  name: string;
  height: number;
  width: number;
  count: number;
  doors: number;
  doorHeight: number;
  doorWidth: number;
  windows: number;
  windowHeight: number;
  windowWidth: number;
  unit: LengthUnit;
  enabled: boolean;
}

export interface TileSpec {
  length: number;
  width: number;
  unit: LengthUnit;
  thickness: number; // mm
}

export interface BoxSpec {
  tilesPerBox: number;
  areaPerBox: number; // m² (optional, 0 = derive from tile size)
  pricePerBox: number;
  pricePerTile: number;
}

export interface AdhesiveSpec {
  coveragePerBag: number; // m² per bag
  bagSize: number; // kg
  pricePerBag: number;
}

export interface GroutSpec {
  jointWidth: number; // mm
  bagSize: number; // kg
  pricePerBag: number;
}

export interface CostSpec {
  installPerSqm: number;
  otherCosts: number;
}

export const TILE_PRESETS: { label: string; length: number; width: number; unit: LengthUnit }[] = [
  { label: "30 × 30 cm", length: 30, width: 30, unit: "cm" },
  { label: "40 × 40 cm", length: 40, width: 40, unit: "cm" },
  { label: "60 × 60 cm", length: 60, width: 60, unit: "cm" },
  { label: "30 × 60 cm", length: 30, width: 60, unit: "cm" },
  { label: "60 × 120 cm", length: 60, width: 120, unit: "cm" },
  { label: "12 × 12 in", length: 12, width: 12, unit: "in" },
  { label: "12 × 24 in", length: 12, width: 24, unit: "in" },
];

export const LAYOUTS: { value: TileLayout; label: string; waste: number; note: string }[] = [
  { value: "straight", label: "Straight", waste: 10, note: "Simple grid — 10% is plenty" },
  { value: "brick", label: "Brick / Running bond", waste: 10, note: "Offset rows — 10%" },
  { value: "diagonal", label: "Diagonal", waste: 15, note: "Many angled cuts — 15%" },
  { value: "herringbone", label: "Herringbone", waste: 20, note: "Complex pattern — 20%" },
  { value: "custom", label: "Custom", waste: 15, note: "Pattern-dependent — 15% is a safe start" },
];

export const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD — US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR — Euro" },
  { code: "GBP", symbol: "£", label: "GBP — Pound" },
  { code: "KES", symbol: "KSh", label: "KES — Kenyan Shilling" },
  { code: "ZAR", symbol: "R", label: "ZAR — Rand" },
  { code: "NGN", symbol: "₦", label: "NGN — Naira" },
  { code: "GHS", symbol: "₵", label: "GHS — Cedi" },
  { code: "CUSTOM", symbol: "", label: "Custom currency" },
];

export function formatCurrency(amount: number, code: string, customSymbol = ""): string {
  if (!isFinite(amount)) amount = 0;
  if (code === "CUSTOM") {
    const sym = customSymbol.trim();
    return `${sym ? sym + " " : ""}${formatNumber(amount, 2)}`;
  }
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: amount >= 1000 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${formatNumber(amount, 2)}`;
  }
}

export function formatNumber(value: number, digits = 2): string {
  if (!isFinite(value)) return "0";
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function roomArea(room: Room): number {
  const L = toMetres(room.length, room.unit);
  const W = toMetres(room.width, room.unit);
  switch (room.shape) {
    case "square":
      return L * L;
    case "l-shaped": {
      const L2 = toMetres(room.length2, room.unit);
      const W2 = toMetres(room.width2, room.unit);
      return L * W + L2 * W2;
    }
    case "custom":
      return room.areaOverride > 0 ? room.areaOverride : L * W;
    default:
      return L * W;
  }
}

export function wallArea(wall: Wall): number {
  const H = toMetres(wall.height, wall.unit);
  const W = toMetres(wall.width, wall.unit);
  const gross = H * W * Math.max(1, Math.round(wall.count || 1));
  const doors =
    Math.max(0, wall.doors) * toMetres(wall.doorHeight, wall.unit) * toMetres(wall.doorWidth, wall.unit);
  const windows =
    Math.max(0, wall.windows) *
    toMetres(wall.windowHeight, wall.unit) *
    toMetres(wall.windowWidth, wall.unit);
  return Math.max(0, gross - doors - windows);
}

export function tileArea(tile: TileSpec): number {
  return toMetres(tile.length, tile.unit) * toMetres(tile.width, tile.unit);
}

export interface SurfaceResult {
  /** m² */
  area: number;
  areaSqft: number;
  tileArea: number;
  tilesBeforeWaste: number;
  tilesWithWaste: number;
  tilesToBuy: number;
  wastePercent: number;
  boxesRequired: number;
  areaPerBox: number;
  totalCoverage: number;
  extraCoverage: number;
  tileCost: number;
}

export function calcSurface(
  area: number,
  tile: TileSpec,
  wastePercent: number,
  box: BoxSpec,
): SurfaceResult {
  const tArea = tileArea(tile);
  const tilesBeforeWaste = tArea > 0 ? area / tArea : 0;
  const tilesWithWaste = tilesBeforeWaste * (1 + wastePercent / 100);
  const tilesToBuy = Math.ceil(tilesWithWaste - 1e-9);

  const tilesPerBox = Math.max(0, Math.floor(box.tilesPerBox));
  const areaPerBox = box.areaPerBox > 0 ? box.areaPerBox : tilesPerBox * tArea;
  const boxesRequired = tilesPerBox > 0 ? Math.ceil(tilesToBuy / tilesPerBox - 1e-9) : 0;

  const totalCoverage = boxesRequired > 0 ? boxesRequired * areaPerBox : tilesToBuy * tArea;
  const extraCoverage = Math.max(0, totalCoverage - area);

  let tileCost = 0;
  if (boxesRequired > 0 && box.pricePerBox > 0) tileCost = boxesRequired * box.pricePerBox;
  else if (box.pricePerTile > 0) tileCost = tilesToBuy * box.pricePerTile;

  return {
    area,
    areaSqft: area / SQM_PER_SQFT,
    tileArea: tArea,
    tilesBeforeWaste,
    tilesWithWaste,
    tilesToBuy,
    wastePercent,
    boxesRequired,
    areaPerBox,
    totalCoverage,
    extraCoverage,
    tileCost,
  };
}

export function calcAdhesive(area: number, spec: AdhesiveSpec) {
  const coverage = spec.coveragePerBag > 0 ? spec.coveragePerBag : 0;
  const bags = coverage > 0 ? Math.ceil(area / coverage - 1e-9) : 0;
  return {
    bags,
    totalWeight: bags * (spec.bagSize > 0 ? spec.bagSize : 0),
    cost: bags * (spec.pricePerBag > 0 ? spec.pricePerBag : 0),
  };
}

/**
 * Industry grout formula (kg per m²):
 *   ((tileL + tileW) / (tileL × tileW)) × jointWidth × tileThickness × 1.8
 * with all tile dimensions in millimetres.
 */
export function calcGrout(area: number, tile: TileSpec, grout: GroutSpec) {
  const L = fromMetres(toMetres(tile.length, tile.unit), "mm");
  const W = fromMetres(toMetres(tile.width, tile.unit), "mm");
  const T = tile.thickness > 0 ? tile.thickness : 0;
  const J = grout.jointWidth > 0 ? grout.jointWidth : 0;
  const kgPerSqm = L > 0 && W > 0 ? ((L + W) / (L * W)) * J * T * 1.8 : 0;
  const totalKg = kgPerSqm * area;
  const bags = grout.bagSize > 0 ? Math.ceil(totalKg / grout.bagSize - 1e-9) : 0;
  return {
    kgPerSqm,
    totalKg,
    bags,
    cost: bags * (grout.pricePerBag > 0 ? grout.pricePerBag : 0),
  };
}

export interface ProjectResult {
  floorArea: number;
  wallArea: number;
  totalArea: number;
  floor: SurfaceResult | null;
  wall: SurfaceResult | null;
  tilesToBuy: number;
  boxesRequired: number;
  totalCoverage: number;
  extraCoverage: number;
  adhesive: ReturnType<typeof calcAdhesive>;
  grout: ReturnType<typeof calcGrout>;
  tileCost: number;
  adhesiveCost: number;
  groutCost: number;
  installCost: number;
  otherCost: number;
  totalCost: number;
  perRoom: { name: string; area: number; tiles: number }[];
  warnings: string[];
}

export interface ProjectInput {
  mode: CalcMode;
  rooms: Room[];
  walls: Wall[];
  tile: TileSpec;
  wallTile: TileSpec;
  wastePercent: number;
  wallWastePercent: number;
  box: BoxSpec;
  adhesive: AdhesiveSpec;
  grout: GroutSpec;
  cost: CostSpec;
}

export function calculateProject(input: ProjectInput): ProjectResult {
  const warnings: string[] = [];
  const useFloor = input.mode === "floor" || input.mode === "both";
  const useWall = input.mode === "wall" || input.mode === "both";

  const activeRooms = input.rooms.filter((r) => r.enabled);
  const activeWalls = input.walls.filter((w) => w.enabled);

  const floorArea = useFloor ? activeRooms.reduce((sum, r) => sum + roomArea(r), 0) : 0;
  const wallAreaTotal = useWall ? activeWalls.reduce((sum, w) => sum + wallArea(w), 0) : 0;

  if (useFloor && floorArea <= 0) warnings.push("Enter room dimensions to get a floor estimate.");
  if (useFloor && tileArea(input.tile) <= 0) warnings.push("Enter valid tile dimensions.");
  if (useWall && wallAreaTotal <= 0) warnings.push("Enter wall dimensions to get a wall estimate.");

  const floor = useFloor
    ? calcSurface(floorArea, input.tile, input.wastePercent, input.box)
    : null;
  const wall = useWall
    ? calcSurface(wallAreaTotal, input.wallTile, input.wallWastePercent, input.box)
    : null;

  const totalArea = floorArea + wallAreaTotal;
  const adhesive = calcAdhesive(totalArea, input.adhesive);
  const groutTile = useFloor ? input.tile : input.wallTile;
  const grout = calcGrout(totalArea, groutTile, input.grout);

  const tileCost = (floor?.tileCost ?? 0) + (wall?.tileCost ?? 0);
  const installCost = totalArea * Math.max(0, input.cost.installPerSqm);
  const otherCost = Math.max(0, input.cost.otherCosts);
  const totalCost = tileCost + adhesive.cost + grout.cost + installCost + otherCost;

  const tArea = tileArea(input.tile);
  const perRoom = activeRooms.map((r) => {
    const a = roomArea(r);
    return {
      name: r.name,
      area: a,
      tiles: tArea > 0 ? Math.ceil((a / tArea) * (1 + input.wastePercent / 100) - 1e-9) : 0,
    };
  });

  return {
    floorArea,
    wallArea: wallAreaTotal,
    totalArea,
    floor,
    wall,
    tilesToBuy: (floor?.tilesToBuy ?? 0) + (wall?.tilesToBuy ?? 0),
    boxesRequired: (floor?.boxesRequired ?? 0) + (wall?.boxesRequired ?? 0),
    totalCoverage: (floor?.totalCoverage ?? 0) + (wall?.totalCoverage ?? 0),
    extraCoverage: (floor?.extraCoverage ?? 0) + (wall?.extraCoverage ?? 0),
    adhesive,
    grout,
    tileCost,
    adhesiveCost: adhesive.cost,
    groutCost: grout.cost,
    installCost,
    otherCost,
    totalCost,
    perRoom,
    warnings,
  };
}

export const ROOM_PRESETS = [
  "Living Room",
  "Bedroom 1",
  "Bedroom 2",
  "Kitchen",
  "Bathroom",
  "Hallway",
  "Custom Room",
];

export function newRoom(name = "Living Room", unit: LengthUnit = "m"): Room {
  return {
    id: Math.random().toString(36).slice(2, 9),
    name,
    shape: "rectangle",
    length: 0,
    width: 0,
    length2: 0,
    width2: 0,
    areaOverride: 0,
    unit,
    enabled: true,
  };
}

export function newWall(name = "Wall set 1", unit: LengthUnit = "m"): Wall {
  return {
    id: Math.random().toString(36).slice(2, 9),
    name,
    height: 0,
    width: 0,
    count: 1,
    doors: 0,
    doorHeight: 2.1,
    doorWidth: 0.9,
    windows: 0,
    windowHeight: 1.2,
    windowWidth: 1.2,
    unit,
    enabled: true,
  };
}
