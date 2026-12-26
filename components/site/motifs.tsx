/** Thin woven Kente strip: emerald, gold, terracotta, ebony. */
export function KenteRibbon({ className = "" }: { className?: string }) {
  return (
    <div className={`kente-ribbon ${className}`} aria-hidden="true">
      <svg viewBox="0 0 240 8" preserveAspectRatio="none" className="h-full w-full">
        <rect width="240" height="8" fill="#0E3B2C" />
        {Array.from({ length: 20 }, (_, index) => {
          const x = index * 12;
          const gold = index % 2 === 0;
          return (
            <g key={index}>
              <rect x={x} y="0" width="4" height="8" fill={gold ? "#E5A93B" : "#C44927"} />
              <rect x={x + 4} y="0" width="4" height="8" fill="#18120E" />
              <rect x={x + 8} y="0" width="4" height="8" fill={gold ? "#134E3A" : "#F2B84B"} />
              <path d={`M${x} 4 L${x + 2} 1.5 L${x + 4} 4 L${x + 2} 6.5 Z`} fill="#F2B84B" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Bogolanfini-inspired diamonds and chevrons, meant to sit at low opacity. */
export function MudclothPattern({ className = "", opacity = 0.08, id = "mudcloth" }: { className?: string; opacity?: number; id?: string }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" style={{ opacity }}>
      <defs>
        <pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
          <path d="M36 6 L66 36 L36 66 L6 36 Z" fill="none" stroke="#F2B84B" strokeWidth="1.2" />
          <path d="M36 18 L54 36 L36 54 L18 36 Z" fill="none" stroke="#E5A93B" strokeWidth="0.8" />
          <path d="M8 8 L16 16 M56 8 L64 16 M8 64 L16 56 M56 64 L64 56" stroke="#C44927" strokeWidth="1.1" />
          <path d="M36 0 V10 M36 62 V72 M0 36 H10 M62 36 H72" stroke="#F7F1E6" strokeWidth="0.7" />
          <circle cx="36" cy="36" r="2.2" fill="#E5A93B" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const STAPLES = [
  "GARI",
  "BLACK EYE BEANS",
  "FUFU",
  "PALMOLJA",
  "SWEET POTATO LEAVES",
  "BANGA SOUP",
  "KRYDDOR",
  "HÅRVÅRD",
  "FITTJA",
  "MÄRSTA",
  "SMAKEN AV HEMMA",
];

export function CultureMarquee() {
  const line = STAPLES.map((item) => `${item}  ◆  `).join("");
  return (
    <div className="overflow-hidden bg-[#18120E] py-3 text-[#E5A93B]" aria-hidden="true">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-xs font-semibold tracking-[0.22em] md:text-sm">
        <span>{line}{line}</span>
        <span>{line}{line}</span>
      </div>
    </div>
  );
}
