import { createFileRoute, Link } from "@tanstack/react-router";
import { PRODUCT_CATEGORIES } from "@/data/products";

const TITLE = "Recommended Tile Tools & Materials — TileCalc";
const DESCRIPTION =
  "Curated tile cutters, levelling systems, adhesives, grouts and safety gear for homeowners, contractors and tile installers. Hand-picked picks with affiliate transparency.";

const CATEGORIES = PRODUCT_CATEGORIES;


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

        <nav className="mx-auto max-w-6xl px-4 pb-2">
          <ul className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <a
                  href={`#${cat.id}`}
                  className="inline-block rounded-full bg-panel px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase ring-1 ring-line hover:text-foreground hover:ring-primary/50"
                >
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {CATEGORIES.map((cat) => (
          <section key={cat.id} id={cat.id} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
            <h2 className="font-display text-[24px] font-700 tracking-tight text-foreground">
              {cat.name}
            </h2>
            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
              {cat.summary} · {cat.items.length} picks
            </p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cat.items.map((item) => (
                <li key={item.asin}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="group flex h-full flex-col rounded-[10px] bg-card p-3 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-primary/50"
                  >
                    <div className="grid h-[150px] place-items-center overflow-hidden rounded-[8px] bg-panel">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        width={250}
                        height={250}
                        className="max-h-[140px] w-auto object-contain mix-blend-normal transition-transform group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-[13px] leading-snug font-600 tracking-tight text-foreground">
                      {item.name}
                    </h3>
                    <span className="mt-auto pt-3 font-mono text-[10px] tracking-[0.14em] text-primary uppercase">
                      View on Amazon →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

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
