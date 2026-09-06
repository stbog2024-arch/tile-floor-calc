import type {
  AdhesiveSpec,
  BoxSpec,
  CalcMode,
  CostSpec,
  GroutSpec,
  LengthUnit,
  Room,
  TileLayout,
  TileSpec,
  Wall,
} from "@/lib/tile-calc";

/** Everything needed to rebuild a calculator session exactly as it was saved. */
export interface EstimateSnapshot {
  projectName: string;
  mode: CalcMode;
  unit: LengthUnit;
  rooms: Room[];
  walls: Wall[];
  tile: TileSpec;
  wallTile: TileSpec;
  layout: TileLayout;
  waste: number;
  wallWaste: number;
  box: BoxSpec;
  adhesive: AdhesiveSpec;
  grout: GroutSpec;
  cost: CostSpec;
  currency: string;
  customCurrency: string;
}

export function isEstimateSnapshot(value: unknown): value is EstimateSnapshot {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<EstimateSnapshot>;
  return Array.isArray(v.rooms) && Array.isArray(v.walls) && !!v.tile && !!v.wallTile;
}
