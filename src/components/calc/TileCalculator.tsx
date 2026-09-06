import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getEstimate } from "@/lib/estimates.functions";
import { isEstimateSnapshot, type EstimateSnapshot } from "@/lib/estimate-snapshot";
import {
  CURRENCIES,
  LAYOUTS,
  LENGTH_UNITS,
  ROOM_PRESETS,
  TILE_PRESETS,
  TILE_UNITS,
  calculateProject,
  newRoom,
  newWall,
  roomArea,
  wallArea,
  formatNumber,
  type AdhesiveSpec,
  type BoxSpec,
  type CalcMode,
  type CostSpec,
  type GroutSpec,
  type LengthUnit,
  type Room,
  type RoomShape,
  type TileLayout,
  type TileSpec,
  type Wall,
} from "@/lib/tile-calc";
import { Chip, Collapsible, FieldLabel, NumField, SegButton, SegGroup, TextField } from "./ui";
import { ResultsPanel } from "./ResultsPanel";

const SHAPES: { value: RoomShape; label: string }[] = [
  { value: "rectangle", label: "Rectangle" },
  { value: "l-shaped", label: "L-shaped" },
  { value: "square", label: "Square" },
  { value: "custom", label: "Custom" },
];

const MODES: { value: CalcMode; label: string }[] = [
  { value: "floor", label: "Floor" },
  { value: "wall", label: "Wall" },
  { value: "both", label: "Floor + Wall" },
];

const WASTE_OPTIONS = [5, 10, 15, 20];

export function TileCalculator({
  hero,
  loadProjectId,
}: {
  hero?: ReactNode;
  loadProjectId?: string;
}) {
  const [projectName, setProjectName] = useState("My tiling project");
  const [mode, setMode] = useState<CalcMode>("floor");
  const [unit, setUnit] = useState<LengthUnit>("m");
  const [rooms, setRooms] = useState<Room[]>([{ ...newRoom("Living Room", "m"), length: 4.2, width: 3.6 }]);
  const [walls, setWalls] = useState<Wall[]>([newWall("Bathroom walls", "m")]);

  const [tile, setTile] = useState<TileSpec>({ length: 60, width: 60, unit: "cm", thickness: 9 });
  const [wallTile, setWallTile] = useState<TileSpec>({ length: 30, width: 60, unit: "cm", thickness: 7 });
  const [layout, setLayout] = useState<TileLayout>("straight");
  const [waste, setWaste] = useState(10);
  const [wallWaste, setWallWaste] = useState(10);
  const [customWaste, setCustomWaste] = useState(false);

  const [box, setBox] = useState<BoxSpec>({ tilesPerBox: 4, areaPerBox: 0, pricePerBox: 0, pricePerTile: 0 });
  const [adhesive, setAdhesive] = useState<AdhesiveSpec>({ coveragePerBag: 4, bagSize: 20, pricePerBag: 0 });
  const [grout, setGrout] = useState<GroutSpec>({ jointWidth: 2, bagSize: 5, pricePerBag: 0 });
  const [cost, setCost] = useState<CostSpec>({ installPerSqm: 0, otherCosts: 0 });
  const [currency, setCurrency] = useState("USD");
  const [customCurrency, setCustomCurrency] = useState("");
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(
    () =>
      calculateProject({
        mode,
        rooms,
        walls,
        tile,
        wallTile,
        wastePercent: waste,
        wallWastePercent: wallWaste,
        box,
        adhesive,
        grout,
        cost,
      }),
    [mode, rooms, walls, tile, wallTile, waste, wallWaste, box, adhesive, grout, cost],
  );

  const snapshot: EstimateSnapshot = {
    projectName,
    mode,
    unit,
    rooms,
    walls,
    tile,
    wallTile,
    layout,
    waste,
    wallWaste,
    box,
    adhesive,
    grout,
    cost,
    currency,
    customCurrency,
  };

  function applySnapshot(s: EstimateSnapshot) {
    setProjectName(s.projectName ?? "Saved project");
    setMode(s.mode ?? "floor");
    setUnit(s.unit ?? "m");
    setRooms(s.rooms ?? []);
    setWalls(s.walls ?? []);
    setTile(s.tile);
    setWallTile(s.wallTile);
    setLayout(s.layout ?? "straight");
    setWaste(s.waste ?? 10);
    setWallWaste(s.wallWaste ?? 10);
    setCustomWaste(true);
    setBox(s.box);
    setAdhesive(s.adhesive);
    setGrout(s.grout);
    setCost(s.cost);
    setCurrency(s.currency ?? "USD");
    setCustomCurrency(s.customCurrency ?? "");
    setCalculated(true);
  }

  const fetchEstimate = useServerFn(getEstimate);
  useEffect(() => {
    if (!loadProjectId) return;
    let cancelled = false;
    void (async () => {
      try {
        const row = await fetchEstimate({ data: { id: loadProjectId } });
        if (!cancelled && row && isEstimateSnapshot(row.snapshot)) applySnapshot(row.snapshot);
      } catch {
        /* not signed in or not found — keep the current session */
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadProjectId]);


  function updateRoom(id: string, patch: Partial<Room>) {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function updateWall(id: string, patch: Partial<Wall>) {
    setWalls((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function applyUnit(next: LengthUnit) {
    setUnit(next);
    setRooms((prev) => prev.map((r) => ({ ...r, unit: next })));
    setWalls((prev) => prev.map((w) => ({ ...w, unit: next })));
  }

  function applyLayout(next: TileLayout) {
    setLayout(next);
    const suggestion = LAYOUTS.find((l) => l.value === next);
    if (suggestion && !customWaste) setWaste(suggestion.waste);
  }

  function reset() {
    setProjectName("My tiling project");
    setMode("floor");
    setUnit("m");
    setRooms([newRoom("Living Room", "m")]);
    setWalls([newWall("Bathroom walls", "m")]);
    setTile({ length: 60, width: 60, unit: "cm", thickness: 9 });
    setWallTile({ length: 30, width: 60, unit: "cm", thickness: 7 });
    setLayout("straight");
    setWaste(10);
    setWallWaste(10);
    setCustomWaste(false);
    setBox({ tilesPerBox: 4, areaPerBox: 0, pricePerBox: 0, pricePerTile: 0 });
    setAdhesive({ coveragePerBag: 4, bagSize: 20, pricePerBag: 0 });
    setGrout({ jointWidth: 2, bagSize: 5, pricePerBag: 0 });
    setCost({ installPerSqm: 0, otherCosts: 0 });
    setCalculated(false);
  }

  const showFloor = mode === "floor" || mode === "both";
  const showWall = mode === "wall" || mode === "both";

  return (
    <div id="calculator" className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
      <div>
        {hero}
        <form
          className="animate-rise mt-7 rounded-[14px] bg-panel p-5 ring-1 ring-black/5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            setCalculated(true);
          }}
        >
          <div className="mb-5">
            <TextField label="Project name" value={projectName} onChange={setProjectName} />
          </div>

          <div className="mb-5">
            <FieldLabel>Project mode</FieldLabel>
            <SegGroup cols={3}>
              {MODES.map((m) => (
                <SegButton key={m.value} active={mode === m.value} onClick={() => setMode(m.value)}>
                  {m.label}
                </SegButton>
              ))}
            </SegGroup>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <FieldLabel hint="All measurements are converted automatically.">Unit</FieldLabel>
              <SegGroup cols={4}>
                {LENGTH_UNITS.map((u) => (
                  <SegButton key={u.value} active={unit === u.value} onClick={() => applyUnit(u.value)}>
                    {u.label}
                  </SegButton>
                ))}
              </SegGroup>
            </div>
            <div>
              <FieldLabel hint="Suggested waste updates with the layout — you can override it.">
                Tile layout
              </FieldLabel>
              <div className="flex flex-wrap gap-1.5">
                {LAYOUTS.map((l) => (
                  <Chip
                    key={l.value}
                    active={layout === l.value}
                    title={l.note}
                    onClick={() => applyLayout(l.value)}
                  >
                    {l.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          {showFloor ? (
            <div className="mt-6 border-t border-line pt-5">
              <div className="mb-3 flex items-center justify-between">
                <FieldLabel hint="Add every room you are tiling for a combined project total.">
                  Rooms &amp; areas
                </FieldLabel>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {formatNumber(result.floorArea)} m² total
                </span>
              </div>

              <div className="space-y-4">
                {rooms.map((room, i) => (
                  <div key={room.id} className="rounded-[10px] bg-background p-3.5 ring-1 ring-line">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <input
                        value={room.name}
                        aria-label={`Room ${i + 1} name`}
                        onChange={(e) => updateRoom(room.id, { name: e.target.value })}
                        className="min-w-0 truncate rounded-[6px] bg-transparent px-1 py-1 font-display text-[14px] font-700 tracking-tight text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          {formatNumber(roomArea(room))} m²
                        </span>
                        {rooms.length > 1 ? (
                          <button
                            type="button"
                            aria-label={`Remove ${room.name}`}
                            onClick={() => setRooms((prev) => prev.filter((r) => r.id !== room.id))}
                            className="rounded-[6px] px-2 py-1 font-mono text-[11px] text-muted-foreground ring-1 ring-line hover:text-destructive"
                          >
                            ✕
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-3">
                      <SegGroup cols={4}>
                        {SHAPES.map((s) => (
                          <SegButton
                            key={s.value}
                            active={room.shape === s.value}
                            onClick={() => updateRoom(room.id, { shape: s.value })}
                          >
                            {s.label}
                          </SegButton>
                        ))}
                      </SegGroup>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <NumField
                        label={room.shape === "square" ? "Side" : "Length"}
                        value={room.length}
                        suffix={unit}
                        placeholder="4.20"
                        onChange={(n) => updateRoom(room.id, { length: n })}
                      />
                      {room.shape !== "square" ? (
                        <NumField
                          label="Width"
                          value={room.width}
                          suffix={unit}
                          placeholder="3.60"
                          onChange={(n) => updateRoom(room.id, { width: n })}
                        />
                      ) : null}
                    </div>

                    {room.shape === "l-shaped" ? (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <NumField
                          label="Leg 2 length"
                          value={room.length2}
                          suffix={unit}
                          onChange={(n) => updateRoom(room.id, { length2: n })}
                        />
                        <NumField
                          label="Leg 2 width"
                          value={room.width2}
                          suffix={unit}
                          onChange={(n) => updateRoom(room.id, { width2: n })}
                        />
                      </div>
                    ) : null}

                    {room.shape === "custom" ? (
                      <div className="mt-3">
                        <NumField
                          label="Known area"
                          value={room.areaOverride}
                          suffix="m²"
                          hint="Already know the area? Enter it directly in square metres."
                          onChange={(n) => updateRoom(room.id, { areaOverride: n })}
                        />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {ROOM_PRESETS.map((name) => (
                  <Chip key={name} onClick={() => setRooms((prev) => [...prev, newRoom(name, unit)])}>
                    + {name}
                  </Chip>
                ))}
              </div>
            </div>
          ) : null}

          {showWall ? (
            <div className="mt-6 border-t border-line pt-5">
              <div className="mb-3 flex items-center justify-between">
                <FieldLabel hint="Openings are subtracted from the gross wall area.">
                  Walls
                </FieldLabel>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {formatNumber(result.wallArea)} m² total
                </span>
              </div>
              <div className="space-y-4">
                {walls.map((wall, i) => (
                  <div key={wall.id} className="rounded-[10px] bg-background p-3.5 ring-1 ring-line">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <input
                        value={wall.name}
                        aria-label={`Wall set ${i + 1} name`}
                        onChange={(e) => updateWall(wall.id, { name: e.target.value })}
                        className="min-w-0 truncate rounded-[6px] bg-transparent px-1 py-1 font-display text-[14px] font-700 tracking-tight text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                          {formatNumber(wallArea(wall))} m²
                        </span>
                        {walls.length > 1 ? (
                          <button
                            type="button"
                            aria-label={`Remove ${wall.name}`}
                            onClick={() => setWalls((prev) => prev.filter((w) => w.id !== wall.id))}
                            className="rounded-[6px] px-2 py-1 font-mono text-[11px] text-muted-foreground ring-1 ring-line hover:text-destructive"
                          >
                            ✕
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <NumField
                        label="Height"
                        value={wall.height}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { height: n })}
                      />
                      <NumField
                        label="Width"
                        value={wall.width}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { width: n })}
                      />
                      <NumField
                        label="Walls"
                        value={wall.count}
                        min={1}
                        step="1"
                        onChange={(n) => updateWall(wall.id, { count: n })}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <NumField
                        label="Doors"
                        value={wall.doors}
                        step="1"
                        onChange={(n) => updateWall(wall.id, { doors: n })}
                      />
                      <NumField
                        label="Door H"
                        value={wall.doorHeight}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { doorHeight: n })}
                      />
                      <NumField
                        label="Door W"
                        value={wall.doorWidth}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { doorWidth: n })}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <NumField
                        label="Windows"
                        value={wall.windows}
                        step="1"
                        onChange={(n) => updateWall(wall.id, { windows: n })}
                      />
                      <NumField
                        label="Window H"
                        value={wall.windowHeight}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { windowHeight: n })}
                      />
                      <NumField
                        label="Window W"
                        value={wall.windowWidth}
                        suffix={unit}
                        onChange={(n) => updateWall(wall.id, { windowWidth: n })}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip onClick={() => setWalls((prev) => [...prev, newWall(`Wall set ${prev.length + 1}`, unit)])}>
                  + Add wall set
                </Chip>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <NumField
                  label="Wall tile L"
                  value={wallTile.length}
                  suffix={wallTile.unit}
                  onChange={(n) => setWallTile({ ...wallTile, length: n })}
                />
                <NumField
                  label="Wall tile W"
                  value={wallTile.width}
                  suffix={wallTile.unit}
                  onChange={(n) => setWallTile({ ...wallTile, width: n })}
                />
                <NumField
                  label="Wall waste %"
                  value={wallWaste}
                  suffix="%"
                  onChange={(n) => setWallWaste(n)}
                />
              </div>
            </div>
          ) : null}

          <div className="mt-6 border-t border-line pt-5">
            <FieldLabel hint="Pick a preset or type your own tile size.">Tile size</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {TILE_PRESETS.map((p) => (
                <Chip
                  key={p.label}
                  active={tile.length === p.length && tile.width === p.width && tile.unit === p.unit}
                  onClick={() => setTile({ ...tile, length: p.length, width: p.width, unit: p.unit })}
                >
                  {p.label}
                </Chip>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <NumField
                label="Tile length"
                value={tile.length}
                suffix={tile.unit}
                onChange={(n) => setTile({ ...tile, length: n })}
              />
              <NumField
                label="Tile width"
                value={tile.width}
                suffix={tile.unit}
                onChange={(n) => setTile({ ...tile, width: n })}
              />
              <NumField
                label="Thickness"
                value={tile.thickness}
                suffix="mm"
                hint="Used for the grout estimate."
                onChange={(n) => setTile({ ...tile, thickness: n })}
              />
              <div>
                <FieldLabel>Tile unit</FieldLabel>
                <SegGroup cols={4}>
                  {TILE_UNITS.map((u) => (
                    <SegButton
                      key={u.value}
                      active={tile.unit === u.value}
                      onClick={() => setTile({ ...tile, unit: u.value })}
                    >
                      {u.label}
                    </SegButton>
                  ))}
                </SegGroup>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <FieldLabel hint="10% straight layouts · 15% diagonal or many cuts · 20% complex patterns.">
              Waste allowance
            </FieldLabel>
            <div className="flex flex-wrap gap-2">
              {WASTE_OPTIONS.map((w) => (
                <Chip
                  key={w}
                  active={!customWaste && waste === w}
                  onClick={() => {
                    setCustomWaste(false);
                    setWaste(w);
                  }}
                >
                  {w}%
                  {w === 10 ? <span className="opacity-70"> · straight</span> : null}
                  {w === 15 ? <span className="opacity-70"> · diagonal</span> : null}
                  {w === 20 ? <span className="opacity-70"> · complex</span> : null}
                </Chip>
              ))}
              <Chip active={customWaste} onClick={() => setCustomWaste(true)}>
                Custom
              </Chip>
            </div>
            {customWaste ? (
              <div className="mt-3 max-w-[180px]">
                <NumField label="Custom waste" value={waste} suffix="%" onChange={setWaste} />
              </div>
            ) : null}
          </div>

          <div className="mt-5 divide-y divide-line border-t border-line">
            <Collapsible index="02" title="Box & packaging">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <NumField
                  label="Tiles/box"
                  value={box.tilesPerBox}
                  step="1"
                  onChange={(n) => setBox({ ...box, tilesPerBox: n })}
                />
                <NumField
                  label="Area/box"
                  value={box.areaPerBox}
                  suffix="m²"
                  hint="Leave blank to derive from tile size × tiles per box."
                  onChange={(n) => setBox({ ...box, areaPerBox: n })}
                />
                <NumField
                  label="Price/box"
                  value={box.pricePerBox}
                  onChange={(n) => setBox({ ...box, pricePerBox: n })}
                />
                <NumField
                  label="Price/tile"
                  value={box.pricePerTile}
                  hint="Used when no box price is entered."
                  onChange={(n) => setBox({ ...box, pricePerTile: n })}
                />
              </div>
            </Collapsible>

            <Collapsible index="03" title="Adhesive">
              <div className="grid grid-cols-3 gap-3">
                <NumField
                  label="Coverage/bag"
                  value={adhesive.coveragePerBag}
                  suffix="m²"
                  onChange={(n) => setAdhesive({ ...adhesive, coveragePerBag: n })}
                />
                <NumField
                  label="Bag size"
                  value={adhesive.bagSize}
                  suffix="kg"
                  onChange={(n) => setAdhesive({ ...adhesive, bagSize: n })}
                />
                <NumField
                  label="Price/bag"
                  value={adhesive.pricePerBag}
                  onChange={(n) => setAdhesive({ ...adhesive, pricePerBag: n })}
                />
              </div>
              <p className="mt-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
                Adhesive needs vary with tile size, substrate condition, trowel size and installation
                method. Treat this as a guide only.
              </p>
            </Collapsible>

            <Collapsible index="04" title="Grout">
              <div className="grid grid-cols-3 gap-3">
                <NumField
                  label="Joint width"
                  value={grout.jointWidth}
                  suffix="mm"
                  onChange={(n) => setGrout({ ...grout, jointWidth: n })}
                />
                <NumField
                  label="Bag size"
                  value={grout.bagSize}
                  suffix="kg"
                  onChange={(n) => setGrout({ ...grout, bagSize: n })}
                />
                <NumField
                  label="Price/bag"
                  value={grout.pricePerBag}
                  onChange={(n) => setGrout({ ...grout, pricePerBag: n })}
                />
              </div>
            </Collapsible>

            <Collapsible index="05" title="Cost & currency">
              <div className="mb-3 flex flex-wrap gap-2">
                {CURRENCIES.map((c) => (
                  <Chip
                    key={c.code}
                    active={currency === c.code}
                    title={c.label}
                    onClick={() => setCurrency(c.code)}
                  >
                    {c.code === "CUSTOM" ? "Custom" : c.code}
                  </Chip>
                ))}
              </div>
              {currency === "CUSTOM" ? (
                <div className="mb-3 max-w-[220px]">
                  <TextField
                    label="Currency symbol"
                    value={customCurrency}
                    placeholder="e.g. TSh"
                    onChange={setCustomCurrency}
                  />
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-3">
                <NumField
                  label="Install / m²"
                  value={cost.installPerSqm}
                  onChange={(n) => setCost({ ...cost, installPerSqm: n })}
                />
                <NumField
                  label="Other costs"
                  value={cost.otherCosts}
                  hint="Screed, trims, spacers, delivery."
                  onChange={(n) => setCost({ ...cost, otherCosts: n })}
                />
              </div>
            </Collapsible>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 rounded-[9px] bg-primary px-4 py-3 font-display text-[15px] font-700 tracking-tight text-primary-foreground ring-1 ring-primary transition-transform hover:-translate-y-0.5"
            >
              Calculate My Tiles
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-[9px] bg-background px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-foreground/60 uppercase ring-1 ring-line hover:ring-primary/40"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      <ResultsPanel
        result={result}
        tile={tile}
        wallTile={wallTile}
        mode={mode}
        currency={currency}
        customSymbol={customCurrency}
        projectName={projectName}
        rooms={rooms}
        walls={walls}
        calculated={calculated}
        onNew={reset}
        snapshot={snapshot}
      />
    </div>
  );
}
