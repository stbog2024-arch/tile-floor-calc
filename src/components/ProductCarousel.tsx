import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PRODUCT_CATEGORIES, type Product } from "@/data/products";

function pickFeatured(): { product: Product; category: string }[] {
  const picks: { product: Product; category: string }[] = [];
  for (const cat of PRODUCT_CATEGORIES) {
    for (const product of cat.items.slice(0, 2)) {
      picks.push({ product, category: cat.name });
    }
  }
  return picks.slice(0, 12);
}

export function ProductCarousel() {
  const featured = pickFeatured();
  const trackRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || isHovered || prefersReducedMotion) return;

    let raf = 0;
    let last = performance.now();
    const speed = 48; // px per second

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      track.scrollLeft += speed * dt;

      const max = track.scrollWidth - track.clientWidth;
      if (max > 0 && track.scrollLeft >= max - 1) {
        track.scrollLeft = 0;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isHovered, prefersReducedMotion]);

  return (
    <section className="border-y border-line bg-panel/40">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="label-mono mb-1.5 text-primary">Curated picks</p>
            <h2 className="font-display text-[24px] font-700 tracking-tight text-foreground sm:text-[28px]">
              Recommended products
            </h2>
          </div>
          <Link
            to="/recommended-products"
            className="shrink-0 rounded-full bg-card px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase ring-1 ring-line transition hover:text-foreground hover:ring-primary/50"
          >
            View all →
          </Link>
        </div>

        <div className="relative">
          <div
            ref={trackRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 snap-x scroll-smooth"
          >
            {featured.map(({ product, category }) => (
              <a
                key={product.asin}
                href={product.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="group flex w-[170px] shrink-0 snap-start flex-col rounded-[10px] bg-card p-3 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-primary/50 sm:w-[200px]"
              >
                <div className="grid h-[130px] place-items-center overflow-hidden rounded-[8px] bg-panel">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    width={200}
                    height={200}
                    className="max-h-[120px] w-auto object-contain transition-transform group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2.5 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                  {category}
                </p>
                <h3 className="mt-1 line-clamp-2 font-display text-[12px] leading-snug font-600 tracking-tight text-foreground">
                  {product.name}
                </h3>
                <span className="mt-auto pt-3 font-mono text-[10px] tracking-[0.12em] text-primary uppercase">
                  View on Amazon →
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
