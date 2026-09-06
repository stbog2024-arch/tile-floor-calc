import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { deleteEstimate, listEstimates, type SavedEstimateRow } from "@/lib/estimates.functions";
import { isEstimateSnapshot } from "@/lib/estimate-snapshot";
import { formatCurrency, formatNumber, roomArea, wallArea } from "@/lib/tile-calc";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/saved-projects")({
  head: () => ({
    meta: [
      { title: "Saved projects — TileCalc" },
      {
        name: "description",
        content:
          "Your saved tile estimates: room details, tile sizes, quantities and costs, ready to reopen in the calculator.",
      },
      { name: "robots", content: "noindex, follow" },
      { property: "og:title", content: "Saved projects — TileCalc" },
      {
        property: "og:description",
        content: "Revisit your saved tile estimates with rooms, tile sizes and costs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedProjects,
  errorComponent: ({ error }) => (
    <p className="mx-auto max-w-3xl px-4 py-16 font-mono text-[12px] text-destructive">
      We couldn&apos;t load your saved projects. {error.message}
    </p>
  ),
  notFoundComponent: () => (
    <p className="mx-auto max-w-3xl px-4 py-16 font-mono text-[12px] text-muted-foreground">
      Nothing here.
    </p>
  ),
});

function SavedProjects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchList = useServerFn(listEstimates);
  const removeFn = useServerFn(deleteEstimate);
  const [open, setOpen] = useState<string | null>(null);

  const { data, isPending, error } = useQuery({
    queryKey: ["saved-estimates"],
    queryFn: () => fetchList(),
  });

  const remove = useMutation({
    mutationFn: (id: string) => removeFn({ data: { id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-estimates"] }),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-[6px] bg-primary font-mono text-[11px] font-700 text-primary-foreground">
              ▦
            </span>
            <span className="font-display text-[15px] font-700 tracking-tight text-foreground">
              TileCalc
            </span>
          </Link>
          <nav className="flex items-center gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <Link to="/" className="hover:text-foreground">
              New estimate
            </Link>
            <button type="button" onClick={signOut} className="uppercase hover:text-foreground">
              Sign out
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-display text-[28px] font-700 tracking-tight text-foreground">
          Saved projects
        </h1>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
          Every estimate you saved, with its rooms, tile sizes, quantities and costs. Open one to
          keep working on it.
        </p>

        {isPending ? (
          <p className="mt-8 font-mono text-[12px] text-muted-foreground">Loading…</p>
        ) : error ? (
          <p className="mt-8 font-mono text-[12px] text-destructive">
            We couldn&apos;t load your projects. Please refresh.
          </p>
        ) : !data || data.length === 0 ? (
          <div className="mt-8 rounded-[12px] bg-panel p-6 ring-1 ring-line">
            <p className="font-mono text-[12px] text-muted-foreground">
              No saved projects yet. Run a calculation and press “Save project”.
            </p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-[9px] bg-primary px-4 py-2.5 font-display text-[14px] font-700 text-primary-foreground"
            >
              Open the calculator
            </Link>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {data.map((row) => (
              <SavedCard
                key={row.id}
                row={row}
                expanded={open === row.id}
                onToggle={() => setOpen(open === row.id ? null : row.id)}
                onDelete={() => remove.mutate(row.id)}
                deleting={remove.isPending && remove.variables === row.id}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function SavedCard({
  row,
  expanded,
  onToggle,
  onDelete,
  deleting,
}: {
  row: SavedEstimateRow;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const money = (n: number) => formatCurrency(n, row.currency, row.custom_symbol);
  const snap = isEstimateSnapshot(row.snapshot) ? row.snapshot : null;
  const modeLabel = row.mode === "floor" ? "Floor" : row.mode === "wall" ? "Wall" : "Floor + Wall";

  return (
    <li className="rounded-[12px] bg-panel p-4 ring-1 ring-line">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[17px] font-700 tracking-tight text-foreground">
            {row.project_name}
          </h2>
          <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
            {new Date(row.created_at).toLocaleDateString()} · {modeLabel} ·{" "}
            {formatNumber(Number(row.total_area))} m² · {row.tiles_to_buy} tiles ·{" "}
            {row.boxes_required} boxes · {money(Number(row.total_cost))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggle}
            className="rounded-[8px] bg-background px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50"
          >
            {expanded ? "Hide details" : "Details"}
          </button>
          <Link
            to="/"
            search={{ project: row.id }}
            className="rounded-[8px] bg-primary px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-primary-foreground uppercase"
          >
            Open in calculator
          </Link>
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="rounded-[8px] bg-background px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase ring-1 ring-line hover:text-destructive disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>

      {expanded && snap ? (
        <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
          <div>
            <h3 className="font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
              Rooms
            </h3>
            <ul className="mt-2 space-y-1">
              {snap.rooms.map((r) => (
                <li key={r.id} className="font-mono text-[11px] text-foreground/80">
                  {r.name}: {formatNumber(roomArea(r))} m² ({r.shape})
                </li>
              ))}
            </ul>
            {snap.walls.length > 0 && row.mode !== "floor" ? (
              <>
                <h3 className="mt-3 font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
                  Walls
                </h3>
                <ul className="mt-2 space-y-1">
                  {snap.walls.map((w) => (
                    <li key={w.id} className="font-mono text-[11px] text-foreground/80">
                      {w.name}: {formatNumber(wallArea(w))} m²
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
          <div>
            <h3 className="font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
              Tiles &amp; materials
            </h3>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-foreground/80">
              <li>
                Floor tile: {snap.tile.length} × {snap.tile.width} {snap.tile.unit}
              </li>
              <li>
                Wall tile: {snap.wallTile.length} × {snap.wallTile.width} {snap.wallTile.unit}
              </li>
              <li>Layout: {snap.layout}</li>
              <li>Waste: {snap.waste}% floor / {snap.wallWaste}% wall</li>
              <li>Tiles per box: {snap.box.tilesPerBox}</li>
              <li>Grout joint: {snap.grout.jointWidth} mm</li>
              <li>Install per m²: {money(snap.cost.installPerSqm)}</li>
              <li>Total cost: {money(Number(row.total_cost))}</li>
            </ul>
          </div>
        </div>
      ) : null}
    </li>
  );
}
