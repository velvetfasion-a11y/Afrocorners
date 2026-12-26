"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { toE164 } from "@/lib/format";
import { storeStatus } from "@/lib/hours";
import { whatsappUrl } from "@/lib/orders";
import { homepageTiles } from "@/lib/types";
import { priceSpan } from "@/lib/variants";
import { LeadForm } from "./lead-form";
import { ProductGrid } from "./product-card";
import { useShop } from "./shell";
import { StoreCard, useNow } from "./store-bits";

type Sort = "ordning" | "pris-lag" | "pris-hog" | "namn";
type Filter = "alla" | "harvard" | "mat" | "nyheter";

const CATEGORY_ART: Record<Exclude<Filter, "alla">, string> = {
  harvard: "/images/cat-harvard.jpg",
  mat: "/images/cat-mat.jpg",
  nyheter: "/images/cat-nyheter.jpg",
};

export function HomePage() {
  const { content, products } = useShop();
  const now = useNow();
  const tiles = homepageTiles(content.categories);
  const [filter, setFilter] = useState<Filter>("alla");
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

  function openCategory(id: Filter) {
    setFilter(id);
    document.getElementById("sortiment")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function countFor(id: string) {
    if (id === "nyheter") return products.filter((product) => product.news).length;
    return products.filter((product) => product.category === id).length;
  }

  const orderUrl = whatsappUrl(toE164(content.ownerPhone), "Hej AfroCorner! Jag vill beställa.");

  return (
    <div className="bg-white">
      <section className="relative isolate min-h-[82svh] overflow-hidden bg-[#111111] text-white md:min-h-[88svh]">
        <Image
          src="/images/zara-hero-campaign.jpg"
          alt="Bönor, kryddor, plantain och palmolja på mörk sten"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[68%_center] md:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/10 md:bg-gradient-to-r md:from-black/55 md:via-black/10 md:to-transparent" />
        <div className="relative flex min-h-[82svh] flex-col justify-end px-4 pb-16 pt-24 md:min-h-[88svh] md:px-10 md:pb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">Stockholm · Fittja & Märsta</p>
          <h1 className="shop-display mt-3 max-w-xl text-[3.2rem] leading-[0.9] text-white md:text-7xl">Smaken av hemma</h1>
          <p className="mt-4 max-w-md text-[15px] text-white/90">Afrikanska & karibiska råvaror, kryddor och hårvård.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#sortiment" className="inline-flex h-12 items-center bg-white px-6 text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111]">
              Utforska sortimentet
            </a>
            <a href="#vip" className="inline-flex h-12 items-center border border-white px-6 text-[11px] font-medium uppercase tracking-[0.18em] text-white">
              Bli medlem · 10%
            </a>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 border-t border-white/25">
          <div className="flex flex-col gap-1 px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-white sm:flex-row sm:gap-8 md:px-10">
            {content.stores.map((store) => {
              const status = storeStatus(store, now);
              const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
              return (
                <p key={store.id}>
                  {store.name.replace("AfroCorner ", "")} · {status.open ? "Öppet" : "Stängt"} · Idag {today}
                </p>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-2 py-2 md:px-3 md:py-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-3">
          {tiles.map((tile) => {
            const id = tile.id === "nyheter" ? "nyheter" : tile.id === "harvard" ? "harvard" : "mat";
            return (
              <button key={tile.id} type="button" onClick={() => openCategory(id)} className="group relative block aspect-[3/4] overflow-hidden text-left">
                <Image src={CATEGORY_ART[id]} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="block text-[13px] font-medium uppercase tracking-[0.16em]">{tile.name}</span>
                  <span className="mt-1 block text-[12px] text-white/80">{countFor(tile.id)} varor</span>
                  <span className="mt-3 block text-[11px] uppercase tracking-[0.16em]">Utforska →</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="sortiment" className="scroll-mt-20 bg-white py-10 md:py-14">
        <div className="sticky top-[var(--header-h)] z-30 border-y border-[#E5E5E5] bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 md:flex-row md:items-end md:justify-between md:px-8">
            <div className="flex gap-5 overflow-x-auto" role="tablist" aria-label="Kategorier">
              {([["alla", "Alla"], ["harvard", "Hårvård"], ["mat", "Mat & Specerier"], ["nyheter", "Nyheter"]] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`shrink-0 border-b pb-1 text-[11px] font-medium uppercase tracking-[0.16em] ${filter === id ? "border-[#111111] text-[#111111]" : "border-transparent text-[#666666]"}`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,16rem)_10rem]">
              <input
                className="w-full border-0 border-b border-[#E5E5E5] bg-transparent py-2 text-[13px] outline-none focus:border-[#111111]"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Sök produkt..."
                aria-label="Sök produkt"
              />
              <select className="border-0 border-b border-[#E5E5E5] bg-transparent py-2 text-[13px] outline-none" value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label="Sortera">
                <option value="ordning">Rekommenderat</option>
                <option value="pris-lag">Lägst pris</option>
                <option value="pris-hog">Högst pris</option>
                <option value="namn">Namn</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-[1440px] px-4 pt-8 md:px-8">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.18em]">Sortiment</h2>
            <p className="text-[12px] text-[#666666]">{visible.length} varor</p>
          </div>
          <ProductGrid products={visible} />
        </div>
      </section>

      <section className="bg-white">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[28rem] md:min-h-[40rem]">
            <Image
              src="/images/zara-editorial-culture.jpg"
              alt="Kök med plantain, kryddor och färska blad"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-4 py-12 md:px-14">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#666666]">Kultur & gemenskap</p>
            <h2 className="shop-display mt-3 text-4xl text-[#111111] md:text-5xl">Riktiga råvaror för ditt kök</h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-[#666666]">
              I Fittja och Märsta hittar du gari, bönor, palmolja, kryddor och hårvård. Handla i butik eller beställ via WhatsApp och SMS. Betalningen sker med en länk från butiken.
            </p>
            <a href={orderUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex h-12 w-fit items-center bg-[#111111] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white">
              Beställ via WhatsApp
            </a>
            <div className="mt-10 border-t border-[#E5E5E5] pt-8">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.16em]">Saknar du en vara?</h3>
              <p className="mt-2 text-[13px] text-[#666666]">Skriv vilken produkt du vill ha, så hör vi av oss.</p>
              <div className="mt-4">
                <LeadForm
                  source="product-request"
                  noteLabel="Vilken vara saknar du?"
                  noteRequired
                  submitLabel="Skicka förfrågan"
                  success="Tack! Vi har sparat din förfrågan och återkommer."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="vip" className="scroll-mt-20 bg-[#111111] py-16 text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 md:grid-cols-2 md:px-8">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">Kundklubb</p>
            <h2 className="shop-display mt-3 text-4xl md:text-5xl">Afrocorner member — 10% på första beställningen</h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-white/75">
              Nämn VIP10 när du beställer på WhatsApp eller i butik. Du får också veta när nya leveranser kommer in.
            </p>
          </div>
          <LeadForm
            source="vip-club"
            submitLabel="Gå med"
            success="Välkommen in! Nämn VIP10 när du beställer på WhatsApp eller i butik."
            tone="dark"
          />
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1440px] px-4 md:px-8">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.18em]">Våra butiker</h2>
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
