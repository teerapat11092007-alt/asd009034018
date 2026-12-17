"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, fallbackProducts, type Product } from "@/lib/products";
import { StorePanels } from "@/app/store-panels";
import { supabase } from "@/lib/supabase";

const money = (value: number) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(value);

function Icon({ name, size = 21 }: { name: "search" | "heart" | "bag" | "user" | "menu" | "close"; size?: number }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  const [panel, setPanel] = useState<"cart" | "favorites" | "account" | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api/products`).then((res) => res.json()).then((data) => {
      if (Array.isArray(data.products)) setProducts(data.products);
    }).catch(() => undefined);
    try {
      setFavorites(JSON.parse(localStorage.getItem("lumiere-favorites") || "[]"));
      setCart(JSON.parse(localStorage.getItem("lumiere-cart") || "[]"));
    } catch { /* Ignore invalid browser storage and use an empty collection. */ }
  }, []);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "ทั้งหมด" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [products, activeCategory, query]);

  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("lumiere-favorites", JSON.stringify(next));
    const client = supabase;
    if (client) void client.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      const query = next.includes(id)
        ? client.from("favorites").upsert({ user_id: data.user.id, product_id: id }, { onConflict: "user_id,product_id" })
        : client.from("favorites").delete().eq("user_id", data.user.id).eq("product_id", id);
      void query;
    });
    setToast(next.includes(id) ? "บันทึกในรายการโปรดแล้ว" : "นำออกจากรายการโปรดแล้ว");
    window.setTimeout(() => setToast(""), 2200);
  }

  function addToCart(product: Product) {
    const quantity = cart.filter((item) => item === product.id).length;
    if (quantity >= Math.min(20, product.stock_quantity ?? 20)) {
      setToast(product.stock_quantity === 0 ? "สินค้าหมดชั่วคราว" : "เพิ่มได้สูงสุด 20 ชิ้นต่อรายการ");
      window.setTimeout(() => setToast(""), 2200);
      return;
    }
    const next = [...cart, product.id];
    setCart(next);
    localStorage.setItem("lumiere-cart", JSON.stringify(next));
    setToast(`เพิ่ม ${product.name} ลงในถุงแล้ว`);
    window.setTimeout(() => setToast(""), 2200);
  }

  return <main>
    <div className="announcement">จัดส่งฟรีเมื่อช้อปครบ ฿1,500 <span>·</span> สมาชิก LUMIÈRE รับคะแนนทุกคำสั่งซื้อ</div>
    <header className="site-header">
      <button className="icon-button mobile-menu" aria-label="เปิดเมนู"><Icon name="menu" /></button>
      <a className="wordmark" href="#top" aria-label="LUMIÈRE หน้าแรก">LUMIÈRE<span className="wordmark-dot">.</span></a>
      <nav className="desktop-nav" aria-label="เมนูหลัก"><a href="#shop">สินค้าใหม่</a><a href="#shop">ผู้หญิง</a><a href="#shop">บ้านและไลฟ์สไตล์</a><a href="#story">เรื่องราวของเรา</a></nav>
      <div className="header-actions">
        <button className="icon-button search-desktop" aria-label="ค้นหา" onClick={() => document.getElementById("search-input")?.focus()}><Icon name="search" /></button>
        <button className="icon-button" aria-label="บัญชี" onClick={() => setPanel("account")}><Icon name="user" /></button>
        <button className="icon-button" aria-label={`รายการโปรด ${favorites.length} รายการ`} onClick={() => setPanel("favorites")}><Icon name="heart" />{favorites.length > 0 && <span className="count-badge">{favorites.length}</span>}</button>
        <button className="icon-button bag-button" aria-label={`ถุงช้อปปิง ${cart.length} ชิ้น`} onClick={() => setPanel("cart")}><Icon name="bag" />{cart.length > 0 && <span className="count-badge">{cart.length}</span>}</button>
      </div>
    </header>

    <section className="hero" id="top">
      <div className="hero-copy"><p className="eyebrow">THE EVERYDAY EDIT · 2026</p><h1>ช่วงเวลาดี ๆ<br/><em>เริ่มจากสิ่งที่เลือก</em></h1><p className="hero-description">คัดสรรดีไซน์เหนือกาลเวลา ให้ทุกวันธรรมดา<br className="desktop-break"/>มีรายละเอียดที่พิเศษขึ้น</p><a className="primary-button" href="#shop">เลือกชมคอลเลกชัน <span>↗</span></a></div>
      <div className="hero-image" role="img" aria-label="ไลฟ์สไตล์อบอุ่น แสงแดดและดอกไม้"><div className="hero-image-label"><span>01 / 04</span><span>Quiet moments, beautifully made.</span></div></div>
      <div className="hero-index"><span className="index-active"></span><span></span><span></span><span></span></div>
    </section>

    <section className="category-strip" aria-label="เลือกหมวดสินค้า">
      <a href="#shop" className="category-item"><span className="category-visual category-fashion">✳</span><span>แฟชั่น</span></a>
      <a href="#shop" className="category-item"><span className="category-visual category-home">⌂</span><span>บ้านและไลฟ์สไตล์</span></a>
      <a href="#shop" className="category-item"><span className="category-visual category-tech">◉</span><span>เทคโนโลยี</span></a>
      <a href="#shop" className="category-item"><span className="category-visual category-gift">♧</span><span>ของขวัญ</span></a>
    </section>

    <section className="shop-section" id="shop">
      <div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>ค้นพบสิ่งที่ใช่</h2></div><a className="text-link" href="#shop">ดูทั้งหมด <span>↗</span></a></div>
      <div className="shop-controls">
        <div className="category-tabs" role="tablist" aria-label="ตัวกรองหมวดสินค้า">{categories.map((category) => <button key={category} role="tab" aria-selected={activeCategory === category} className={activeCategory === category ? "tab active" : "tab"} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
        <label className={`search-field ${mobileSearch ? "search-visible" : ""}`}><Icon name="search" size={18}/><input id="search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหาสินค้า..." aria-label="ค้นหาสินค้า"/><button type="button" className="search-close" aria-label="ปิดค้นหา" onClick={() => { setQuery(""); setMobileSearch(false); }}><Icon name="close" size={16}/></button></label>
        <button className="mobile-search-trigger icon-button" aria-label="ค้นหาสินค้า" onClick={() => setMobileSearch(!mobileSearch)}><Icon name="search"/></button>
      </div>

      {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product, index) => <article className="product-card" key={product.id}>
        <div className="product-image-wrap" style={{ backgroundColor: product.color || "#f1f0ed" }}>
          <img src={product.image_url} alt={product.name} className="product-image" loading={index > 3 ? "lazy" : "eager"}/>
          {product.badge && <span className={product.badge.toLowerCase().includes("ลด") ? "product-badge sale-badge" : "product-badge"}>{product.badge}</span>}
          <button className={`favorite-button ${favorites.includes(product.id) ? "is-favorite" : ""}`} aria-label={favorites.includes(product.id) ? "นำออกจากรายการโปรด" : "เพิ่มในรายการโปรด"} aria-pressed={favorites.includes(product.id)} onClick={() => toggleFavorite(product.id)}><Icon name="heart" size={19}/></button>
          <button className="quick-add" disabled={product.stock_quantity === 0} onClick={() => addToCart(product)}><span>{product.stock_quantity === 0 ? "สินค้าหมด" : "เพิ่มลงถุง"}</span><span>{product.stock_quantity === 0 ? "—" : "＋"}</span></button>
        </div>
        <div className="product-info"><p className="product-category">{product.category}</p><h3>{product.name}</h3><div className="price-row"><span className="price">{money(product.price)}</span>{product.compare_at_price && <span className="old-price">{money(product.compare_at_price)}</span>}</div></div>
      </article>)}</div> : <div className="empty-state"><span>⌕</span><h3>ไม่พบสินค้าที่ค้นหา</h3><p>ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น</p></div>}
      <div className="show-more-wrap"><button className="outline-button" onClick={() => { setActiveCategory("ทั้งหมด"); setQuery(""); }}>เลือกดูสินค้าทั้งหมด <span>↗</span></button></div>
    </section>

    <section className="editorial" id="story"><div className="editorial-image"></div><div className="editorial-copy"><p className="eyebrow">A LITTLE MORE MEANINGFUL</p><h2>สิ่งของที่ดี<br/>ทำให้วันธรรมดา<br/><em>น่าจดจำ</em></h2><p>เราเชื่อในการเลือกสิ่งที่มีความหมาย ดีไซน์ที่อยู่กับเราได้นาน และคุณภาพที่สัมผัสได้ในทุกวัน</p><a className="text-link" href="#shop">รู้จัก LUMIÈRE <span>↗</span></a></div></section>

    <footer className="site-footer"><a className="wordmark footer-wordmark" href="#top">LUMIÈRE<span className="wordmark-dot">.</span></a><p>สิ่งที่เลือก บอกเล่าเรื่องราวของคุณ</p><div className="footer-bottom"><span>© 2026 LUMIÈRE. All rights reserved.</span><span>จัดส่งฟรี · ชำระเงินปลอดภัย · ดูแลโดย Concierge</span></div></footer>
    <StorePanels panel={panel} onClose={() => setPanel(null)} onOpenAccount={() => setPanel("account")} products={products} cart={cart} setCart={setCart} favorites={favorites} setFavorites={setFavorites} notify={(message) => { setPanel(null); setToast(message); window.setTimeout(() => setToast(""), 2600); }} />
    {toast && <div className="toast" role="status">{toast}<button aria-label="ปิด" onClick={() => setToast("")}><Icon name="close" size={16}/></button></div>}
  </main>;
}
