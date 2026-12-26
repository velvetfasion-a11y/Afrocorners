"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sek, toE164, unitPrice } from "@/lib/format";
import { storeStatus } from "@/lib/hours";
import { whatsappUrl } from "@/lib/orders";
import { homepageTiles } from "@/lib/types";
import { hasVariants, priceSpan } from "@/lib/variants";
import { CultureMarquee, MudclothPattern } from "./motifs";
import { ProductGrid } from "./product-card";
import { useShop } from "./shell";
import { StoreCard, useNow } from "./store-bits";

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
  const spotlightPrice = spotlight ? (hasVariants(spotlight) ? priceSpan(spotlight) : { amount: unitPrice(spotlight), from: false }) : null;
  const askUrl = whatsappUrl(toE164(content.ownerPhone), "Hej AfroCorner! Jag saknar en ingrediens från hemlandet. Kan ni hjälpa mig?");

  return (
    <div>
      <section className="relative overflow-hidden bg-[#0E3B2C] text-[#F7F1E6]">
        <MudclothPattern id="mudcloth-hero" opacity={0.08} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.1fr_0.9fr] md:px-6 md:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E5A93B]">Fittja & Märsta · Smaken av hemma</p>
            <h1 className="shop-display mt-4 max-w-xl text-[2.5rem] leading-[0.98] text-white md:text-6xl">
              Äkta smaker från Afrika & Karibien — mitt i Stockholm.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-7 text-[#F7F1E6]/80">
              Riktiga råvaror till hemmamat, gemenskap och hårvård. Handla i butik eller beställ via WhatsApp och SMS. Betalningen sker med en länk från butiken.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {content.stores.map((store) => {
                const status = storeStatus(store, now);
                const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
                return (
                  <p key={store.id} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-medium text-white">{store.name.replace("AfroCorner ", "")}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.open ? "bg-[#E5A93B] text-[#18120E]" : "bg-white/10 text-[#F7F1E6]"}`}>
                      {status.open ? "Öppen nu" : "Stängt"}
                    </span>
                    <span className="text-[#F2B84B]">Idag {today}</span>
                  </p>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#sortiment" className="inline-flex h-12 items-center rounded-full bg-[#E5A93B] px-6 text-sm font-semibold text-[#18120E]">Utforska butiken</a>
              <Link href="/hitta-oss" className="inline-flex h-12 items-center rounded-full border border-[#F2B84B]/50 px-6 text-sm font-medium text-white">Våra butiker</Link>
            </div>
          </div>
          {spotlight && spotlightPrice && (
            <Link href={`/produkt/${spotlight.slug}`} className="block overflow-hidden rounded-[28px] border border-[#E5A93B]/40 bg-white p-5 text-[#18120E] shadow-[0_20px_50px_rgba(0,0,0,0.25)] md:p-7">
              <p className="inline-flex rounded-full bg-[#C44927] px-3 py-1 text-xs font-semibold text-white">Utvalt från hyllan</p>
              <img src={spotlight.images[0]} alt={spotlight.name} className="mx-auto mt-4 aspect-square w-full max-w-sm object-contain" />
              <p className="shop-display mt-4 text-2xl text-[#0E3B2C]">{spotlight.name}</p>
              <p className="mt-1 text-sm font-semibold text-[#C44927]">{spotlightPrice.from ? `Från ${sek(spotlightPrice.amount)}` : sek(spotlightPrice.amount)}</p>
            </Link>
          )}
        </div>
      </section>

      <CultureMarquee />

      <section id="sortiment" className="scroll-mt-20 bg-white py-8 md:py-12">
        <div className="sticky top-[var(--header-h)] z-30 border-y border-[#EAE4DC] bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:px-6">
            <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Kategorier">
              {([["alla", "Alla"], ["harvard", "Hårvård"], ["mat", "Mat & Specerier"], ["nyheter", "Nyheter"]] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`shop-pill h-11 shrink-0 px-4 text-sm font-medium ${filter === id ? "bg-[#0E3B2C] text-[#F2B84B]" : "bg-[#F7F1E6] text-[#18120E]"}`}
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
            <h2 className="shop-display text-3xl text-[#0E3B2C] md:text-4xl">Sortiment</h2>
            <p className="text-sm text-[#6A5648]">{visible.length} varor</p>
          </div>
          <div className="mb-8 grid grid-cols-3 gap-2 md:gap-4">
            {tiles.map((tile, index) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => setFilter(tile.id === "nyheter" ? "nyheter" : tile.id === "harvard" ? "harvard" : "mat")}
                className="group text-left"
              >
                <span className={`block overflow-hidden rounded-[18px] border ${index === 1 ? "border-[#C44927]/40" : "border-[#E5A93B]/50"} bg-white`}>
                  <img src={tile.image} alt="" className="shop-card-img aspect-[4/3] w-full object-cover" />
                </span>
                <span className="mt-2 block text-xs font-semibold text-[#0E3B2C] md:text-sm">{tile.name}</span>
              </button>
            ))}
          </div>
          <ProductGrid products={visible} />
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#18120E] py-16 text-[#F7F1E6]">
        <MudclothPattern id="mudcloth-community" opacity={0.07} />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E5A93B]">Gemenskap</p>
          <h2 className="shop-display mt-3 max-w-2xl text-4xl text-white md:text-5xl">Mer än en butik — en mötesplats</h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#F7F1E6]/80">
            Hos AfroCorner hittar du gari, bönor, soppbaser, bladgrönt och kryddor från Väst-, Öst- och Centralafrika och Karibien, plus hårvård för texturerat hår. Vi tar emot dig personligt i Fittja och Märsta.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Skafferiet hemifrån", "Palmolja, fufu, black eye beans och det du lagar när det ska smaka som hemma."],
              ["Hårvård med omsorg", "Produkter för lockar, flätor och skyddande frisyrer, valda för vardagen."],
              ["Fråga oss direkt", "Saknar du en speciell ingrediens från hemlandet? Skriv till oss på WhatsApp så hjälper vi dig!"],
            ].map(([title, text]) => (
              <article key={title} className="rounded-[22px] border border-[#E5A93B]/25 bg-white/5 p-5">
                <h3 className="shop-display text-2xl text-[#F2B84B]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#F7F1E6]/75">{text}</p>
              </article>
            ))}
          </div>
          <a href={askUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex h-12 items-center rounded-full bg-[#128C7E] px-6 text-sm font-semibold text-white">
            Skriv på WhatsApp
          </a>
        </div>
      </section>

      <section className="bg-[#F7F1E6] py-14">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="shop-display text-3xl text-[#0E3B2C] md:text-4xl">Butikerna</h2>
          <p className="mt-2 text-[#6A5648]">Öppettider, adress och vägbeskrivning för Fittja och Märsta.</p>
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
