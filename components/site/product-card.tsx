"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { badgeFor, sek, unitPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { hasVariants, priceSpan } from "@/lib/variants";
import { useShop } from "./shell";

export function ProductCard({ product }: { product: Product }) {
  const { add, favorites, toggleFavorite, openBag } = useShop();
  const sized = hasVariants(product);
  const span = priceSpan(product);
  const price = sized ? span.amount : unitPrice(product);
  const badge = badgeFor(product);
  const loved = favorites.includes(product.id);
  const sizes = product.variants?.map((variant) => variant.label).filter(Boolean) ?? [];

  function addOrChoose() {
    if (sized) return;
    add(product.id, 1);
    openBag();
  }

  return (
    <article className="group flex h-full flex-col">
      <div className="relative overflow-hidden bg-[#F7F7F7]">
        <Link href={`/produkt/${product.slug}`} className="block">
          <img src={product.images[0]} alt={product.name} className="shop-card-img aspect-square w-full object-contain p-2 md:aspect-[4/5] md:p-4" />
        </Link>
        {badge && (
          <span className="absolute left-3 top-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#111111]">{badge}</span>
        )}
        <button
          type="button"
          aria-label={loved ? `Ta bort ${product.name} från favoriter` : `Spara ${product.name} som favorit`}
          aria-pressed={loved}
          className="absolute right-2 top-2 grid h-10 w-10 place-items-center text-[#111111]"
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart className={`h-4 w-4 ${loved ? "fill-[#111111]" : ""}`} strokeWidth={1.25} />
        </button>
        <div className="absolute inset-x-0 bottom-0 hidden translate-y-full transition duration-300 group-hover:translate-y-0 md:block">
          {sized ? (
            <Link href={`/produkt/${product.slug}`} className="flex h-11 items-center justify-center bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white">
              Välj storlek
            </Link>
          ) : (
            <button type="button" className="flex h-11 w-full items-center justify-center bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white" onClick={addOrChoose}>
              Lägg i varukorg
            </button>
          )}
        </div>
      </div>
      <h3 className="mt-2 text-[12px] font-normal leading-snug text-[#111111] md:mt-3 md:text-[13px]">
        <Link href={`/produkt/${product.slug}`}>{product.name}</Link>
      </h3>
      <p className="mt-1 text-[12px] font-medium text-[#111111] md:text-[13px]">
        {!sized && product.salePrice != null && product.salePrice < product.price && (
          <span className="mr-2 font-normal text-[#666666] line-through">{sek(product.price)}</span>
        )}
        {span.from ? `Från ${sek(price)}` : sek(price)}
      </p>
      {sizes.length > 0 && <p className="mt-1 text-[12px] text-[#666666]">{sizes.join(" · ")}</p>}
      <div className="mt-2 md:hidden">
        {sized ? (
          <Link href={`/produkt/${product.slug}`} className="inline-flex min-h-[36px] items-center text-[11px] uppercase tracking-[0.12em] text-[#111111]">+ Välj storlek</Link>
        ) : (
          <button type="button" className="inline-flex min-h-[36px] items-center text-[11px] uppercase tracking-[0.12em] text-[#111111]" onClick={addOrChoose}>+ Lägg till</button>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="border border-[#E5E5E5] px-5 py-12 text-center text-[13px] text-[#666666]">Inga varor här just nu.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-4 md:gap-x-4 md:gap-y-10">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
