import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Recommended Tile Tools & Materials — TileCalc";
const DESCRIPTION =
  "Curated tools, adhesives, grouts and tiling accessories for homeowners, contractors and tile installers. Hand-picked recommendations with affiliate transparency.";

const CATEGORIES = [
  {
    id: "cutting",
    name: "Cutting & Shaping",
    summary: "Clean, accurate cuts save waste and speed up installation.",
    items: [
      {
        name: "Manual Tile Cutter (600 mm)",
        why: "Best for straight cuts on ceramic and porcelain up to 60 cm.",
        lookFor: "Tungsten carbide scoring wheel, adjustable guide, ball-bearing slides.",
      },
      {
        name: "Wet Tile Saw",
        why: "Essential for large-format tiles, mitres and natural stone.",
        lookFor: "Diamond blade, water cooling tray, 45° mitre fence.",
      },
      {
        name: "Tile Nippers & Files",
        why: "Small notches, curves and edge smoothing after cutting.",
        lookFor: "Tungsten-carbide jaws and flat diamond file.",
      },
    ],
  },
  {
    id: "setting",
    name: "Setting & Alignment",
    summary: "The right spacers and levelling system keep grout lines consistent and lippage low.",
    items: [
      {
        name: "Tile Spacer Combo Pack",
        why: "2 mm, 3 mm and 5 mm widths cover most porcelain and natural-stone joints.",
        lookFor: "Reusable cross spacers and horseshoe shims.",
      },
      {
        name: "Tile Levelling System",
        why: "Prevents lippage on large-format and rectified tiles.",
        lookFor: "Clips + wedges, 100-piece starter kit, break-off tabs.",
      },
      {
        name: "Laser Level",
        why: "Projects straight reference lines across floors and walls.",
        lookFor: "Self-levelling, cross-line mode, wall mount included.",
      },
    ],
  },
  {
    id: "adhesives",
    name: "Adhesives & Primers",
    summary: "Match the adhesive to the substrate, tile size and location.",
    items: [
      {
        name: "Flexible Cement-Based Adhesive (20 kg)",
        why: "Good for concrete, screed and timber floors with some movement.",
        lookFor: "C2 classification, polymer modified, 4 m² coverage per bag.",
      },
      {
        name: "Large-Format Tile Adhesive",
        why: "Thicker bed, better hold for 60 × 120 cm and bigger tiles.",
        lookFor: "C2TE or S1 classification, extended open time.",
      },
      {
        name: "Tiling Primer",
        why: "Seals dusty or porous substrates so adhesive bonds properly.",
        lookFor: "Dilutable, rapid-drying, suitable for floors and walls.",
      },
    ],
  },
  {
    id: "grout",
    name: "Grout & Sealants",
    summary: "Choose grout colour and type for the joint width and wet-area exposure.",
    items: [
      {
        name: "Flexible Wall & Floor Grout (5 kg)",
        why: "Standard cement grout for 2–6 mm joints in dry and wet areas.",
        lookFor: "Anti-mould additive, colour-matched to tile.",
      },
      {
        name: "Epoxy Grout",
        why: "Stain-proof and ideal for kitchens, bathrooms and high-traffic floors.",
        lookFor: "Two-part kit, long working time, matching silicone.",
      },
      {
        name: "Tile Silicone Sealant",
        why: "Flexible seal for perimeters, movement joints and wet rooms.",
        lookFor: "Mould-resistant, colour-matched, floor/wall grade.",
      },
    ],
  },
  {
    id: "tools",
    name: "Hand Tools & Safety",
    summary: "Comfort and safety gear make a long tiling day far easier.",
    items: [
      {
        name: "Notched Trowel Set",
        why: "Different notch sizes control adhesive bed thickness.",
        lookFor: "6 mm, 8 mm and 12 mm square-notched trowels.",
      },
      {
        name: "Rubber Grout Float",
        why: "Presses grout fully into joints without scratching tile faces.",
        lookFor: "Dense rubber base, comfortable grip.",
      },
      {
        name: "Knee Pads & Dust Mask",
        why: "Flooring work is hard on knees and lungs; protect both.",
        lookFor: "Gel-cushioned knee pads and FFP2-rated masks.",
      },
    ],
  },
  {
    id: "prep",
    name: "Surface Prep",
    summary: "A flat, clean substrate is half the battle for a lasting tile floor.",
    items: [
      {
        name: "Self-Levelling Compound",
        why: "Corrects uneven floors before large-format tiling.",
        lookFor: "Fast-drying, 2–10 mm pour depth, compatible with primer.",
      },
      {
        name: "Tile Backer Board",
        why: "Stable, waterproof base for wet-area floors and walls.",
        lookFor: "6 mm or 12 mm thickness, cement-coated face.",
      },
      {
        name: "Dust-Free Vacuum",
        why: "Removes cutting slurry and keeps adhesive surfaces clean.",
        lookFor: "Wet/dry capability, HEPA filter, long hose.",
      },
    ],
  },
];

export const Route = createFileRoute("/recommended-products")({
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
  component: RecommendedProducts,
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

function RecommendedProducts() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-line print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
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
              Calculator
            </Link>
            <Link
              to="/recommended-products"
              activeProps={{ className: "text-foreground" }}
              className="text-foreground"
            >
              Recommended
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative border-b border-line">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/70 via-background/85 to-background" />
          <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
            <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-primary uppercase">
              Curated for tilers
            </p>
            <h1 className="font-display text-[32px] leading-[1.05] font-700 tracking-tight text-foreground sm:text-[48px]">
              Recommended Products
            </h1>
            <p className="mt-4 max-w-2xl font-mono text-[13px] leading-relaxed text-muted-foreground">
              Hand-picked tools, adhesives, grouts and accessories that pair well with the
              calculations from our floor tile calculator. Choose by job type, then confirm the
              exact specification with your supplier.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 py-6">
          <AdSlot label="Ad space — leaderboard" />
        </div>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <article
                key={cat.id}
                className="flex flex-col rounded-[10px] bg-card p-5 ring-1 ring-line"
              >
                <h2 className="font-display text-[20px] font-700 tracking-tight text-foreground">
                  {cat.name}
                </h2>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {cat.summary}
                </p>
                <ul className="mt-4 flex flex-col gap-4">
                  {cat.items.map((item) => (
                    <li key={item.name} className="border-t border-line/60 pt-3 first:border-t-0 first:pt-0">
                      <h3 className="font-display text-[15px] font-600 tracking-tight text-foreground">
                        {item.name}
                      </h3>
                      <p className="mt-1 font-mono text-[11px] leading-relaxed text-muted-foreground">
                        {item.why}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-primary/90">
                        Look for: {item.lookFor}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          <div className="rounded-[10px] bg-panel/40 p-5 ring-1 ring-line">
            <h2 className="font-display text-[18px] font-700 tracking-tight text-foreground">
              How we choose recommendations
            </h2>
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
              Every product listed is selected for practical fit with common tiling jobs. Some links
              may be affiliate links, which means we may earn a small commission at no extra cost to
              you. We only recommend items we would use ourselves or suggest to a professional
              installer. Always check the latest manufacturer datasheet and confirm compatibility
              with your substrate, tile type and local building codes before buying.
            </p>
          </div>
          <div className="mt-6">
            <AdSlot label="Ad space — in-content" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-panel/40 print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-[14px] font-700 tracking-tight text-foreground">
              TileCalc — Floor Tile Calculator
            </p>
            <nav className="flex gap-4 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              <Link to="/" className="hover:text-foreground">
                Calculator
              </Link>
              <Link to="/recommended-products" className="hover:text-foreground">
                Recommended
              </Link>
              <Link to="/privacy-policy" className="hover:text-foreground">
                Privacy
              </Link>
            </nav>
          </div>
          <p className="mt-4 font-mono text-[10px] leading-relaxed text-muted-foreground">
            Product recommendations are suggestions only. Verify specifications, suitability and
            availability with the manufacturer or retailer before purchase.
          </p>
        </div>
      </footer>
    </div>
  );
}
