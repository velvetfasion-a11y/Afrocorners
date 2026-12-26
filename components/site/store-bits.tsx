"use client";

import { MapPin, Navigation } from "lucide-react";
import { useEffect, useState } from "react";
import { mapsDirectionsUrl, storeStatus, weeklyHoursSummary } from "@/lib/hours";
import type { StoreLocation } from "@/lib/types";

export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

export function StoreLines({ store, compact = false }: { store: StoreLocation; compact?: boolean }) {
  const now = useNow();
  const status = storeStatus(store, now);
  const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
  return (
    <div className={compact ? "text-sm" : ""}>
      <p className="font-medium text-[#1d1d1f]">{store.name.replace("AfroCorner ", "")}</p>
      <p className="text-[#6e6e73]">{store.address}, {store.postalCity}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status.open ? "bg-[#e8f6ee] text-[#1d7a46]" : "bg-[#f5f5f7] text-[#6e6e73]"}`}>
          {status.open ? "Öppen nu" : "Stängt"}
        </span>
        <span className="text-sm text-[#1d1d1f]">Idag {today}</span>
      </p>
      <a className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#1d1d1f] underline-offset-2 hover:underline" href={mapsDirectionsUrl(store.mapsQuery)} target="_blank" rel="noreferrer">
        <MapPin className="h-3.5 w-3.5" /> Hitta hit
      </a>
    </div>
  );
}

export function StoreCard({ store, now, dense = false }: { store: StoreLocation; now: Date; dense?: boolean }) {
  const status = storeStatus(store, now);
  const week = weeklyHoursSummary(store.hours);
  const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
  return (
    <article className={`rounded-[22px] border border-[rgba(0,0,0,0.06)] bg-white text-left shadow-[0_8px_30px_rgba(0,0,0,0.04)] ${dense ? "p-4" : "p-5 sm:p-6"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="shop-display text-2xl leading-none text-[#1d1d1f]">{store.name.replace("AfroCorner ", "")}</h3>
          <p className="mt-2 text-sm text-[#6e6e73]">{store.address}, {store.postalCity}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${status.open ? "bg-[#e8f6ee] text-[#1d7a46]" : "bg-[#f5f5f7] text-[#6e6e73]"}`}>
          {status.open ? "Öppen nu" : "Stängt"}
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-[#1d1d1f]">Idag {today}</p>
      {!status.open && <p className="mt-1 text-sm text-[#6e6e73]">{status.label}</p>}
      <ul className="mt-4 space-y-1.5 text-sm">
        {week.map((span) => (
          <li key={span.label} className="flex items-center justify-between gap-3 border-t border-[rgba(0,0,0,0.06)] pt-1.5">
            <span className="text-[#6e6e73]">{span.label}</span>
            <span className="font-medium text-[#1d1d1f]">{span.hours}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <a className="shop-btn inline-flex h-11 items-center gap-2 px-4 text-sm font-medium" href={mapsDirectionsUrl(store.mapsQuery)} target="_blank" rel="noreferrer">
          <Navigation className="h-4 w-4" /> Vägbeskrivning
        </a>
      </div>
    </article>
  );
}
