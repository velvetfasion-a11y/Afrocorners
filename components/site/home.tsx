"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { storeStatus } from "@/lib/hours";
import { homepageTiles } from "@/lib/types";
import { priceSpan } from "@/lib/variants";
import { LeadForm } from "./lead-form";
import { CultureMarquee, MudclothPattern } from "./motifs";
import { ProductGrid } from "./product-card";
import { useShop } from "./shell";
import { StoreCard, useNow } from "./store-bits";

type Sort = "ordning" | "pris-lag" | "pris-hog" | "namn";
type Filter = "alla" | "harvard" | "mat" | "nyheter";

const CATEGORY_ART: Record<Exclude<Filter, "alla">, { image: string; text: string }> = {
  harvard: { image: "/images/cat-harvard.jpg", text: "Shea, oljor och vård för lockar, flätor och skyddande frisyrer." },
  mat: { image: "/images/cat-mat.jpg", text: "Gari, bönor, palmolja, kryddor och det som hör hemma i skafferiet." },
  nyheter: { image: "/images/cat-nyheter.jpg", text: "Det senaste från hyllan, nyplockat och redo att ta hem." },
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

  return (
    <div>
      <section className="relative isolate min-h-[34rem] overflow-hidden bg-[#18120E] text-white md:min-h-[40rem]">
        <Image
          src="/images/hero-afrocorner.jpg"
          alt="Plantain, palmolja, bönor och kryddor på mörkt trä"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] md:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#18120E] via-[#18120E]/70 to-[#18120E]/25 md:bg-gradient-to-r md:from-[#18120E]/92 md:via-[#18120E]/55 md:to-transparent" />
        <div className="relative mx-auto flex min-h-[34rem] max-w-6xl flex-col justify-end px-4 pb-8 pt-10 md:min-h-[40rem] md:justify-center md:px-6 md:pb-16 md:pt-16">
          <p className="max-w-[18rem] text-[11px] font-semibold uppercase leading-4 tracking-[0.16em] text-[#E5A93B] sm:max-w-xl sm:text-xs sm:tracking-[0.18em]">
            Fittja & Märsta · Stockholms afrikanska & karibiska butik
          </p>
          <h1 className="shop-display mt-3 max-w-xl text-[2.35rem] leading-[0.95] text-white sm:text-5xl md:text-6xl">
            Smaken av hemma. Mitt i Stockholm.
          </h1>
          <p className="mt-4 max-w-md text-base leading-6 text-white/90 md:text-lg md:leading-7">
            Äkta råvaror, kryddor och hårvård från Afrika & Karibien — handla i butik eller beställ på sekunder via WhatsApp & SMS.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#sortiment" className="inline-flex h-12 items-center rounded-full bg-[#E5A93B] px-6 text-sm font-semibold text-[#18120E]">Handla nu</a>
            <a href="#vip" className="inline-flex h-12 items-center rounded-full border border-white/70 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md">Få 10% rabatt</a>
          </div>
          <div className="mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
            {content.stores.map((store) => {
              const status = storeStatus(store, now);
              const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
              return (
                <p key={store.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-black/35 px-3 py-2 text-sm backdrop-blur-md">
                  <span className="font-semibold text-white">{store.name.replace("AfroCorner ", "")}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status.open ? "bg-[#E5A93B] text-[#18120E]" : "bg-white/15 text-white"}`}>
                    {status.open ? "Öppen nu" : "Stängt"}
                  </span>
                  <span className="text-[#F2B84B]">Idag {today}</span>
                </p>
              );
            })}
          </div>
        </div>
      </section>

      <CultureMarquee />

      <section className="bg-[#F7F1E6] py-8 md:py-12">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C44927]">Sortiment</p>
          <h2 className="shop-display mt-2 text-3xl text-[#0E3B2C] md:text-4xl">Tre hyllor att börja i</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tiles.map((tile) => {
              const id = tile.id === "nyheter" ? "nyheter" : tile.id === "harvard" ? "harvard" : "mat";
              const art = CATEGORY_ART[id];
              return (
                <button key={tile.id} type="button" onClick={() => openCategory(id)} className="group relative block min-h-[20rem] overflow-hidden rounded-[24px] text-left md:min-h-[26rem]">
                  <Image src={art.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#18120E] via-[#18120E]/35 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="shop-display block text-3xl">{tile.name}</span>
                    <span className="mt-2 block text-sm leading-6 text-white/90">{art.text}</span>
                    <span className="mt-3 flex items-center justify-between text-sm font-semibold text-[#F2B84B]">
                      {countFor(tile.id)} varor
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="sortiment" className="scroll-mt-24 bg-white py-8 md:py-12">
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
            <h2 className="shop-display text-3xl text-[#0E3B2C] md:text-4xl">Alla varor</h2>
            <p className="text-sm text-[#6A5648]">{visible.length} varor</p>
          </div>
          <ProductGrid products={visible} />
        </div>
      </section>

      <section id="vip" className="scroll-mt-24 bg-[#0E3B2C] py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-[1fr_1fr] md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5A93B]">AfroCorner VIP</p>
            <h2 className="shop-display mt-3 text-4xl md:text-5xl">Gå med i AfroCorner VIP — få 10% på din första beställning</h2>
            <p className="mt-4 max-w-md text-base leading-7 text-white/80">
              Få tidig koll på färska leveranser och helgerbjudanden. Nämn VIP10 när du beställer på WhatsApp eller i butik.
            </p>
          </div>
          <div className="self-start rounded-[24px] bg-white p-5 text-[#18120E] md:p-6">
            <LeadForm
              source="vip-club"
              submitLabel="Gå med i VIP"
              success="Välkommen in! Nämn VIP10 när du beställer på WhatsApp eller i butik."
            />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#18120E] py-16 text-[#F7F1E6]">
        <MudclothPattern id="mudcloth-community" opacity={0.07} />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E5A93B]">Gemenskap</p>
            <h2 className="shop-display mt-3 text-4xl text-white md:text-5xl">Mer än en butik — en mötesplats</h2>
            <p className="mt-5 text-lg leading-8 text-[#F7F1E6]/80">
              Hos AfroCorner hittar du gari, bönor, soppbaser, bladgrönt och kryddor från Väst-, Öst- och Centralafrika och Karibien, plus hårvård för texturerat hår. Vi tar emot dig personligt i Fittja och Märsta.
            </p>
          </div>
          <div className="rounded-[24px] border border-[#E5A93B]/25 bg-white/5 p-5">
            <h3 className="shop-display text-2xl text-[#F2B84B]">Saknar du en vara?</h3>
            <p className="mt-2 text-sm leading-6 text-[#F7F1E6]/75">Skriv vilken ingrediens eller produkt du vill ha, så hör vi av oss.</p>
            <div className="mt-4">
              <LeadForm
                source="product-request"
                noteLabel="Vilken vara saknar du?"
                noteRequired
                submitLabel="Skicka förfrågan"
                success="Tack! Vi har sparat din förfrågan och återkommer."
                tone="dark"
              />
            </div>
          </div>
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
