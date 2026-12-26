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
import { KenteRibbon, MudclothPattern } from "./motifs";
import { StoreCard, useNow } from "./store-bits";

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
  { href: "/hitta-oss", label: "Hitta oss" },
];

function Header({ onMenu, onSearch, onBag }: { onMenu: () => void; onSearch: () => void; onBag: () => void }) {
  const { count } = useShop();
  return (
    <header className="bg-[#0E3B2C]/95 text-[#F7F1E6] backdrop-blur-xl">
      <KenteRibbon />
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 md:h-16 md:px-6">
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full md:hidden" aria-label="Meny" onClick={onMenu}>
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="shop-display text-[1.2rem] tracking-[-0.03em] text-[#F2B84B] md:text-[1.35rem]">AfroCorner</Link>
        <nav className="ml-6 hidden items-center gap-5 text-sm md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-[#F7F1E6]/85 hover:text-[#F2B84B]">{item.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Sök" onClick={onSearch}>
            <Search className="h-5 w-5" />
          </button>
          <Link href="/konto" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label="Konto">
            <User className="h-5 w-5" />
          </Link>
          <Link href="/favoriter" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-white/10 sm:grid" aria-label="Favoriter">
            <Heart className="h-5 w-5" />
          </Link>
          <button type="button" className="relative ml-1 inline-flex h-10 items-center gap-2 rounded-full bg-[#E5A93B] px-3 text-sm font-semibold text-[#18120E]" aria-label={`Beställning, ${count} varor`} onClick={onBag}>
            <ShoppingBag className="h-4 w-4" />
            <span>{count}</span>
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
      <button type="button" className="absolute inset-0 bg-[#18120E]/45" aria-label="Stäng meny" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[min(100%,22rem)] flex-col bg-[#F7F1E6]">
        <KenteRibbon />
        <div className="flex items-center justify-between px-4 py-3">
          <p className="shop-display text-2xl text-[#0E3B2C]">Meny</p>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white" aria-label="Stäng" onClick={onClose}>
            <X />
          </button>
        </div>
        <form className="px-4" onSubmit={(event) => { event.preventDefault(); onClose(); router.push(`/sok?q=${encodeURIComponent(query)}`); }}>
          <input className="shop-field" placeholder="Sök varor" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Sök" />
        </form>
        <nav className="mt-3 flex-1 overflow-y-auto px-3">
          {content.categories.map((category) => (
            <Link key={category.id} href={category.href} onClick={onClose} className="flex items-center justify-between rounded-2xl px-3 py-3 text-base hover:bg-white">
              {category.name}
            </Link>
          ))}
          <Link href="/erbjudanden" onClick={onClose} className="flex items-center justify-between rounded-2xl px-3 py-3 hover:bg-white">Aktuella erbjudanden</Link>
          <Link href="/konto" onClick={onClose} className="flex items-center justify-between rounded-2xl px-3 py-3 hover:bg-white">Konto</Link>
          <Link href="/favoriter" onClick={onClose} className="flex items-center justify-between rounded-2xl px-3 py-3 hover:bg-white">Favoriter</Link>
        </nav>
        <div className="max-h-[42%] space-y-3 overflow-y-auto border-t border-[#EAE4DC] px-4 py-4">
          {content.stores.map((store) => (
            <StoreCard key={store.id} store={store} now={now} dense />
          ))}
        </div>
      </div>
    </div>
  );
}

function Footer() {
  const { content } = useShop();
  const now = useNow();
  return (
    <footer className="relative mt-16 overflow-hidden bg-[#0E3B2C] text-[#F7F1E6]">
      <MudclothPattern id="mudcloth-footer" opacity={0.07} />
      <KenteRibbon />
      <div className="relative mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          {content.stores.map((store) => (
            <StoreCard key={store.id} store={store} now={now} />
          ))}
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-4">
          <div>
            <p className="shop-display text-xl text-[#F2B84B]">AfroCorner</p>
            <p className="mt-3 text-sm leading-6 text-[#F7F1E6]/75">{content.footerAbout}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A93B]">Handla</p>
            <ul className="mt-3 space-y-2 text-sm">
              {content.categories.map((category) => (
                <li key={category.id}><Link href={category.href} className="hover:underline">{category.name}</Link></li>
              ))}
              <li><Link href="/erbjudanden" className="hover:underline">Erbjudanden</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A93B]">Butiker</p>
            <ul className="mt-3 space-y-2 text-sm">
              {content.stores.map((store) => (
                <li key={store.id}><Link href="/hitta-oss" className="hover:underline">{store.name.replace("AfroCorner ", "")}</Link></li>
              ))}
              <li><Link href="/hitta-oss" className="hover:underline">Öppettider</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A93B]">Kund</p>
            <p className="mt-3"><Link href="/konto" className="hover:underline">Konto</Link></p>
            <p className="mt-2"><a className="hover:underline" href={`tel:${content.ownerPhone}`}>{content.ownerPhone}</a></p>
            <p className="mt-2"><a className="hover:underline" href={`mailto:${content.footerEmail}`}>{content.footerEmail}</a></p>
          </div>
        </div>
        <p className="mt-10 text-xs text-[#F7F1E6]/60">© {new Date().getFullYear()} AfroCorner · Betalning sker via länk från butiken.</p>
      </div>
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
  const pathname = usePathname();
  const router = useRouter();
  const session = useCustomerSession(setFavorites);
  const { rememberFavorites, account, ready, configured, signIn, signOutAccount, refreshAccount } = session;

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
      <div className="shop min-h-screen">
        <div data-site-header className="fixed inset-x-0 top-0 z-50">
          <Header onMenu={() => setMenu(true)} onSearch={() => setSearchOpen(true)} onBag={() => setBagOpen(true)} />
        </div>
        <div aria-hidden style={{ height: "var(--header-h)" }} />
        {banner && (
          <Link href="/konto" className="block bg-[#E5A93B] py-2 text-center text-sm font-semibold text-[#18120E]">
            {banner}
          </Link>
        )}
        <NavDrawer open={menu} onClose={() => setMenu(false)} />
        <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
        {searchOpen && (
          <div className="fixed inset-x-0 z-40 border-b border-[#EAE4DC] bg-[#F7F1E6]/95 backdrop-blur-xl" style={{ top: "var(--header-h)" }}>
            <form className="mx-auto flex max-w-6xl gap-2 px-4 py-3 md:px-6" onSubmit={(event) => { event.preventDefault(); setSearchOpen(false); router.push(`/sok?q=${encodeURIComponent(query)}`); }}>
              <input className="shop-field" autoFocus placeholder="Sök hårvård, kryddor, korgar…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Sök i butiken" />
              <button type="submit" className="shop-btn h-12 shrink-0 px-5 text-sm font-medium">Sök</button>
            </form>
          </div>
        )}
        <main>{children}</main>
        <Footer />
      </div>
    </ShopContext.Provider>
  );
}
