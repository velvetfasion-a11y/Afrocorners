"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { homepageTiles } from "@/lib/types";
import { priceSpan } from "@/lib/variants";
import { ProductGrid } from "./product-card";
import { useShop } from "./shell";
import { StoreCard, useNow } from "./store-bits";
import { storeStatus } from "@/lib/hours";

type Sort = "ordning" | "pris-lag" | "pris-hog" | "namn";

export function HomePage() {
  const { content, products } = useShop();
  const now = useNow();
  const tiles = homepageTiles(content.categories);
  const [filter, setFilter] = useState<"alla" | "harvard" | "mat" | "nyheter">("alla");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("ordning");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (filter === "harvard" && product.category !== "harvard") return false;
      if (filter === "mat" && product.category !== "mat") return false;
      if (filter === "nyheter" && !product.news) return false;
      if (needle && !`${product.name} ${product.description}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sort === "pris-lag") return priceSpan(a).amount - priceSpan(b).amount;
      if (sort === "pris-hog") return priceSpan(b).amount - priceSpan(a).amount;
      if (sort === "namn") return a.name.localeCompare(b.name, "sv");
      return a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "sv");
    });
  }, [products, filter, query, sort]);

  const spotlight = products.find((product) => product.news) ?? products[0];

  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.1fr_0.9fr] md:px-6 md:py-20">
          <div>
            <p className="text-sm font-medium text-[#6e6e73]">Fittja & Märsta</p>
            <h1 className="shop-display mt-3 max-w-xl text-[2.6rem] leading-[0.95] text-[#1d1d1f] md:text-6xl">
              Afrikanska och karibiska matvaror och hårvård.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-7 text-[#6e6e73]">
              Handla i butik eller beställ via WhatsApp och SMS. Betalningen sker med en länk från butiken.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {content.stores.map((store) => {
                const status = storeStatus(store, now);
                const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
                return (
                  <p key={store.id} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium">{store.name.replace("AfroCorner ", "")}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.open ? "bg-[#e8f6ee] text-[#1d7a46]" : "bg-[#f5f5f7] text-[#6e6e73]"}`}>
                      {status.open ? "Öppen nu" : "Stängt"}
                    </span>
                    <span className="text-[#1d1d1f]">Idag {today}</span>
                  </p>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#sortiment" className="shop-btn inline-flex h-12 items-center px-6 text-sm font-medium">Handla</a>
              <Link href="/hitta-oss" className="inline-flex h-12 items-center rounded-full bg-[#f5f5f7] px-6 text-sm font-medium">Hitta oss</Link>
            </div>
          </div>
          {spotlight && (
            <Link href={`/produkt/${spotlight.slug}`} className="block overflow-hidden rounded-[28px] bg-[#f5f5f7] p-6 md:p-10">
              <p className="text-sm text-[#6e6e73]">Utvalt</p>
              <img src={spotlight.images[0]} alt={spotlight.name} className="mx-auto mt-4 aspect-square w-full max-w-sm object-contain" />
              <p className="shop-display mt-4 text-2xl">{spotlight.name}</p>
            </Link>
          )}
        </div>
      </section>

      <section id="sortiment" className="scroll-mt-20 bg-[#fbfbfd] py-8 md:py-12">
        <div className="sticky top-[var(--header-h)] z-30 border-y border-[rgba(0,0,0,0.06)] bg-white/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:px-6">
            <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Kategorier">
              {([["alla", "Alla"], ["harvard", "Hårvård"], ["mat", "Mat & Specerier"], ["nyheter", "Nyheter"]] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`shop-pill h-11 shrink-0 px-4 text-sm font-medium ${filter === id ? "bg-[#1d1d1f] text-white" : "bg-[#f5f5f7] text-[#1d1d1f]"}`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <input className="shop-field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Sök i sortimentet" aria-label="Sök i sortimentet" />
              <select className="shop-field sm:w-48" value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label="Sortera">
                <option value="ordning">Rekommenderat</option>
                <option value="pris-lag">Lägst pris</option>
                <option value="pris-hog">Högst pris</option>
                <option value="namn">Namn</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
          <div className="mb-6 flex items-end justify-between gap-3">
            <h2 className="shop-display text-3xl md:text-4xl">Sortiment</h2>
            <p className="text-sm text-[#6e6e73]">{visible.length} varor</p>
          </div>
          <div className="mb-8 grid grid-cols-3 gap-2 md:gap-4">
            {tiles.map((tile) => (
              <button key={tile.id} type="button" onClick={() => setFilter(tile.id === "nyheter" ? "nyheter" : tile.id === "harvard" ? "harvard" : "mat")} className="group text-left">
                <span className="block overflow-hidden rounded-[18px] bg-white">
                  <img src={tile.image} alt="" className="shop-card-img aspect-[4/3] w-full object-cover" />
                </span>
                <span className="mt-2 block text-xs font-medium md:text-sm">{tile.name}</span>
              </button>
            ))}
          </div>
          <ProductGrid products={visible} />
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="shop-display text-3xl md:text-4xl">Butikerna</h2>
          <p className="mt-2 text-[#6e6e73]">Öppettider, adress och vägbeskrivning.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {content.stores.map((store) => (
              <StoreCard key={store.id} store={store} now={now} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
