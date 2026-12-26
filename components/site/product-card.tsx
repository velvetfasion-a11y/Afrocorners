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
      <div className="relative overflow-hidden rounded-[22px] border border-[#EAE4DC] bg-white shadow-[0_8px_24px_rgba(24,18,14,0.04)] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_30px_rgba(24,18,14,0.08)]">
        <Link href={`/produkt/${product.slug}`} className="block">
          <img src={product.images[0]} alt={product.name} className="shop-card-img aspect-square w-full object-contain p-3 sm:p-5" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {badge && (
            <span className="rounded-full bg-[#C44927] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">{badge}</span>
          )}
          {sizes > 0 && (
            <span className="rounded-full bg-[#E5A93B] px-2.5 py-1 text-[11px] font-semibold text-[#18120E] shadow-sm">Flera storlekar</span>
          )}
        </div>
        <button
          type="button"
          aria-label={loved ? `Ta bort ${product.name} från favoriter` : `Spara ${product.name} som favorit`}
          aria-pressed={loved}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white text-[#C44927] shadow-sm"
          onClick={() => toggleFavorite(product.id)}
        >
          <Heart className={`h-4 w-4 ${loved ? "fill-[#C44927]" : ""}`} />
        </button>
      </div>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-[#18120E]">
        <Link href={`/produkt/${product.slug}`}>{product.name}</Link>
      </h3>
      {sizes > 0 && <p className="mt-1 text-xs text-[#6A5648]">{sizes} storlekar</p>}
      <div className="mt-auto flex flex-col items-start gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          {!sized && product.salePrice != null && product.salePrice < product.price && (
            <span className="mr-1 text-[#6A5648] line-through">{sek(product.price)}</span>
          )}
          <span className="font-semibold text-[#0E3B2C]">{span.from ? `Från ${sek(price)}` : sek(price)}</span>
        </p>
        {sized ? (
          <Link href={`/produkt/${product.slug}`} className="shop-btn grid h-10 w-10 place-items-center" aria-label={`Välj storlek för ${product.name}`}>
            <Plus className="h-4 w-4" />
          </Link>
        ) : qty > 0 ? (
          <div className="flex items-center rounded-full bg-[#F7F1E6]">
            <button type="button" className="grid h-9 w-9 place-items-center sm:h-10 sm:w-10" aria-label={`Minska ${product.name}`} onClick={() => setQty(product.id, qty - 1)}>
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-5 text-center text-sm font-medium">{qty}</span>
            <button type="button" className="grid h-9 w-9 place-items-center sm:h-10 sm:w-10" aria-label={`Öka ${product.name}`} onClick={() => add(product.id, 1)}>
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
    return <p className="rounded-[22px] border border-[#EAE4DC] bg-white px-5 py-12 text-center text-[#6A5648]">Inga varor här just nu.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
