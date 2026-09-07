import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { PRODUCT_CATEGORIES, type Product } from "@/data/products";

function shuffle<T>(array: T[]): T[] {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i] as T;
    arr[i] = arr[j] as T;
    arr[j] = tmp;
  }
  return arr;
}

function pickFeatured(): { product: Product; category: string }[] {
  const all = PRODUCT_CATEGORIES.flatMap((cat) =>
    cat.items.map((product) => ({ product, category: cat.name }))
  );
  return shuffle(all).slice(0, 12);
}

export function ProductCarousel() {
  const featured = useMemo(() => pickFeatured(), []);

  const productCards = (duplicate = false) =>
    featured.map(({ product, category }) => (
      <a
        key={`${duplicate ? "duplicate-" : ""}${product.asin}`}
        href={product.url}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        tabIndex={duplicate ? -1 : undefined}
        aria-hidden={duplicate || undefined}
        className="group flex w-[170px] shrink-0 flex-col rounded-[10px] bg-card p-3 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-primary/50 sm:w-[200px]"
      >
        <div className="grid h-[130px] place-items-center overflow-hidden rounded-[8px] bg-panel">
          <img
            src={product.image}
            alt={duplicate ? "" : product.name}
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
    ));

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

        <div className="product-marquee -mx-4 overflow-hidden px-4 pb-2">
          <div className="product-marquee-track flex w-max" data-product-carousel>
            <div className="flex gap-4 pr-4">{productCards()}</div>
            <div className="flex gap-4 pr-4" aria-hidden="true">
              {productCards(true)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
