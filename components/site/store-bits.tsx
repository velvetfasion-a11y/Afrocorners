"use client";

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
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#111111]">{store.name.replace("AfroCorner ", "")}</p>
      <p className="mt-1 text-[13px] text-[#666666]">{store.address}, {store.postalCity}</p>
      <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-[#111111]">
        {status.open ? "Öppen nu" : "Stängt"} · Idag {today}
      </p>
      <a className="mt-2 inline-block text-[11px] uppercase tracking-[0.14em] underline underline-offset-4" href={mapsDirectionsUrl(store.mapsQuery)} target="_blank" rel="noreferrer">
        Hitta hit
      </a>
    </div>
  );
}

export function StoreCard({ store, now, dense = false }: { store: StoreLocation; now: Date; dense?: boolean }) {
  const status = storeStatus(store, now);
  const week = weeklyHoursSummary(store.hours);
  const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
  return (
    <article className={`border border-[#E5E5E5] bg-white text-left text-[#111111] ${dense ? "p-4" : "p-4 md:p-8"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[13px] font-medium uppercase tracking-[0.16em]">{store.name.replace("AfroCorner ", "")}</h3>
          <p className="mt-2 text-[13px] text-[#666666]">{store.address}, {store.postalCity}</p>
        </div>
        <p className="text-[11px] uppercase tracking-[0.12em]">
          {status.open ? "Öppen nu" : "Stängt"}
        </p>
      </div>
      <p className="mt-3 text-[13px]">Idag {today}</p>
      {!status.open && <p className="mt-1 text-[13px] text-[#666666]">{status.label}</p>}
      <ul className="mt-3 text-[13px] md:mt-5">
        {week.map((span) => (
          <li key={span.label} className="flex items-center justify-between gap-3 border-t border-[#E5E5E5] py-1.5 md:py-2">
            <span className="text-[#666666]">{span.label}</span>
            <span>{span.hours}</span>
          </li>
        ))}
      </ul>
      <a className="mt-3 inline-flex h-10 items-center border border-[#111111] px-4 text-[11px] font-medium uppercase tracking-[0.16em] md:mt-5 md:h-11" href={mapsDirectionsUrl(store.mapsQuery)} target="_blank" rel="noreferrer">
        Vägbeskrivning
      </a>
    </article>
  );
}
