"use client";

import { Heart, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { badgeFor, normalizeName, sek } from "@/lib/format";
import { offerSummary } from "@/lib/offers";
import { cartKey, defaultVariant, findVariant, storeQty, variantImage, variantPrice } from "@/lib/variants";
import type { Order } from "@/lib/types";
import { OrderForm } from "./bag";
import { ProductGrid } from "./product-card";
import { LeadForm } from "./lead-form";
import { StoreCard, useNow } from "./store-bits";
import { useShop } from "./shell";

function PageIntro({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-5 md:mb-8">
      <h1 className="shop-display text-[26px] leading-tight text-[#111111] md:text-5xl">{title}</h1>
      {text && <p className="mt-2 text-[13px] text-[#666666] md:text-[14px]">{text}</p>}
    </div>
  );
}

export function CategoryPage({ slug }: { slug: string }) {
  const { products, content } = useShop();
  const tile = content.categories.find((item) => item.id === slug);
  const list = products.filter((product) => product.category === slug).sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-3 py-6 md:px-6 md:py-10">
      <PageIntro title={tile?.name ?? "Kategori"} />
      <ProductGrid products={list} />
    </div></div>
  );
}

export function OffersPage() {
  const { products } = useShop();
  const list = products.filter((product) => product.offer).sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-3 py-6 md:px-6 md:py-10">
      <PageIntro title="Aktuella erbjudanden" />
      <ProductGrid products={list} />
    </div></div>
  );
}

export function NewsPage() {
  const { products } = useShop();
  const list = products.filter((product) => product.news).sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-3 py-6 md:px-6 md:py-10">
      <PageIntro title="Nyheter" />
      <ProductGrid products={list} />
    </div></div>
  );
}

export function SearchPage() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const { products, content } = useShop();
  const needle = normalizeName(q);
  const list = products.filter((product) => {
    const category = content.categories.find((item) => item.id === product.category)?.name ?? "";
    const haystack = normalizeName(`${product.name} ${product.description} ${product.sku} ${category}`);
    return needle.length === 0 || haystack.includes(needle);
  });
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-3 py-6 md:px-6 md:py-10">
      <PageIntro title="Sök" text={q ? `Resultat för “${q}”` : "Skriv ett ord i sökfältet."} />
      <ProductGrid products={q ? list : []} />
    </div></div>
  );
}

export function FavoritesPage() {
  const { products, favorites } = useShop();
  const list = products.filter((product) => favorites.includes(product.id));
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-3 py-6 md:px-6 md:py-10">
      <PageIntro title="Favoriter" />
      <ProductGrid products={list} />
    </div></div>
  );
}

function availability(name: string, qty: number) {
  return qty > 0 ? `I lager ${name}` : `Slut i lager · ${name}`;
}

export function ProductPage({ slug }: { slug: string }) {
  const { products, content, add, cart, toggleFavorite, favorites, openBag } = useShop();
  const product = products.find((item) => item.slug === slug);
  const [qty, setQty] = useState(1);
  const [variantId, setVariantId] = useState("");
  const [stickyBar, setStickyBar] = useState(false);
  const inlineCta = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = inlineCta.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setStickyBar(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    }, { threshold: 0 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [product?.slug]);
  if (!product) return <div className="mx-auto max-w-[1440px] px-4 py-16"><p>Varan finns inte.</p><Link href="/" className="underline">Till startsidan</Link></div>;
  const variants = product.variants ?? [];
  const selectedId = variants.some((variant) => variant.id === variantId) ? variantId : (defaultVariant(product)?.id ?? "");
  const variant = findVariant(product, selectedId);
  const price = variantPrice(product, variant);
  const loved = favorites.includes(product.id);
  const inCart = cart[cartKey(product.id, variant?.id)] ?? 0;
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const sku = variant?.sumupSku || product.sku;
  const soldOut = storeQty(product, "fittja", variant) <= 0 && storeQty(product, "marsta", variant) <= 0;

  function addToBag() {
    if (!product) return;
    add(product.id, qty, variant?.id);
    openBag();
  }

  return (
    <div className={`bg-white md:pb-16 ${stickyBar ? "pb-28" : "pb-8"}`}>
      <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-5 md:grid-cols-[1.5fr_1fr] md:gap-8 md:px-8 md:py-12">
        <div className="bg-[#F7F7F7] p-3 md:sticky md:top-24 md:self-start md:p-6">
          <img src={variantImage(product, variant)} alt={product.name} className="mx-auto aspect-square max-h-[220px] w-full object-contain md:aspect-[4/5] md:max-h-none" />
        </div>
        <div className="md:sticky md:top-24 md:self-start">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">{content.categories.find((item) => item.id === product.category)?.name}</p>
          <h1 className="shop-display mt-2 text-[22px] leading-tight text-[#111111] md:text-5xl">{product.name}</h1>
          <p className="mt-3 text-[13px] font-medium text-[#111111] md:mt-4 md:text-[15px]">
            {!variant && product.salePrice != null && product.salePrice < product.price && <span className="mr-2 font-normal text-[#666666] line-through">{sek(product.price)}</span>}
            {sek(price)}
            {badgeFor(product) && <span className="ml-2 text-[11px] uppercase tracking-[0.12em]">{badgeFor(product)}</span>}
          </p>
          {variants.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Storlek">
              {variants.map((item) => {
                const on = item.id === selectedId;
                return (
                  <button key={item.id} type="button" role="radio" aria-checked={on} className={`h-11 min-w-16 border px-4 text-[12px] ${on ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white text-[#111111]"}`} onClick={() => setVariantId(item.id)}>
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
          {sku && <p className="mt-3 text-[12px] text-[#666666]">SKU {sku}</p>}
          <ul className="mt-4 space-y-1 text-[13px]">
            <li className={storeQty(product, "fittja", variant) > 0 ? "text-[#111111]" : "text-[#666666]"}>{availability("Fittja", storeQty(product, "fittja", variant))}</li>
            <li className={storeQty(product, "marsta", variant) > 0 ? "text-[#111111]" : "text-[#666666]"}>{availability("Märsta", storeQty(product, "marsta", variant))}</li>
          </ul>
          <button ref={inlineCta} type="button" className="mt-5 h-12 w-full bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white md:hidden" onClick={addToBag}>
            Lägg i varukorg
          </button>
          <div className="mt-6 hidden items-center gap-3 md:flex">
            <div className="flex items-center border border-[#E5E5E5]">
              <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Minska antal" onClick={() => setQty((value) => Math.max(1, value - 1))}><Minus strokeWidth={1.25} /></button>
              <span className="w-8 text-center text-[13px]">{qty}</span>
              <button type="button" className="grid h-12 w-12 place-items-center" aria-label="Öka antal" onClick={() => setQty((value) => Math.min(99, value + 1))}><Plus strokeWidth={1.25} /></button>
            </div>
            <button type="button" className="grid h-12 w-12 place-items-center border border-[#E5E5E5]" aria-label="Favorit" aria-pressed={loved} onClick={() => toggleFavorite(product.id)}>
              <Heart className={loved ? "fill-[#111111]" : ""} strokeWidth={1.25} />
            </button>
          </div>
          <button type="button" className="mt-3 hidden h-12 w-full bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white md:block" onClick={addToBag}>
            Lägg i varukorg{inCart ? ` (${inCart})` : ""}
          </button>
          <div className="mt-2 hidden gap-2 md:flex">
            <button type="button" className="h-12 flex-1 border border-[#111111] text-[11px] font-medium uppercase tracking-[0.14em]" onClick={addToBag}>Beställ via WhatsApp</button>
            <button type="button" className="h-12 flex-1 border border-[#111111] text-[11px] font-medium uppercase tracking-[0.14em]" onClick={addToBag}>Beställ via SMS</button>
          </div>
          <p className="mt-3 hidden text-[12px] text-[#666666] md:block">Du betalar inte här. Butiken skickar en betalningslänk.</p>
          <details className="mt-6 border-t border-[#E5E5E5] py-4">
            <summary className="cursor-pointer text-[11px] font-medium uppercase tracking-[0.14em]">Beskrivning</summary>
            <p className="mt-3 text-[14px] leading-7 text-[#666666]">{product.description}</p>
          </details>
          {soldOut && (
            <div className="mt-2 border border-[#E5E5E5] p-4">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.16em]">Saknar du en vara?</h2>
              <p className="mt-2 text-[13px] text-[#666666]">{product.name} är slut just nu. Lämna mobil eller e-post så hör vi av oss när den kommer in.</p>
              <div className="mt-4">
                <LeadForm
                  source="product-request"
                  noteRequired
                  defaultNote={product.name}
                  submitLabel="Meddela mig"
                  success="Tack! Vi hör av oss när varan finns igen."
                />
              </div>
            </div>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <div className="mx-auto max-w-[1440px] px-4 md:px-6">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.18em]">Mer från våra hyllor</h2>
          <div className="mt-6"><ProductGrid products={related} /></div>
        </div>
      )}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E5E5] bg-white p-3 transition-transform duration-300 md:hidden ${stickyBar ? "translate-y-0" : "translate-y-full"}`}>
        <div className="flex items-center gap-2">
          <button type="button" className="grid h-12 w-12 place-items-center border border-[#E5E5E5]" aria-label="Favorit" onClick={() => toggleFavorite(product.id)}>
            <Heart className={`h-5 w-5 ${loved ? "fill-[#111111]" : ""}`} strokeWidth={1.25} />
          </button>
          <button type="button" className="h-12 flex-1 bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white" onClick={addToBag}>Lägg i varukorg · {sek(price)}</button>
        </div>
      </div>
    </div>
  );
}

export function CartPage() {
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 md:py-10">
      <PageIntro title="Beställning" text="Du betalar inte här. Vi skickar en betalningslänk när vi har sett ordern." />
      <OrderForm />
    </div></div>
  );
}

export function CheckoutPage() {
  return <CartPage />;
}

export function StoresPage() {
  const { content } = useShop();
  const now = useNow();
  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 md:py-10">
      <PageIntro title="Hitta oss" text="Fittja och Märsta. Öppettider, adress och vägbeskrivning." />
      <div className="grid gap-4 md:grid-cols-2">
        {content.stores.map((store) => (
          <StoreCard key={store.id} store={store} now={now} />
        ))}
      </div>
    </div></div>
  );
}

export function AccountPage() {
  const { content, products, favorites, account, accountReady, googleConfigured, signInAccount, signOutAccount } = useShop();
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      setLocalOrders(JSON.parse(localStorage.getItem("afrocorner-my-orders") || "[]") as Order[]);
    } catch {
      setLocalOrders([]);
    }
  }, [account?.customer.uid]);
  const saved = account
    ? [...account.orders, ...localOrders.filter((order) => !account.orders.some((item) => item.id === order.id))]
    : localOrders;
  const loved = products.filter((product) => favorites.includes(product.id));

  async function signIn() {
    setBusy(true);
    setError("");
    try {
      await signInAccount();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kunde inte logga in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white"><div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 md:py-10">
      <PageIntro title="Konto" text="Favoriter, rabatter och tidigare beställningar." />
      {!accountReady && <p className="text-[#666666]">Hämtar kontot…</p>}
      {accountReady && !account && (
        <div className="max-w-md border border-[#E5E5E5] bg-white p-6">
          <p className="text-[14px] text-[#666666]">Logga in med Google för att spara favoriter och se rabatter. Det här är inte butikens admin.</p>
          {googleConfigured ? (
            <button type="button" disabled={busy} className="shop-btn mt-5 h-12 w-full disabled:opacity-50" onClick={signIn}>Logga in med Google</button>
          ) : (
            <p className="mt-4 text-[13px] text-[#666666]">Google-inloggning är inte påslagen i den här förhandsvisningen.</p>
          )}
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </div>
      )}
      {account && (
        <div className="max-w-md border border-[#E5E5E5] bg-white p-6">
          <p className="shop-display text-3xl text-[#111111]">{account.customer.name}</p>
          <p className="text-[13px] text-[#666666]">{account.customer.email}</p>
          <button type="button" className="mt-4 text-sm underline" onClick={() => signOutAccount()}>Logga ut</button>
        </div>
      )}
      {account && (
        <section className="mt-10">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.16em]">Dina erbjudanden</h2>
          {account.offers.length === 0 && <p className="mt-2 text-[13px] text-[#666666]">Inga aktiva rabatter just nu.</p>}
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {account.offers.map((offer) => (
              <li key={offer.id} className="border border-[#E5E5E5] bg-white px-4 py-4 text-[13px]">{offerSummary(offer)}</li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-10">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.16em]">Favoriter</h2>
        <div className="mt-5">
          {loved.length === 0 ? <p className="text-[13px] text-[#666666]">Inga sparade favoriter ännu.</p> : <ProductGrid products={loved} />}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.16em]">Beställningar</h2>
        <ul className="mt-4 space-y-3">
          {saved.length === 0 && <li className="text-[13px] text-[#666666]">Inga sparade beställningar ännu.</li>}
          {saved.map((order) => (
            <li key={order.id} className="border border-[#E5E5E5] bg-white p-4">
              <p className="text-[13px] font-medium">{order.number}</p>
              <p className="text-[13px] text-[#666666]">{sek(order.total)} · {order.fulfilment === "pickup" ? "Hämta i butik" : "Hemleverans"}{order.discount ? ` · ${order.discount.title}` : ""}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-10 text-[13px] text-[#666666]">Kundtjänst {content.ownerPhone}</p>
    </div></div>
  );
}
