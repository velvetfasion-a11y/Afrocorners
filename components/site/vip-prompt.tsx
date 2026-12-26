"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const KEY = "afrocorner-vip-dismissed";

export function VipPrompt() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    if (localStorage.getItem(KEY) === "1") return;
    const onScroll = () => {
      const vip = document.getElementById("vip");
      const vipTop = vip?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      setOpen(window.scrollY > 720 && vipTop > window.innerHeight * 0.7);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (!open || pathname !== "/") return null;

  function dismiss() {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg rounded-[22px] border border-[#E5A93B]/40 bg-[#0E3B2C] p-4 text-white shadow-[0_16px_40px_rgba(24,18,14,0.28)] md:bottom-6">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="shop-display text-xl text-[#F2B84B]">Få 10% rabatt</p>
          <p className="mt-1 text-sm text-[#F7F1E6]/80">Gå med i AfroCorner VIP och få 10% på din första beställning.</p>
          <a href="#vip" className="mt-3 inline-flex h-11 items-center rounded-full bg-[#E5A93B] px-4 text-sm font-semibold text-[#18120E]" onClick={dismiss}>
            Gå med i VIP
          </a>
        </div>
        <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-lg" aria-label="Stäng VIP-erbjudandet" onClick={dismiss}>
          ×
        </button>
      </div>
    </div>
  );
}
