"use client";

import { Heart, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { badgeFor, sek, unitPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { hasVariants, priceSpan } from "@/lib/variants";
import { useShop } from "./shell";

export function ProductCard({ product }: { product: Product }) {
  const { cart, add, setQty, favorites, toggleFavorite } = useShop();
  const sized = hasVariants(product);
  const qty = cart[product.id] ?? 0;
  const span = priceSpan(product);
  const price = sized ? span.amount : unitPrice(product);
  const badge = badgeFor(product);
  const loved = favorites.includes(product.id);
  const sizes = product.variants?.length ?? 0;
  return (
    <article className="group flex h-full flex-col">
      <div className="relative overflow-hidden rounded-[22px] bg-[#f5f5f7]">
        <Link href={`/produkt/${product.slug}`} className="block">
          <img src={product.images[0]} alt={product.name} className="shop-card-img aspect-square w-full object-contain p-3 sm:p-5" />
        </Link>
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#1d1d1f] shadow-sm">{badge}</span>
        )}
        <button
          type="button"
          aria-label={loved ? `Ta bort ${product.name} från favoriter` : `Spara ${product.name} som favorit`}
          aria-pressed={loved}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#1d1d1f] shadow-sm backdrop-blur"
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart className={`h-4 w-4 ${loved ? "fill-[#1d1d1f]" : ""}`} />
        </button>
      </div>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-[#1d1d1f]">
        <Link href={`/produkt/${product.slug}`}>{product.name}</Link>
      </h3>
      {sizes > 0 && <p className="mt-1 text-xs text-[#6e6e73]">{sizes} storlekar</p>}
      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
        <p className="text-sm">
          {!sized && product.salePrice != null && product.salePrice < product.price && (
            <span className="mr-1 text-[#6e6e73] line-through">{sek(product.price)}</span>
          )}
          <span className="font-semibold">{span.from ? `Från ${sek(price)}` : sek(price)}</span>
        </p>
        {sized ? (
          <Link href={`/produkt/${product.slug}`} className="shop-btn grid h-10 w-10 place-items-center" aria-label={`Välj storlek för ${product.name}`}>
            <Plus className="h-4 w-4" />
          </Link>
        ) : qty > 0 ? (
          <div className="flex items-center rounded-full bg-[#f5f5f7]">
            <button type="button" className="grid h-10 w-10 place-items-center" aria-label={`Minska ${product.name}`} onClick={() => setQty(product.id, qty - 1)}>
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-5 text-center text-sm font-medium">{qty}</span>
            <button type="button" className="grid h-10 w-10 place-items-center" aria-label={`Öka ${product.name}`} onClick={() => add(product.id, 1)}>
              <Plus className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button type="button" className="shop-btn grid h-10 w-10 place-items-center" aria-label={`Lägg ${product.name} i beställningen`} onClick={() => add(product.id, 1)}>
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="rounded-[22px] bg-[#f5f5f7] px-5 py-12 text-center text-[#6e6e73]">Inga varor här just nu.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
