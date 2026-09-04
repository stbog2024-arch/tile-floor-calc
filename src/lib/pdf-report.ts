import {
  formatNumber,
  roomArea,
  wallArea,
  type CalcMode,
  type ProjectResult,
  type Room,
  type TileSpec,
  type Wall,
} from "./tile-calc";

export interface ReportInput {
  projectName: string;
  mode: CalcMode;
  rooms: Room[];
  walls: Wall[];
  tile: TileSpec;
  wallTile: TileSpec;
  result: ProjectResult;
  currency: string;
  customSymbol: string;
}

/** PDF-safe money string (standard PDF fonts lack many currency glyphs). */
function money(amount: number, currency: string, customSymbol: string): string {
  const n = formatNumber(isFinite(amount) ? amount : 0, 2);
  if (currency === "CUSTOM") {
    const sym = customSymbol.trim();
    return sym ? `${sym} ${n}` : n;
  }
  return `${currency} ${n}`;
}

function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "tile-estimate"
  );
}

export async function generateEstimatePdf(input: ReportInput): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const { projectName, mode, rooms, walls, tile, wallTile, result, currency, customSymbol } = input;
  const m = (n: number) => money(n, currency, customSymbol);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const left = 48;
  const right = pageW - 48;
  let y = 56;

  const ensure = (needed = 18) => {
    if (y + needed > pageH - 56) {
      doc.addPage();
      y = 56;
    }
  };

  const heading = (text: string) => {
    ensure(34);
    y += 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(20, 20, 20);
    doc.text(text.toUpperCase(), left, y);
    y += 6;
    doc.setDrawColor(200);
    doc.line(left, y, right, y);
    y += 12;
  };

  const row = (label: string, value: string, strong = false) => {
    ensure(16);
    doc.setFontSize(10);
    doc.setTextColor(strong ? 20 : 90);
    doc.setFont("helvetica", "normal");
    doc.text(label, left, y);
    doc.setFont("helvetica", strong ? "bold" : "normal");
    doc.setTextColor(20);
    doc.text(value, right, y, { align: "right" });
    y += 15;
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(20);
  doc.text("Floor Tile Calculator — Estimate", left, y);
  y += 22;
  doc.setFontSize(13);
  doc.text(projectName || "Untitled project", left, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120);
  const modeLabel = mode === "floor" ? "Floor" : mode === "wall" ? "Wall" : "Floor + Wall";
  doc.text(
    `${modeLabel} project · Generated ${new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })}`,
    left,
    y,
  );
  y += 6;

  // Summary
  heading("Summary");
  row("Total area", `${formatNumber(result.totalArea)} m² (${formatNumber(result.totalArea / 0.092903)} ft²)`);
  row("Tiles to buy", String(result.tilesToBuy), true);
  row("Boxes required", String(result.boxesRequired), true);
  row("Adhesive", `${result.adhesive.bags} bags (${formatNumber(result.adhesive.totalWeight, 0)} kg)`);
  row("Grout", `${formatNumber(result.grout.totalKg)} kg / ${result.grout.bags} bags`);
  if (result.totalCost > 0) row("Estimated total cost", m(result.totalCost), true);

  // Rooms
  const activeRooms = rooms.filter((r) => r.enabled);
  if ((mode === "floor" || mode === "both") && activeRooms.length) {
    heading("Room details");
    activeRooms.forEach((r) => {
      const dims =
        r.shape === "custom"
          ? `${formatNumber(roomArea(r))} m² (entered)`
          : r.shape === "square"
            ? `${r.length} × ${r.length} ${r.unit}`
            : r.shape === "l-shaped"
              ? `${r.length} × ${r.width} + ${r.length2} × ${r.width2} ${r.unit}`
              : `${r.length} × ${r.width} ${r.unit}`;
      row(`${r.name} (${r.shape})`, `${dims} · ${formatNumber(roomArea(r))} m²`);
    });
    row("Floor area", `${formatNumber(result.floorArea)} m²`, true);
  }

  const activeWalls = walls.filter((w) => w.enabled);
  if ((mode === "wall" || mode === "both") && activeWalls.length) {
    heading("Wall details");
    activeWalls.forEach((w) => {
      row(
        `${w.name} (×${Math.max(1, Math.round(w.count || 1))})`,
        `${w.height} × ${w.width} ${w.unit} · ${formatNumber(wallArea(w))} m²`,
      );
    });
    row("Wall area", `${formatNumber(result.wallArea)} m²`, true);
  }

  // Tiles
  heading("Tiles");
  if (result.floor) {
    row("Floor tile size", `${tile.length} × ${tile.width} ${tile.unit} · ${tile.thickness} mm`);
    row("Floor tiles (no waste)", formatNumber(result.floor.tilesBeforeWaste, 1));
    row(`Floor tiles + ${result.floor.wastePercent}% waste`, String(result.floor.tilesToBuy), true);
    row("Floor boxes", String(result.floor.boxesRequired));
  }
  if (result.wall) {
    row("Wall tile size", `${wallTile.length} × ${wallTile.width} ${wallTile.unit} · ${wallTile.thickness} mm`);
    row(`Wall tiles + ${result.wall.wastePercent}% waste`, String(result.wall.tilesToBuy), true);
    row("Wall boxes", String(result.wall.boxesRequired));
  }
  row("Coverage bought", `${formatNumber(result.totalCoverage)} m²`);
  row("Spare coverage", `${formatNumber(result.extraCoverage)} m²`);

  // Materials
  heading("Adhesive & grout");
  row("Adhesive bags", String(result.adhesive.bags), true);
  row("Adhesive weight", `${formatNumber(result.adhesive.totalWeight, 0)} kg`);
  row("Grout needed", `${formatNumber(result.grout.totalKg)} kg`, true);
  row("Grout bags", String(result.grout.bags));
  row("Grout per m²", `${formatNumber(result.grout.kgPerSqm)} kg`);

  // Cost
  heading("Cost estimate");
  row("Tiles", m(result.tileCost));
  row("Adhesive", m(result.adhesiveCost));
  row("Grout", m(result.groutCost));
  row("Installation", m(result.installCost));
  row("Other", m(result.otherCost));
  row("Total", m(result.totalCost), true);

  // Disclaimer
  ensure(60);
  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(130);
  const note = doc.splitTextToSize(
    "Results are estimates. Actual quantities vary with cuts, room geometry, layout pattern, tile batch sizes and manufacturer packaging. Always confirm with your installer before ordering.",
    right - left,
  );
  doc.text(note, left, y);

  const blob = doc.output("blob") as Blob;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(projectName)}-tile-estimate.pdf`;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
