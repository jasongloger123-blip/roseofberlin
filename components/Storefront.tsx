"use client";
import { Price, CurrencySelector } from "./Currency";

import { useEffect, useState } from "react";
import { addToCart, useCart } from "../lib/cart";
import { christmasOfferAvailable } from "../lib/orders/domain";
import { productKeys, products, productUrl, type ProductKey, type ShopLanguage } from "../lib/storefront";

export function useShopLanguage(initialLanguage: ShopLanguage = "de") {
  const [language, setLanguage] = useState<ShopLanguage>(initialLanguage);
  useEffect(() => { const next = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "de"; setLanguage(next); document.documentElement.lang = next; }, []);
  return [language, setLanguage] as const;
}
export function useGiftAvailable() {
  const [available, setAvailable] = useState(true);
  useEffect(() => { const update = () => setAvailable(christmasOfferAvailable()); update(); const timer = setInterval(update, 60000); return () => clearInterval(timer); }, []);
  return available;
}
export function ShopHeader({ language }: { language: ShopLanguage; toggle: () => void }) {
  const cart = useCart();
  return <header className="shop-header"><a className="brand-logo" href={`/?lang=${language}`} aria-label="Rose of Berlin by Selesitina · Home"><img src="/rose-of-berlin-logo.svg" alt="" width={42} height={50} /><span className="brand-lettering"><span>Rose of Berlin</span><small>by Selesitina</small></span></a><nav aria-label={language === "de" ? "Shop-Navigation" : "Shop navigation"}><a href={`/?lang=${language}#handwerk`}>{language === "de" ? "Handwerk" : "Craft"}</a></nav><div className="header-tools"><CurrencySelector language={language} /><a className="shop-language" href={language === "de" ? "?lang=en" : "?lang=de"} hrefLang={language === "de" ? "en" : "de"} aria-label={language === "de" ? "Switch to English" : "Auf Deutsch wechseln"}>{language === "de" ? "EN" : "DE"}</a><a className="header-cta cart-link" href={`/warenkorb?lang=${language}`} aria-label={`${language === "de" ? "Warenkorb" : "Cart"}: ${cart.count}`}><svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V5a4 4 0 0 1 8 0v3"/></svg><span>{language === "de" ? "Warenkorb" : "Cart"}</span><b>{cart.count}</b></a></div></header>;
}
export function ShopFooter({ language }: { language: ShopLanguage }) { return <footer className="shop-footer"><a className="wordmark" href="/">Rose of Berlin</a><p>{language === "de" ? "Von Hand gefertigt. Von Selesitina." : "Made by hand. By Selesitina."}</p><div className="footer-links"><a href={`/shop?lang=${language}`}>{language === "de" ? "Alle Produkte" : "All products"}</a><a href={productUrl("parfum", language)}>{language === "de" ? "Rosenparfum" : "Rose perfume"}</a><a href={productUrl("kalosipani", language)}>Kalosipani</a><a href={productUrl("siale", language)}>Siale</a><a href={productUrl("oil", language)}>{language === "de" ? "Körperöl" : "Body oil"}</a><a href={productUrl("tea", language)}>Bio-Rosentee</a><a href="/impressum">{language === "de" ? "Impressum" : "Legal notice"}</a><a href="/datenschutz">{language === "de" ? "Datenschutz" : "Privacy"}</a></div></footer>; }
export function ProductTile({ productKey, language, compact = false }: { productKey: ProductKey; language: ShopLanguage; compact?: boolean }) {
  const p = products[productKey];
  const available = p.options.filter(option => !option.soldOut);
  const soldOut = p.options.filter(option => option.soldOut);
  return <article className="shop-tile"><a className="shop-tile-image" href={productUrl(productKey, language)} aria-label={`${p.name} · ${p.category[language]}`}><img src={p.image} alt={`${p.name} · ${p.category[language]}`} width={1122} height={1402} loading={compact ? "eager" : "lazy"} /></a><div className="shop-tile-copy"><p className="eyebrow">{p.category[language]}</p><h2><a href={productUrl(productKey, language)}>{p.name}</a></h2>{compact ? null : <p>{p.description[language]}</p>}{soldOut.length > 0 && <span className="tile-stock">{soldOut.map(option => option.size.replace(" ", "\u00a0")).join(" · ")} {language === "de" ? "ausverkauft" : "sold out"}</span>}<div className="shop-tile-bottom"><strong>{available.length > 1 ? (language === "de" ? "Ab " : "From ") : ""}<Price amount={available[0].price} language={language} /></strong><a className="text-link" href={productUrl(productKey, language)}>{language === "de" ? "Entdecken" : "Discover"} →</a></div></div></article>;
}
export function ShopCatalog({ initialLanguage = "de" }: { initialLanguage?: ShopLanguage }) {
  const [language, setLanguage] = useShopLanguage(initialLanguage);
  const available = useGiftAvailable();
  return (
    <main className="storefront" lang={language}>
      <ShopHeader language={language} toggle={() => setLanguage(language === "de" ? "en" : "de")} />
      <section className="shop-catalog" aria-labelledby="catalog-title">
        <h1 id="catalog-title">{language === "de" ? "Die Kollektion" : "The collection"}</h1>
        <div className="catalog-grid">
          {productKeys.filter(key => key !== "christmas" || available).map(key => (
            <ProductTile key={key} productKey={key} language={language} compact />
          ))}
        </div>
      </section>
      <p className="shop-purchase-note">{language === "de" ? "Alle Preise zuzüglich Versand. Du erhältst zunächst eine unverbindliche Bestätigung. Verfügbarkeit, Versand und Zahlung stimmt Selesitina persönlich mit dir ab." : "All prices exclude shipping. Your enquiry is non-binding. Selesitina personally confirms availability, shipping and payment details."}</p>
      <ShopFooter language={language} />
    </main>
  );
}
export function ProductDetail({ productKey, initialLanguage = "de", initialSize }: { productKey: ProductKey; initialLanguage?: ShopLanguage; initialSize?: string }) {
  const [language, setLanguage] = useShopLanguage(initialLanguage);
  const [sizeIndex, setSizeIndex] = useState(() => {
    const options = products[productKey].options;
    const requested = options.findIndex(option => option.size === initialSize && !option.soldOut);
    return requested >= 0 ? requested : options.findIndex(option => !option.soldOut);
  });
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(1);
  const [notice, setNotice] = useState<"added" | "limit" | "expired" | null>(null);
  const giftAvailable = useGiftAvailable();
  const p = products[productKey];
  const selected = p.options[sizeIndex];
  const available = productKey !== "christmas" || giftAvailable;
  const [cartAdds, setCartAdds] = useState(0);
  useEffect(() => {
    if (!cartAdds || notice !== "added") return;
    const timeout = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [cartAdds, notice]);
  const gallery = productKey === "christmas" ? [1,2,3].map(number=>`/christmas-studio-${number}.webp`) : productKey === "tea" ? [p.image,"/rose-tea-original-1.webp","/rose-tea-original-2.webp"] : productKey === "redRoseSet" ? [p.image, "/red-rose-set-2.webp"] : [p.image];
  const image = gallery[photo - 1] ?? p.image;
  return <main className="storefront" lang={language}><ShopHeader language={language} toggle={() => setLanguage(language === "de" ? "en" : "de")} /><div className="product-breadcrumb"><a href={`/shop?lang=${language}`}>Shop</a><span>/</span><span>{p.category[language]}</span></div><section className="product-detail"><div className="detail-gallery"><img className="detail-main" style={productKey === "tea" ? {objectFit:"contain"} : undefined} fetchPriority="high" src={image} alt={`${p.name} · ${p.category[language]}`} width={1122} height={1402} />{gallery.length > 1 ? <div className="gift-thumbnails" aria-label={language === "de" ? "Produktfotos" : "Product photos"}>{gallery.map((source,index) => { const number=index+1; return <button type="button" key={number} aria-pressed={photo === number} aria-label={`${language === "de" ? "Foto" : "Photo"} ${number}`} onClick={() => setPhoto(number)}><img src={source} alt="" loading="lazy" /></button>; })}</div> : null}</div><div className="detail-copy"><p className="eyebrow">{p.category[language]}</p>{productKey === "tea" ? <p className="product-origin">Made in Germany · {language === "de" ? "Von Hand hergestellt" : "Handmade"}</p> : null}<h1>{p.name}</h1><p className="detail-description">{p.description[language]}</p><p className="detail-price" aria-live="polite"><Price amount={selected.price} language={language} /><small>{productKey === "tea" ? (language === "de" ? "pro Packung mit 10 Teebeuteln · zzgl. Versand" : "per pack of 10 tea bags · plus shipping") : (language === "de" ? "pro Stück · zzgl. Versand" : "per item · plus shipping")}</small></p><fieldset className="detail-sizes"><legend>{productKey === "tea" ? (language === "de" ? "Packungsinhalt" : "Pack size") : (language === "de" ? "Größe auswählen" : "Choose a size")}</legend><div className="choice-grid sizes">{p.options.map((item,index) => <label key={item.size} className={`choice ${item.soldOut ? "sold-out" : sizeIndex === index ? "active" : ""}`}><input type="radio" name="detail-size" disabled={item.soldOut} value={item.size} checked={sizeIndex === index} onChange={() => { setSizeIndex(index); setNotice(null); }} /><span>{item.size}<small>{item.soldOut ? (language === "de" ? "Ausverkauft" : "Sold out") : <Price amount={item.price} language={language} />}</small></span></label>)}</div></fieldset><label className="field detail-quantity">{language === "de" ? "Menge" : "Quantity"}<select value={quantity} onChange={event => { setQuantity(Number(event.target.value)); setNotice(null); }}>{[1,2,3,4,5].map(number => <option value={number} key={number}>{number}</option>)}</select></label><div className="detail-subtotal" aria-live="polite"><span>{language === "de" ? "Deine Auswahl" : "Your selection"}: {quantity} × {selected.size}</span><strong><Price amount={selected.price * quantity} language={language} /></strong></div>{available ? <button type="button" className="button primary detail-cta" onClick={() => { const result = addToCart({ product: productKey, size: selected.size, quantity }); setNotice(result); if (result === "added") setCartAdds(count => count + 1); }}>{language === "de" ? "In den Warenkorb" : "Add to cart"} +</button> : <p className="detail-expired">{language === "de" ? "Dieses Weihnachtsangebot ist beendet." : "This Christmas offer has ended."}</p>}<div key={cartAdds} className={`cart-feedback${notice === "added" ? " cart-added-toast" : ""}`} role="status">{notice === "added" ? <><span>{language === "de" ? "Im Warenkorb hinzugefügt." : "Added to your cart."} {quantity} × {p.name} · {selected.size}</span><a href={`/warenkorb?lang=${language}`}>{language === "de" ? "Zum Warenkorb →" : "View cart →"}</a></> : notice === "limit" ? (language === "de" ? "Maximal 5 Stück je Produkt und Größe. Menge im Warenkorb anpassen." : "Maximum 5 per product and size. Adjust quantities in your cart.") : notice === "expired" ? (language === "de" ? "Dieses Angebot ist beendet." : "This offer has ended.") : null}</div><p className="detail-nonbinding">{language === "de" ? "Erst auswählen. Im Warenkorb alles gemeinsam prüfen." : "Choose your favourites. Review everything together in your cart."}</p><details open><summary>{language === "de" ? "Über das Produkt" : "About this product"}</summary><p>{p.detail[language]}</p></details><details><summary>{language === "de" ? "Bestellung & Versand" : "Ordering & shipping"}</summary><p>{language === "de" ? "Nach deiner Anfrage erhältst du eine Bestätigung per E-Mail. Selesitina prüft die Verfügbarkeit und Versandkosten und sendet anschließend die Zahlungsanforderung. Es wird keine Mehrwertsteuer berechnet. Mögliche Einfuhrabgaben und Zahlungsgebühren trägt der Kunde." : "After your enquiry, you receive an email confirmation. Selesitina checks availability and shipping costs before sending your payment request. No VAT is charged. Any import duties or payment fees are paid by the customer."}</p></details></div></section><section className="shop-related"><div className="shop-related-heading"><p className="eyebrow">Rose of Berlin</p><h2>{language === "de" ? "Auch für dich" : "More to discover"}</h2></div><div className="shop-grid related-grid">{productKeys.filter(key => key !== productKey && (key !== "christmas" || giftAvailable)).map(key => <ProductTile key={key} productKey={key} language={language} />)}</div></section><ShopFooter language={language} /></main>;
}
