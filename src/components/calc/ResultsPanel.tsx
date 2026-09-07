import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { generateEstimatePdf } from "@/lib/pdf-report";
import { saveEstimate } from "@/lib/estimates.functions";
import type { EstimateSnapshot } from "@/lib/estimate-snapshot";
import { supabase } from "@/integrations/supabase/client";
import {
  formatCurrency,
  formatNumber,
  type CalcMode,
  type ProjectResult,
  type Room,
  type TileSpec,
  type Wall,
} from "@/lib/tile-calc";

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/60 py-2 last:border-0">
      <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </span>
      <span
        className={`font-mono tabular-nums ${
          strong ? "text-[15px] font-700 text-foreground" : "text-[13px] text-foreground/80"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function Block({ title, index, children }: { title: string; index: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[10px] bg-panel p-4 ring-1 ring-line">
      <h3 className="mb-2 flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-foreground uppercase">
        <span className="text-[9px] text-primary">{index}</span> {title}
      </h3>
      {children}
    </section>
  );
}

export function ResultsPanel({
  result,
  tile,
  wallTile,
  mode,
  currency,
  customSymbol,
  projectName,
  rooms,
  walls,
  calculated,
  onNew,
  snapshot,
}: {
  result: ProjectResult;
  tile: TileSpec;
  wallTile: TileSpec;
  mode: CalcMode;
  currency: string;
  customSymbol: string;
  projectName: string;
  rooms: Room[];
  walls: Wall[];
  calculated: boolean;
  onNew: () => void;
  snapshot: EstimateSnapshot;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const [pdfState, setPdfState] = useState<"idle" | "working" | "error">("idle");
  const [signedIn, setSignedIn] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "working" | "saved" | "error">("idle");
  const navigate = useNavigate();
  const saveFn = useServerFn(saveEstimate);

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function saveProject() {
    if (!signedIn) {
      void navigate({ to: "/auth" });
      return;
    }
    setSaveState("working");
    try {
      await saveFn({
        data: {
          projectName,
          mode,
          currency,
          customSymbol,
          totalArea: result.totalArea,
          tilesToBuy: result.tilesToBuy,
          boxesRequired: result.boxesRequired,
          totalCost: result.totalCost,
          snapshot,
        },
      });
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2500);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 2500);
    }
  }
  const money = (n: number) => formatCurrency(n, currency, customSymbol);

  const summaryText = [
    `${projectName} — tile estimate`,
    `Total area: ${formatNumber(result.totalArea)} m² (${formatNumber(result.totalArea / 0.092903)} sq ft)`,
    `Tiles to buy: ${result.tilesToBuy}`,
    `Boxes: ${result.boxesRequired}`,
    `Adhesive: ${result.adhesive.bags} bags (${formatNumber(result.adhesive.totalWeight, 0)} kg)`,
    `Grout: ${formatNumber(result.grout.totalKg)} kg / ${result.grout.bags} bags`,
    result.totalCost > 0 ? `Estimated cost: ${money(result.totalCost)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function downloadPdf() {
    setPdfState("working");
    try {
      await generateEstimatePdf({
        projectName,
        mode,
        rooms,
        walls,
        tile,
        wallTile,
        result,
        currency,
        customSymbol,
      });
      setPdfState("idle");
    } catch {
      setPdfState("error");
      setTimeout(() => setPdfState("idle"), 2500);
    }
  }

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Floor Tile Calculator", text: summaryText, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    void copy(`${summaryText}\n${url}`, "share");
  }

  const empty = !calculated && result.totalArea <= 0;

  return (
    <aside className="lg:sticky lg:top-6 lg:self-start" id="results">
      <div className="animate-rise rounded-[14px] bg-card p-5 ring-1 ring-line print:ring-0">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-primary uppercase">
              Estimate
            </p>
            <h2 className="font-display text-[20px] font-700 tracking-tight text-foreground">
              {projectName || "Your project"}
            </h2>
          </div>
          <span className="rounded-full bg-background px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase ring-1 ring-line">
            {mode === "floor" ? "Floor" : mode === "wall" ? "Wall" : "Floor + Wall"}
          </span>
        </header>

        {empty ? (
          <p className="rounded-[10px] bg-panel p-4 font-mono text-[12px] leading-relaxed text-muted-foreground ring-1 ring-line">
            Enter your room and tile sizes on the left — results update instantly, no sign-up
            needed.
          </p>
        ) : (
          <div className="space-y-3">
            {result.warnings.length > 0 ? (
              <ul className="space-y-1 rounded-[10px] bg-panel p-3 ring-1 ring-destructive/30">
                {result.warnings.map((w) => (
                  <li key={w} className="font-mono text-[11px] text-destructive">
                    ! {w}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <div className="animate-snapin rounded-[10px] bg-primary p-4 text-primary-foreground">
                <p className="font-mono text-[9px] tracking-[0.2em] uppercase opacity-80">
                  Tiles to buy
                </p>
                <p className="font-display text-[34px] leading-none font-700 tabular-nums">
                  {result.tilesToBuy}
                </p>
              </div>
              <div className="rounded-[10px] bg-panel p-4 ring-1 ring-line">
                <p className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
                  Boxes
                </p>
                <p className="font-display text-[34px] leading-none font-700 tabular-nums text-foreground">
                  {result.boxesRequired}
                </p>
              </div>
            </div>

            <Block index="01" title="Area">
              <Row label="Floor area" value={`${formatNumber(result.floorArea)} m²`} />
              <Row label="Wall area" value={`${formatNumber(result.wallArea)} m²`} />
              <Row label="Total area" value={`${formatNumber(result.totalArea)} m²`} strong />
              <Row label="Total in sq ft" value={`${formatNumber(result.totalArea / 0.092903)} ft²`} />
            </Block>

            <Block index="02" title="Tiles">
              {result.floor ? (
                <>
                  <Row
                    label="Floor tile size"
                    value={`${tile.length} × ${tile.width} ${tile.unit}`}
                  />
                  <Row
                    label="Floor tiles (no waste)"
                    value={formatNumber(result.floor.tilesBeforeWaste, 1)}
                  />
                  <Row
                    label={`Floor + ${result.floor.wastePercent}% waste`}
                    value={String(result.floor.tilesToBuy)}
                    strong
                  />
                </>
              ) : null}
              {result.wall ? (
                <>
                  <Row
                    label="Wall tile size"
                    value={`${wallTile.length} × ${wallTile.width} ${wallTile.unit}`}
                  />
                  <Row
                    label={`Wall + ${result.wall.wastePercent}% waste`}
                    value={String(result.wall.tilesToBuy)}
                    strong
                  />
                </>
              ) : null}
              <Row label="Coverage bought" value={`${formatNumber(result.totalCoverage)} m²`} />
              <Row label="Spare coverage" value={`${formatNumber(result.extraCoverage)} m²`} />
            </Block>

            <Block index="03" title="Adhesive & grout">
              <Row label="Adhesive bags" value={String(result.adhesive.bags)} strong />
              <Row label="Adhesive weight" value={`${formatNumber(result.adhesive.totalWeight, 0)} kg`} />
              <Row label="Grout needed" value={`${formatNumber(result.grout.totalKg)} kg`} strong />
              <Row label="Grout bags" value={String(result.grout.bags)} />
              <Row label="Grout per m²" value={`${formatNumber(result.grout.kgPerSqm)} kg`} />
            </Block>

            <Block index="04" title="Cost estimate">
              <Row label="Tiles" value={money(result.tileCost)} />
              <Row label="Adhesive" value={money(result.adhesiveCost)} />
              <Row label="Grout" value={money(result.groutCost)} />
              <Row label="Installation" value={money(result.installCost)} />
              <Row label="Other" value={money(result.otherCost)} />
              <Row label="Total" value={money(result.totalCost)} strong />
            </Block>

            {result.perRoom.length > 1 ? (
              <Block index="05" title="Per room">
                {result.perRoom.map((r) => (
                  <Row
                    key={r.name}
                    label={r.name}
                    value={`${formatNumber(r.area)} m² · ${r.tiles} tiles`}
                  />
                ))}
              </Block>
            ) : null}
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2 print:hidden">
          <button
            type="button"
            onClick={downloadPdf}
            disabled={pdfState === "working"}
            className="rounded-[8px] bg-background px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50 disabled:opacity-60"
          >
            {pdfState === "working"
              ? "Preparing…"
              : pdfState === "error"
                ? "PDF failed"
                : "Download PDF"}
          </button>
          <button
            type="button"
            onClick={() => copy(summaryText, "sum")}
            className="rounded-[8px] bg-background px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50"
          >
            {copied === "sum" ? "Copied" : "Copy results"}
          </button>
          <button
            type="button"
            onClick={share}
            className="rounded-[8px] bg-background px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50"
          >
            {copied === "share" ? "Link copied" : "Share"}
          </button>
          <button
            type="button"
            onClick={onNew}
            className="rounded-[8px] bg-background px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50"
          >
            New estimate
          </button>
          <button
            type="button"
            onClick={saveProject}
            disabled={saveState === "working"}
            className="col-span-2 rounded-[8px] bg-primary px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-primary-foreground uppercase disabled:opacity-60"
          >
            {saveState === "working"
              ? "Saving…"
              : saveState === "saved"
                ? "Saved ✓"
                : saveState === "error"
                  ? "Save failed"
                  : signedIn
                    ? "Save project"
                    : "Sign in to save project"}
          </button>
          {signedIn ? (
            <Link
              to="/saved-projects"
              className="col-span-2 rounded-[8px] bg-background px-3 py-2.5 text-center font-mono text-[10px] tracking-[0.14em] text-foreground/70 uppercase ring-1 ring-line hover:ring-primary/50"
            >
              My saved projects
            </Link>
          ) : null}
        </div>

        <p className="mt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
          Results are estimates. Actual quantities vary with cuts, room geometry, layout pattern,
          tile batch sizes and manufacturer packaging. Always confirm with your installer before
          ordering.
        </p>
      </div>
    </aside>
  );
}
