"use client";

import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { offerSummary, pickOffer, stockholmDate } from "@/lib/offers";
import type { Product, SiteContent } from "@/lib/types";
import { cartKey } from "@/lib/variants";
import { BagDrawer } from "./bag";
import { useCustomerSession, type ShopAccount } from "./customer-auth";
import { storeStatus } from "@/lib/hours";
import { homepageTiles } from "@/lib/types";
import { useNow } from "./store-bits";

type Cart = Record<string, number>;

interface ShopValue {
  products: Product[];
  content: SiteContent;
  cart: Cart;
  favorites: string[];
  add: (id: string, qty?: number, variantId?: string) => void;
  setQty: (id: string, qty: number, variantId?: string) => void;
  toggleFavorite: (id: string) => void;
  clearCart: () => void;
  refresh: () => Promise<void>;
  count: number;
  account: ShopAccount | null;
  accountReady: boolean;
  googleConfigured: boolean;
  signInAccount: () => Promise<void>;
  signOutAccount: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  quote: (subtotal: number) => ReturnType<typeof pickOffer>;
  openBag: () => void;
}

const ShopContext = createContext<ShopValue | null>(null);

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop utanför butiken");
  return value;
}

const NAV = [
  { href: "/kategori/harvard", label: "Hårvård" },
  { href: "/kategori/mat", label: "Mat & Specerier" },
  { href: "/nyheter", label: "Nyheter" },
  { href: "/hitta-oss", label: "Butiker" },
];

function Header({
  onMenu,
  onSearch,
  onBag,
  overlay,
}: {
  onMenu: () => void;
  onSearch: () => void;
  onBag: () => void;
  overlay: boolean;
}) {
  const { count } = useShop();
  const ink = overlay ? "text-white" : "text-[#111111]";
  return (
    <header className={`transition-colors duration-300 ${overlay ? "bg-transparent text-white" : "border-b border-[#E5E5E5] bg-white text-[#111111]"}`}>
      <div className="relative mx-auto flex h-16 max-w-[1440px] items-center px-4 md:px-8">
        <button type="button" className={`grid h-11 w-11 place-items-center md:hidden ${ink}`} aria-label="Meny" onClick={onMenu}>
          <Menu className="h-5 w-5" strokeWidth={1.25} />
        </button>
        <nav className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={`text-[11px] font-medium uppercase tracking-[0.16em] ${ink}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className={`absolute left-1/2 -translate-x-1/2 font-display text-[1.35rem] uppercase tracking-[0.22em] ${ink}`}>
          Afrocorner
        </Link>
        <div className={`ml-auto flex items-center ${ink}`}>
          <button type="button" className="hidden h-11 w-11 place-items-center sm:grid" aria-label="Sök" onClick={onSearch}>
            <Search className="h-[18px] w-[18px]" strokeWidth={1.25} />
          </button>
          <Link href="/konto" className="grid h-11 w-11 place-items-center" aria-label="Konto">
            <User className="h-[18px] w-[18px]" strokeWidth={1.25} />
          </Link>
          <Link href="/favoriter" className="hidden h-11 w-11 place-items-center sm:grid" aria-label="Favoriter">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.25} />
          </Link>
          <button type="button" className="hidden h-11 items-center px-2 text-[11px] font-medium uppercase tracking-[0.16em] md:inline-flex" aria-label={`Varukorg, ${count} varor`} onClick={onBag}>
            Varukorg ({count})
          </button>
          <button type="button" className="relative grid h-11 w-11 place-items-center md:hidden" aria-label={`Varukorg, ${count} varor`} onClick={onBag}>
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.25} />
            <span className="absolute right-1 top-2 text-[10px]">{count}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function NavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { content } = useShop();
  const router = useRouter();
  const now = useNow();
  const [query, setQuery] = useState("");
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <button type="button" className="absolute inset-0 bg-black/30" aria-label="Stäng meny" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[min(100%,22rem)] flex-col bg-white">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Meny</p>
          <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Stäng" onClick={onClose}>
            <X strokeWidth={1.25} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
          <form className="pt-4" onSubmit={(event) => { event.preventDefault(); onClose(); router.push(`/sok?q=${encodeURIComponent(query)}`); }}>
            <input className="shop-field" placeholder="Sök produkt..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Sök" />
          </form>
          <nav className="mt-2">
            {homepageTiles(content.categories).map((category) => (
              <Link key={category.id} href={category.href} onClick={onClose} className="flex min-h-[44px] items-center border-b border-[#E5E5E5] text-[12px] uppercase tracking-[0.14em]">
                {category.name}
              </Link>
            ))}
            <Link href="/konto" onClick={onClose} className="flex min-h-[44px] items-center border-b border-[#E5E5E5] text-[12px] uppercase tracking-[0.14em]">Konto</Link>
            <Link href="/favoriter" onClick={onClose} className="flex min-h-[44px] items-center border-b border-[#E5E5E5] text-[12px] uppercase tracking-[0.14em]">Favoriter</Link>
            <Link href="/hitta-oss" onClick={onClose} className="flex min-h-[44px] items-center border-b border-[#E5E5E5] text-[12px] uppercase tracking-[0.14em]">Hitta oss</Link>
          </nav>
          <div className="mt-6 space-y-3">
            {content.stores.map((store) => {
              const status = storeStatus(store, now);
              const today = status.todayHours === "Ingen öppettid" ? "stängt" : status.todayHours;
              return (
                <p key={store.id} className="text-[12px] uppercase tracking-[0.08em] text-[#111111]">
                  {store.name.replace("AfroCorner ", "")} · {status.open ? "Öppet" : "Stängt"} · Idag {today}
                </p>
              );
            })}
            <Link href="/hitta-oss" onClick={onClose} className="inline-flex min-h-[40px] items-center text-[11px] uppercase tracking-[0.14em] underline underline-offset-4">
              Hitta oss
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Footer() {
  const { content } = useShop();
  return (
    <footer className="border-t border-[#E5E5E5] bg-white text-[#111111]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-8 md:grid-cols-4 md:gap-10 md:px-8 md:py-14">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Sortiment</p>
          <ul className="mt-4 space-y-2 text-[13px] text-[#666666]">
            {homepageTiles(content.categories).map((category) => (
              <li key={category.id}><Link href={category.href} className="hover:text-[#111111]">{category.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Butiker</p>
          <ul className="mt-4 space-y-2 text-[13px] text-[#666666]">
            {content.stores.map((store) => (
              <li key={store.id}><Link href="/hitta-oss" className="hover:text-[#111111]">{store.name.replace("AfroCorner ", "")}</Link></li>
            ))}
            <li><Link href="/hitta-oss" className="hover:text-[#111111]">Öppettider</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Kundklubb</p>
          <ul className="mt-4 space-y-2 text-[13px] text-[#666666]">
            <li><Link href="/#vip" className="hover:text-[#111111]">Bli medlem</Link></li>
            <li><Link href="/konto" className="hover:text-[#111111]">Konto</Link></li>
            <li><Link href="/favoriter" className="hover:text-[#111111]">Favoriter</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Kontakt</p>
          <ul className="mt-4 space-y-2 text-[13px] text-[#666666]">
            <li><a href={`tel:${content.ownerPhone}`}>{content.ownerPhone}</a></li>
            <li><a href={`mailto:${content.footerEmail}`}>{content.footerEmail}</a></li>
            <li>WhatsApp & SMS</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-[1440px] px-4 pb-8 text-[11px] uppercase tracking-[0.12em] text-[#666666] md:px-8">
        © {new Date().getFullYear()} Afrocorner · Betalning sker via länk från butiken.
      </p>
    </footer>
  );
}

export function ShopShell({
  initialProducts,
  initialContent,
  children,
}: {
  initialProducts: Product[];
  initialContent: SiteContent;
  children: React.ReactNode;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [content, setContent] = useState(initialContent);
  const [cart, setCart] = useState<Cart>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const session = useCustomerSession(setFavorites);
  const { rememberFavorites, account, ready, configured, signIn, signOutAccount, refreshAccount } = session;
  const overlay = pathname === "/" && !scrolled && !searchOpen && !menu;

  useEffect(() => {
    setProducts(initialProducts);
    setContent(initialContent);
  }, [initialProducts, initialContent]);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("afrocorner-cart") || "{}"));
      setFavorites(JSON.parse(localStorage.getItem("afrocorner-favorites") || "[]"));
    } catch {
      /* ignore broken local storage */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("afrocorner-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem("afrocorner-favorites", JSON.stringify(favorites));
    rememberFavorites(favorites);
  }, [favorites, rememberFavorites]);
  useEffect(() => { setMenu(false); setSearchOpen(false); setBagOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useLayoutEffect(() => {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;
    const apply = () => document.documentElement.style.setProperty("--header-h", `${header.getBoundingClientRect().height}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const count = useMemo(() => Object.values(cart).reduce((sum, qty) => sum + qty, 0), [cart]);
  const banner = account?.offers.map((offer) => offerSummary(offer)).join(" · ") ?? "";

  const value: ShopValue = {
    products,
    content,
    cart,
    favorites,
    count,
    account,
    accountReady: ready,
    googleConfigured: configured,
    signInAccount: signIn,
    signOutAccount,
    refreshAccount,
    openBag() { setBagOpen(true); },
    quote(subtotal: number) {
      if (!account) return null;
      return pickOffer(account.offers, account.customer, subtotal, stockholmDate());
    },
    add(id, qty = 1, variantId) {
      const key = cartKey(id, variantId);
      setCart((current) => ({ ...current, [key]: Math.min(99, (current[key] ?? 0) + qty) }));
    },
    setQty(id, qty, variantId) {
      const key = cartKey(id, variantId);
      setCart((current) => {
        const next = { ...current };
        if (qty <= 0) delete next[key];
        else next[key] = Math.min(99, qty);
        return next;
      });
    },
    toggleFavorite(id) {
      setFavorites((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    },
    clearCart() { setCart({}); },
    async refresh() {
      const response = await fetch("/api/catalog");
      const data = await response.json();
      setProducts((data.products as Product[]).filter((product) => product.active));
      setContent(data.content);
    },
  };

  return (
    <ShopContext.Provider value={value}>
      <div className="shop min-h-screen bg-white">
        <div data-site-header className="fixed inset-x-0 top-0 z-50">
          <Header overlay={overlay} onMenu={() => setMenu(true)} onSearch={() => setSearchOpen(true)} onBag={() => setBagOpen(true)} />
        </div>
        {pathname !== "/" && <div aria-hidden style={{ height: "var(--header-h)" }} />}
        {banner && (
          <Link href="/konto" className="block border-b border-[#E5E5E5] bg-white py-2 text-center text-[11px] uppercase tracking-[0.14em] text-[#111111]">
            {banner}
          </Link>
        )}
        <NavDrawer open={menu} onClose={() => setMenu(false)} />
        <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
        {searchOpen && (
          <div className="fixed inset-x-0 z-40 border-b border-[#E5E5E5] bg-white" style={{ top: "var(--header-h)" }}>
            <form className="mx-auto flex max-w-[1440px] gap-3 px-4 py-4 md:px-8" onSubmit={(event) => { event.preventDefault(); setSearchOpen(false); router.push(`/sok?q=${encodeURIComponent(query)}`); }}>
              <input className="shop-field" autoFocus placeholder="Sök produkt..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Sök i butiken" />
              <button type="submit" className="shop-btn h-12 shrink-0 px-5">Sök</button>
            </form>
          </div>
        )}
        <main>{children}</main>
        <Footer />
      </div>
    </ShopContext.Provider>
  );
}
