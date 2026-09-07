import { createFileRoute, Link } from "@tanstack/react-router";
import { TileCalculator } from "@/components/calc/TileCalculator";
import { ProductCarousel } from "@/components/ProductCarousel";
import tilesDark from "@/assets/tiles-dark.jpg";

const TITLE = "Floor Tile Calculator — Tiles, Boxes, Adhesive & Grout";
const DESCRIPTION =
  "Free floor tile calculator: work out how many tiles and boxes you need, plus adhesive, grout and material costs. Metric or imperial, no sign-up.";

const FAQS = [
  {
    q: "How many tiles do I need for a room?",
    a: "Divide the room area by the area of one tile, then add a waste allowance for cuts. For a 4.2 × 3.6 m room (15.12 m²) with 60 × 60 cm tiles (0.36 m²) that is 42 tiles, or 47 tiles with a 10% waste allowance.",
  },
  {
    q: "How much waste should I add for tiles?",
    a: "Add 10% for a straight or brick-bond layout, 15% for diagonal, and 20% for herringbone or rooms with many alcoves and angles. Keeping spare tiles from the same batch also protects you against future repairs.",
  },
  {
    q: "How much tile adhesive do I need per square metre?",
    a: "Most cement-based adhesives cover about 4 m² per 20 kg bag at a 6 mm notched-trowel bed. Large-format tiles or uneven floors need a thicker bed, so coverage can drop to 2.5–3 m² per bag.",
  },
  {
    q: "How is grout quantity calculated?",
    a: "Grout in kg per m² = ((tile length + tile width) ÷ (tile length × tile width)) × joint width × tile thickness × 1.8, with all tile dimensions in millimetres. Wider joints and thicker tiles both increase grout use.",
  },
  {
    q: "How many tiles come in a box?",
    a: "It depends on tile size: 60 × 60 cm tiles usually come 4 per box (1.44 m²), 30 × 60 cm tiles 6–8 per box, and small 20 × 20 cm tiles up to 25 per box. Check the label and enter it in the box section for an exact box count.",
  },
  {
    q: "Does the calculator work for wall tiles too?",
    a: "Yes. Switch the mode to Wall or Floor + Wall, enter wall height and width, and subtract door and window openings so you only pay for the area you actually tile.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { project?: string } =>
    typeof search['project'] === "string" ? { project: search['project'] as string } : {},
  component: Index,
});

function AdSlot({ label }: { label: string }) {
  return (
    <div
      data-ad-slot={label}
      className="grid min-h-[90px] place-items-center rounded-[10px] border border-dashed border-line bg-panel/60 font-mono text-[10px] tracking-[0.2em] text-muted-foreground/70 uppercase print:hidden"
    >
      {label}
    </div>
  );
}

function SectionTitle({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-baseline gap-3 font-display text-[26px] font-700 tracking-tight text-foreground sm:text-[32px]">
      <span className="font-mono text-[11px] text-primary">{index}</span>
      {children}
    </h2>
  );
}

function Index() {
  const { project } = Route.useSearch();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Floor Tile Calculator",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        description: DESCRIPTION,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <a href="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-[6px] bg-primary font-mono text-[11px] font-700 text-primary-foreground">
              ▦
            </span>
            <span className="font-display text-[15px] font-700 tracking-tight text-foreground">
              TileCalc
            </span>
          </a>
          <nav className="flex items-center gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <a href="#how-it-works" className="hover:text-foreground">
              How it works
            </a>
            <a href="#guide" className="hidden hover:text-foreground sm:inline">
              Guide
            </a>
            <a href="#faq" className="hover:text-foreground">
              FAQ
            </a>
            <Link to="/recommended-products" className="hover:text-foreground">
              Recommended
            </Link>
            <Link to="/saved-projects" className="hover:text-foreground">
              Saved
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative border-b border-line">
          <img
            src={tilesDark}
            alt="Dark slate porcelain floor tiles laid in a grid"
            width={1920}
            height={1088}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
          <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <div className="mb-8 max-w-2xl">
              <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-primary uppercase">
                Free · no sign-up · instant
              </p>
              <h1 className="font-display text-[34px] leading-[1.05] font-700 tracking-tight text-foreground sm:text-[52px]">
                Floor Tile Calculator
              </h1>
              <p className="mt-4 max-w-xl font-mono text-[13px] leading-relaxed text-muted-foreground">
                Enter your room and tile sizes to get the exact number of tiles and boxes to buy,
                plus adhesive bags, grout weight and a full material cost estimate — in metres,
                feet, centimetres or millimetres.
              </p>
            </div>

            <TileCalculator {...(project ? { loadProjectId: project } : {})} />
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 py-6">
          <AdSlot label="Ad space — leaderboard" />
        </div>

        <ProductCarousel />

        <section id="how-it-works" className="border-y border-line bg-panel/40">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <SectionTitle index="01">How the calculator works</SectionTitle>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  t: "Measure the area",
                  d: "Length × width for each room, or add an L-shaped second leg. Wall mode subtracts doors and windows.",
                },
                {
                  t: "Divide by tile size",
                  d: "Room area ÷ one tile's area gives the raw tile count before any cuts are considered.",
                },
                {
                  t: "Add waste for cuts",
                  d: "10% for straight and brick bond, 15% diagonal, 20% herringbone. Override it any time.",
                },
                {
                  t: "Round up to boxes",
                  d: "Tiles are sold by the box, so the count rounds up and shows the spare coverage you'll have left.",
                },
              ].map((s, i) => (
                <li key={s.t} className="rounded-[10px] bg-card p-4 ring-1 ring-line">
                  <span className="font-mono text-[10px] text-primary">STEP {i + 1}</span>
                  <h3 className="mt-1 font-display text-[16px] font-700 tracking-tight text-foreground">
                    {s.t}
                  </h3>
                  <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                    {s.d}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="guide" className="mx-auto max-w-6xl px-4 py-12">
          <SectionTitle index="02">Tile buying guide</SectionTitle>
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="rounded-[10px] bg-card p-5 ring-1 ring-line">
              <h3 className="font-display text-[18px] font-700 tracking-tight text-foreground">
                Choosing a tile size
              </h3>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Large 60 × 60 cm and 60 × 120 cm tiles make small rooms look bigger and mean fewer
                grout lines to clean, but they need a flatter substrate. Small formats and mosaics
                follow uneven floors better and are safer underfoot in wet areas.
              </p>
            </article>
            <article className="rounded-[10px] bg-card p-5 ring-1 ring-line">
              <h3 className="font-display text-[18px] font-700 tracking-tight text-foreground">
                Layout patterns and waste
              </h3>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Every angled cut creates offcuts you can't reuse. Straight and brick-bond layouts
                waste the least material; diagonal adds roughly 15% and herringbone up to 20%.
                Long, narrow rooms and lots of doorways push waste higher still.
              </p>
            </article>
            <article className="rounded-[10px] bg-card p-5 ring-1 ring-line">
              <h3 className="font-display text-[18px] font-700 tracking-tight text-foreground">
                Adhesive, grout and joints
              </h3>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Use 2–3 mm joints for rectified porcelain and 3–5 mm for handmade or outdoor tiles.
                Thicker tiles and wider joints both increase grout use, and large-format tiles need
                a deeper adhesive bed, so buy one spare bag of each.
              </p>
            </article>
          </div>

          <div className="mt-8 overflow-x-auto rounded-[10px] ring-1 ring-line">
            <table className="w-full border-collapse bg-card text-left">
              <caption className="sr-only">Common tile sizes and tiles needed per square metre</caption>
              <thead>
                <tr className="border-b border-line">
                  {["Tile size", "Area per tile", "Tiles per m²", "Typical box"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-[12px] tabular-nums text-foreground/80">
                {[
                  ["30 × 30 cm", "0.09 m²", "11.1", "11 tiles / 1.00 m²"],
                  ["40 × 40 cm", "0.16 m²", "6.3", "6 tiles / 0.96 m²"],
                  ["30 × 60 cm", "0.18 m²", "5.6", "8 tiles / 1.44 m²"],
                  ["60 × 60 cm", "0.36 m²", "2.8", "4 tiles / 1.44 m²"],
                  ["60 × 120 cm", "0.72 m²", "1.4", "2 tiles / 1.44 m²"],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-line/60 last:border-0">
                    {row.map((c) => (
                      <td key={c} className="px-4 py-2.5">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border-y border-line bg-panel/40">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <SectionTitle index="03">What you'll need on site</SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { t: "Tile adhesive", d: "Flexible C2 cement adhesive for porcelain and large formats." },
                { t: "Grout & spacers", d: "Matching grout plus 2–3 mm spacers or a levelling system." },
                { t: "Cutting tools", d: "Manual tile cutter for straights, wet saw or grinder for notches." },
                { t: "Finishing trims", d: "Edge trims, silicone for corners, and a sealer for natural stone." },
              ].map((p) => (
                <div key={p.t} className="rounded-[10px] bg-card p-4 ring-1 ring-line">
                  <h3 className="font-display text-[15px] font-700 tracking-tight text-foreground">
                    {p.t}
                  </h3>
                  <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                    {p.d}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <AdSlot label="Ad space — in-content" />
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-6xl px-4 py-12">
          <SectionTitle index="04">Frequently asked questions</SectionTitle>
          <div className="divide-y divide-line rounded-[10px] bg-card ring-1 ring-line">
            {FAQS.map((f) => (
              <details key={f.q} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-[15px] font-700 tracking-tight text-foreground">
                  {f.q}
                  <span className="font-mono text-[12px] text-muted-foreground transition-transform group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="pb-4 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-panel/40 print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-[14px] font-700 tracking-tight text-foreground">
              TileCalc — Floor Tile Calculator
            </p>
            <nav className="flex flex-wrap gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              <a href="#how-it-works" className="hover:text-foreground">
                How it works
              </a>
              <a href="#guide" className="hover:text-foreground">
                Guide
              </a>
              <a href="#faq" className="hover:text-foreground">
                FAQ
              </a>
              <Link to="/recommended-products" className="hover:text-foreground">
                Recommended
              </Link>
              <Link to="/privacy-policy" className="hover:text-foreground">
                Privacy
              </Link>
            </nav>
          </div>
          <p className="mt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
            All results are estimates for planning purposes only. Actual tile, adhesive and grout
            quantities vary with cuts, room geometry, installation pattern, tile batch sizes and
            manufacturer packaging. Confirm quantities with your supplier or installer before
            ordering.
          </p>
        </div>
      </footer>
    </div>
  );
}
