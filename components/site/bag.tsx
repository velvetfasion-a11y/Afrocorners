"use client";

import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { sek, toE164 } from "@/lib/format";
import { buildOrderMessage, smsUrl, whatsappUrl } from "@/lib/orders";
import type { Order, Product, StoreId } from "@/lib/types";
import { findVariant, hasVariants, parseCartKey, variantImage, variantPrice, variantTitle } from "@/lib/variants";
import { useShop } from "./shell";
import { StoreLines } from "./store-bits";

export function cartLines(products: Product[], cart: Record<string, number>) {
  return Object.entries(cart).flatMap(([key, qty]) => {
    const parsed = parseCartKey(key);
    const product = products.find((item) => item.id === parsed.productId);
    if (!product || qty <= 0) return [];
    const variant = findVariant(product, parsed.variantId);
    if (hasVariants(product) && !variant) return [];
    return [{ key, product, variant, qty, price: variantPrice(product, variant) }];
  });
}

async function imageFiles(order: Order): Promise<File[]> {
  const files: File[] = [];
  for (const [index, item] of order.items.entries()) {
    const url = item.image.startsWith("http") ? item.image : item.image.startsWith("/") ? item.image : "";
    if (!url) continue;
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      const blob = await response.blob();
      files.push(new File([blob], `vara-${index + 1}.jpg`, { type: blob.type || "image/jpeg" }));
    } catch {
      /* links remain in the text */
    }
  }
  return files;
}

export function OrderForm({ compact = false }: { compact?: boolean }) {
  const { products, cart, content, setQty, clearCart, quote, account, refreshAccount } = useShop();
  const lines = cartLines(products, cart);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("pickup");
  const [storeId, setStoreId] = useState<StoreId>("fittja");
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", postalCode: "", city: "" });
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const deal = quote(subtotal);
  const total = subtotal - (deal?.discount ?? 0);

  useEffect(() => {
    if (!account?.customer.name) return;
    setCustomer((current) => current.name ? current : { ...current, name: account.customer.name });
  }, [account]);

  const message = useMemo(() => {
    if (!order) return "";
    return buildOrderMessage({
      template: content.messageTemplate,
      order,
      origin: typeof window === "undefined" ? "" : window.location.origin,
      stores: content.stores,
      freeShippingThreshold: content.freeShippingThreshold,
    });
  }, [order, content]);

  async function ensureOrder() {
    if (order) return order;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (account) headers.Authorization = `Bearer ${await account.getIdToken()}`;
    const response = await fetch("/api/orders", {
      method: "POST",
      headers,
      body: JSON.stringify({
        items: lines.map((line) => ({ productId: line.product.id, variantId: line.variant?.id, qty: line.qty })),
        fulfilment,
        pickupStoreId: storeId,
        customer,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Kunde inte spara ordern.");
    const saved = data.order as Order;
    const mine = JSON.parse(localStorage.getItem("afrocorner-my-orders") || "[]") as Order[];
    localStorage.setItem("afrocorner-my-orders", JSON.stringify([saved, ...mine].slice(0, 20)));
    setOrder(saved);
    clearCart();
    await refreshAccount();
    return saved;
  }

  async function send(channel: "whatsapp" | "sms") {
    setError("");
    setNote("");
    if (lines.length === 0 && !order) {
      setError("Beställningen är tom.");
      return;
    }
    setBusy(true);
    try {
      const saved = await ensureOrder();
      const text = buildOrderMessage({
        template: content.messageTemplate,
        order: saved,
        origin: window.location.origin,
        stores: content.stores,
        freeShippingThreshold: content.freeShippingThreshold,
      });
      const phone = toE164(content.ownerPhone);
      if (channel === "whatsapp") {
        const files = await imageFiles(saved);
        if (files.length && navigator.canShare?.({ files })) {
          try {
            await navigator.share({ files, text, title: `AfroCorner ${saved.number}` });
            setNote("Delningen öppnades med bilderna. Skicka meddelandet till butiken.");
            return;
          } catch (shareError) {
            if (shareError instanceof DOMException && shareError.name === "AbortError") {
              setNote("Delningen avbröts. Tryck på WhatsApp igen för att öppna ett meddelande med bildlänkar.");
              return;
            }
          }
        }
        window.open(whatsappUrl(phone, text), "_blank", "noopener,noreferrer");
      } else {
        window.location.href = smsUrl(phone, text);
      }
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Något gick fel.");
    } finally {
      setBusy(false);
    }
  }

  if (lines.length === 0 && !order) {
    return (
      <div className="py-10 text-center">
        <p className="text-[13px] text-[#666666]">Beställningen är tom.</p>
        <Link href="/#sortiment" className="mt-4 inline-flex h-11 items-center bg-[#111111] px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-white">Till sortimentet</Link>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-5" : "grid gap-8 lg:grid-cols-[1fr_22rem]"}>
      <div>
        {!order && (
          <ul className="space-y-3">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-3 border border-[#E5E5E5] bg-white p-3">
                <img src={variantImage(line.product, line.variant)} alt="" className="h-20 w-20 bg-[#F7F7F7] object-contain" />
                <div className="min-w-0 flex-1">
                  <Link href={`/produkt/${line.product.slug}`} className="text-[13px]">{variantTitle(line.product, line.variant)}</Link>
                  <p className="text-[13px] text-[#666666]">{sek(line.price)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" className="grid h-10 w-10 place-items-center border border-[#E5E5E5]" aria-label="Minska" onClick={() => setQty(line.product.id, line.qty - 1, line.variant?.id)}><Minus className="h-4 w-4" strokeWidth={1.25} /></button>
                    <span className="w-5 text-center text-sm">{line.qty}</span>
                    <button type="button" className="grid h-10 w-10 place-items-center border border-[#E5E5E5]" aria-label="Öka" onClick={() => setQty(line.product.id, line.qty + 1, line.variant?.id)}><Plus className="h-4 w-4" strokeWidth={1.25} /></button>
                    <button type="button" className="ml-auto inline-flex min-h-[40px] items-center text-[11px] uppercase tracking-[0.12em] text-[#666666]" onClick={() => setQty(line.product.id, 0, line.variant?.id)}>Ta bort</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        {order && (
          <div className="border border-[#E5E5E5] bg-white p-4">
            <p className="text-[13px] font-medium">Order {order.number} är sparad.</p>
            <p className="mt-1 text-[13px] text-[#666666]">Skicka meddelandet till butiken om det inte redan öppnats.</p>
            <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap border border-[#E5E5E5] bg-white p-3 text-[13px]">{message}</pre>
          </div>
        )}
      </div>
      <div className="space-y-4">
        {!order && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={`h-12 border text-[11px] font-medium uppercase tracking-[0.12em] ${fulfilment === "pickup" ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white"}`} onClick={() => setFulfilment("pickup")}>Hämta i butik</button>
              <button type="button" className={`h-12 border text-[11px] font-medium uppercase tracking-[0.12em] ${fulfilment === "delivery" ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white"}`} onClick={() => setFulfilment("delivery")}>Hemleverans</button>
            </div>
            {fulfilment === "pickup" ? (
              <div className="grid gap-2">
                {content.stores.map((store) => (
                  <button type="button" key={store.id} className={`border bg-white p-3 text-left ${storeId === store.id ? "border-[#111111]" : "border-[#E5E5E5]"}`} onClick={() => setStoreId(store.id)}>
                    <StoreLines store={store} compact />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#666666]">Fri frakt över {content.freeShippingThreshold} kr vid hemleverans.</p>
            )}
            <label className="block text-sm font-medium">Namn<input className="shop-field mt-1" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} /></label>
            <label className="block text-sm font-medium">Telefon<input className="shop-field mt-1" inputMode="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} /></label>
            {fulfilment === "delivery" && (
              <>
                <label className="block text-sm font-medium">Adress<input className="shop-field mt-1" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-sm font-medium">Postnummer<input className="shop-field mt-1" value={customer.postalCode} onChange={(event) => setCustomer({ ...customer, postalCode: event.target.value })} /></label>
                  <label className="block text-sm font-medium">Ort<input className="shop-field mt-1" value={customer.city} onChange={(event) => setCustomer({ ...customer, city: event.target.value })} /></label>
                </div>
              </>
            )}
          </>
        )}
        <div className="border border-[#E5E5E5] bg-white p-4">
          {deal && <p className="text-[13px] text-[#111111]">{deal.title}: −{sek(deal.discount)}</p>}
          {!account && <p className="text-[13px] text-[#666666]"><Link href="/konto" className="underline">Logga in</Link> för att se dina rabatter.</p>}
          <p className="mt-1 text-[12px] uppercase tracking-[0.12em] text-[#666666]">Att betala hos butiken</p>
          <p className="mt-1 text-2xl font-medium text-[#111111]">{sek(order?.total ?? total)}</p>
          <p className="mt-2 text-[12px] text-[#666666]">Ingen betalning här. Butiken skickar en länk.</p>
        </div>
        {error && <p className="text-[13px] text-[#111111]">{error}</p>}
        {note && <p className="text-[13px] text-[#111111]">{note}</p>}
        <button type="button" disabled={busy} className="h-12 w-full bg-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-white disabled:opacity-50" onClick={() => send("whatsapp")}>Beställ via WhatsApp</button>
        <button type="button" disabled={busy} className="h-12 w-full border border-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] text-[#111111] disabled:opacity-50" onClick={() => send("sms")}>Beställ via SMS</button>
      </div>
    </div>
  );
}

export function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70]">
      <button type="button" className="absolute inset-0 bg-black/30 backdrop-blur-sm" aria-label="Stäng beställning" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col overflow-hidden bg-white md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(100%,28rem)]">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em]">Varukorg</p>
          <button type="button" className="grid h-11 w-11 place-items-center" aria-label="Stäng" onClick={onClose}><X className="h-5 w-5" strokeWidth={1.25} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-8">
          <OrderForm compact />
        </div>
      </div>
    </div>
  );
}
