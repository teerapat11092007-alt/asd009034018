"use client";

import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import generatePayload from "promptpay-qr";
import QRCode from "qrcode";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/products";

type Panel = "cart" | "favorites" | "account" | null;
type Order = { order_number: string; total: number; status: string; payment_status: string; shipping_carrier: string | null; tracking_number: string | null; created_at: string };
type CheckoutOrder = { created_order_id: string; created_order_number: string; created_total: number };

const money = (value: number) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(value);

export function StorePanels({
  panel, onClose, onOpenAccount, products, cart, setCart, favorites, setFavorites, notify,
}: {
  panel: Panel;
  onClose: () => void;
  onOpenAccount: () => void;
  products: Product[];
  cart: string[];
  setCart: (items: string[]) => void;
  favorites: string[];
  setFavorites: (items: string[]) => void;
  notify: (message: string) => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);
  const [qrImage, setQrImage] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipUploaded, setSlipUploaded] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingDistrict, setShippingDistrict] = useState("");
  const [shippingProvince, setShippingProvince] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !user || panel !== "account") {
      setOrders([]);
      return;
    }
    client.from("orders").select("order_number,total,status,payment_status,shipping_carrier,tracking_number,created_at")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20)
      .then(({ data, error }) => {
        if (error) setOrdersError("โหลดประวัติคำสั่งซื้อไม่สำเร็จ");
        else setOrders(data ?? []);
      });
  }, [panel, user]);

  useEffect(() => {
    if (!user) return;
    setCustomerEmail(user.email ?? "");
    setCustomerName(user.user_metadata?.full_name ?? "");
  }, [user]);

  useEffect(() => {
    const target = process.env.NEXT_PUBLIC_PROMPTPAY_ID;
    if (!checkoutOrder || !target) { setQrImage(""); return; }
    try {
      const payload = generatePayload(target.replace(/[^0-9]/g, ""), { amount: checkoutOrder.created_total });
      QRCode.toDataURL(payload, { width: 280, margin: 2 }).then(setQrImage).catch(() => setCheckoutError("สร้าง QR ไม่สำเร็จ ตรวจสอบค่า PromptPay ID"));
    } catch {
      setCheckoutError("ค่า PromptPay ID ไม่ถูกต้อง กรุณาตรวจสอบการตั้งค่าร้านค้า");
    }
  }, [checkoutOrder]);

  useEffect(() => {
    const client = supabase;
    if (!client || !user) return;
    client.from("favorites").select("product_id").eq("user_id", user.id).then(({ data }) => {
      if (data) {
        const saved = [...new Set([...favorites, ...data.map((row) => row.product_id)])];
        setFavorites(saved);
        localStorage.setItem("lumiere-favorites", JSON.stringify(saved));
        if (saved.length) void client.from("favorites").upsert(saved.map((product_id) => ({ user_id: user.id, product_id })), { onConflict: "user_id,product_id" });
      }
    });
  }, [user, setFavorites]);

  const cartLines = useMemo(() => {
    const counts = new Map<string, number>();
    cart.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
    return [...counts.entries()].map(([id, quantity]) => ({ product: products.find((item) => item.id === id), quantity }))
      .filter((line): line is { product: Product; quantity: number } => Boolean(line.product));
  }, [cart, products]);
  const total = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  function updateQuantity(productId: string, difference: number) {
    const current = cart.filter((id) => id === productId).length;
    const next = cart.filter((id) => id !== productId);
    const stock = products.find((item) => item.id === productId)?.stock_quantity ?? 20;
    const quantity = Math.max(0, Math.min(20, stock, current + difference));
    setCart([...next, ...Array.from({ length: quantity }, () => productId)]);
  }

  function removeFavorite(id: string) {
    const next = favorites.filter((item) => item !== id);
    setFavorites(next);
    localStorage.setItem("lumiere-favorites", JSON.stringify(next));
    if (supabase && user) void supabase.from("favorites").delete().eq("user_id", user.id).eq("product_id", id);
  }

  async function submitAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setAuthError("");
    const result = authMode === "sign-up"
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setAuthError(result.error.message);
    else if (authMode === "sign-up" && !result.data.session) setAuthError("สมัครสำเร็จแล้ว กรุณายืนยันอีเมลจากกล่องจดหมายก่อนเข้าสู่ระบบ");
    else {
      setUser(result.data.user);
      setPassword("");
      notify(authMode === "sign-up" ? "สร้างบัญชีเรียบร้อย" : "เข้าสู่ระบบเรียบร้อย");
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
    else { setUser(null); setOrders([]); }
  }

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) { setPanelAccount(); return; }
    setCheckoutBusy(true);
    setCheckoutError("");
    const items = cartLines.map(({ product, quantity }) => ({ id: product.id, quantity }));
    const { data, error } = await supabase.rpc("create_checkout_order", {
      p_items: items,
      p_customer_name: customerName,
      p_customer_email: customerEmail,
      p_customer_phone: customerPhone,
      p_shipping_address: shippingAddress,
      p_shipping_district: shippingDistrict,
      p_shipping_province: shippingProvince,
      p_shipping_postal_code: shippingPostalCode,
    });
    setCheckoutBusy(false);
    if (error) { setCheckoutError(error.message.includes("Not enough stock") ? "สินค้าในสต็อกไม่เพียงพอ กรุณาปรับจำนวนแล้วลองใหม่" : "สร้างคำสั่งซื้อไม่สำเร็จ ตรวจสอบข้อมูลแล้วลองอีกครั้ง"); return; }
    const created = Array.isArray(data) ? data[0] as CheckoutOrder | undefined : undefined;
    if (!created) { setCheckoutError("ระบบไม่ส่งเลขคำสั่งซื้อกลับมา กรุณาลองอีกครั้ง"); return; }
    setCheckoutOrder(created);
    setCart([]);
    localStorage.setItem("lumiere-cart", JSON.stringify([]));
  }

  function setPanelAccount() {
    setCheckoutOpen(false);
    onOpenAccount();
  }

  async function uploadPaymentSlip() {
    if (!supabase || !user || !checkoutOrder || !slipFile) return;
    if (!slipFile.type.startsWith("image/") || slipFile.size > 5 * 1024 * 1024) {
      setCheckoutError("กรุณาเลือกไฟล์ภาพ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB");
      return;
    }
    setCheckoutBusy(true);
    setCheckoutError("");
    const extension = slipFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${checkoutOrder.created_order_id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("payment-slips").upload(path, slipFile, { contentType: slipFile.type, upsert: false });
    if (uploadError) {
      setCheckoutBusy(false);
      setCheckoutError("อัปโหลดสลิปไม่สำเร็จ กรุณาตรวจสอบประเภทไฟล์หรือเชื่อม Supabase Storage");
      return;
    }
    const { error: recordError } = await supabase.from("payment_slips").insert({ order_id: checkoutOrder.created_order_id, user_id: user.id, storage_path: path });
    setCheckoutBusy(false);
    if (recordError) {
      await supabase.storage.from("payment-slips").remove([path]);
      setCheckoutError("บันทึกสลิปไม่สำเร็จ กรุณาลองอัปโหลดอีกครั้ง");
      return;
    }
    setSlipUploaded(true);
  }

  if (!panel) return null;
  const title = panel === "cart" ? "ถุงช้อปปิง" : panel === "favorites" ? "รายการโปรด" : "บัญชีของฉัน";

  return <div className="store-panel-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="store-panel" role="dialog" aria-modal="true" aria-labelledby="store-panel-title">
      <header className="store-panel-header"><h2 id="store-panel-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="ปิด">×</button></header>

      {panel === "cart" && <div className="store-panel-content">
        {checkoutOrder ? <div className="checkout-result">
          <p className="checkout-success">คำสั่งซื้อ {checkoutOrder.created_order_number} สร้างเรียบร้อย</p>
          <p className="panel-note">ยอดชำระ {money(checkoutOrder.created_total)} · สถานะรอตรวจสอบการชำระเงิน</p>
          {qrImage ? <img className="promptpay-qr" src={qrImage} alt="PromptPay QR code" /> : <p className="form-error">ยังไม่ได้ตั้งค่า NEXT_PUBLIC_PROMPTPAY_ID ใน environment ของเว็บไซต์</p>}
          <p className="panel-note">สแกน QR เพื่อชำระเงิน แล้วแนบสลิปเพื่อให้ร้านตรวจสอบ</p>
          {!slipUploaded ? <div className="slip-upload"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSlipFile(event.target.files?.[0] ?? null)} /><button className="panel-primary-button" disabled={!slipFile || checkoutBusy} onClick={uploadPaymentSlip}>{checkoutBusy ? "กำลังอัปโหลด…" : "ส่งสลิปให้ร้านตรวจสอบ"}</button></div> : <p className="checkout-success">ส่งสลิปแล้ว ร้านจะตรวจสอบและอัปเดตสถานะคำสั่งซื้อ</p>}
          {checkoutError && <p className="form-error">{checkoutError}</p>}
        </div> : cartLines.length === 0 ? <p className="panel-empty">ถุงช้อปปิงของคุณยังว่างอยู่</p> : <>
          <div className="panel-lines">{cartLines.map(({ product, quantity }) => <article className="panel-line" key={product.id}>
            <img src={product.image_url} alt="" />
            <div className="panel-line-details"><strong>{product.name}</strong><span>{money(product.price)}</span><div className="quantity-control">
              <button onClick={() => updateQuantity(product.id, -1)} aria-label={`ลดจำนวน ${product.name}`}>−</button>
              <span>{quantity}</span>
              <button onClick={() => updateQuantity(product.id, 1)} aria-label={`เพิ่มจำนวน ${product.name}`}>+</button>
              <button className="remove-line" onClick={() => updateQuantity(product.id, -quantity)}>นำออก</button>
            </div></div>
          </article>)}</div>
          <div className="panel-total"><span>ยอดรวมสินค้า</span><strong>{money(total)}</strong></div>
          {!checkoutOpen ? <>
            <p className="panel-note">ยังไม่รวมค่าจัดส่ง ระบบจะให้ร้านยืนยันยอดก่อนจัดส่ง</p>
            <button className="panel-primary-button" disabled={!supabase || !process.env.NEXT_PUBLIC_PROMPTPAY_ID} onClick={() => { if (!user) { setPanelAccount(); return; } setCheckoutOpen(true); setCheckoutError(""); }}>{!supabase ? "เชื่อมฐานข้อมูลก่อนสั่งซื้อ" : !process.env.NEXT_PUBLIC_PROMPTPAY_ID ? "ตั้งค่า PromptPay ID ก่อนสั่งซื้อ" : "ดำเนินการสั่งซื้อ"}</button>
          </> : <form className="checkout-form" onSubmit={createOrder}>
            <div className="checkout-form-heading"><h3>ข้อมูลจัดส่ง</h3><button type="button" className="remove-line" onClick={() => setCheckoutOpen(false)}>ย้อนกลับ</button></div>
            <label>ชื่อผู้รับ<input required minLength={2} autoComplete="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></label>
            <label>อีเมล<input required type="email" autoComplete="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></label>
            <label>เบอร์โทรศัพท์<input required type="tel" autoComplete="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></label>
            <label>ที่อยู่<input required minLength={5} autoComplete="street-address" value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} /></label>
            <div className="checkout-form-row"><label>เขต/อำเภอ<input required value={shippingDistrict} onChange={(event) => setShippingDistrict(event.target.value)} /></label><label>จังหวัด<input required value={shippingProvince} onChange={(event) => setShippingProvince(event.target.value)} /></label></div>
            <label>รหัสไปรษณีย์<input required inputMode="numeric" pattern="[0-9]{5}" maxLength={5} autoComplete="postal-code" value={shippingPostalCode} onChange={(event) => setShippingPostalCode(event.target.value)} /></label>
            {checkoutError && <p className="form-error">{checkoutError}</p>}
            <button className="panel-primary-button" disabled={checkoutBusy}>{checkoutBusy ? "กำลังสร้างคำสั่งซื้อ…" : `ยืนยันคำสั่งซื้อ · ${money(total)}`}</button>
          </form>}
        </>}
      </div>}

      {panel === "favorites" && <div className="store-panel-content">
        {favorites.length === 0 ? <p className="panel-empty">ยังไม่มีสินค้าในรายการโปรด</p> : <div className="panel-lines">{favorites.map((id) => {
          const product = products.find((item) => item.id === id);
          if (!product) return null;
          return <article className="panel-line" key={id}><img src={product.image_url} alt="" /><div className="panel-line-details"><strong>{product.name}</strong><span>{money(product.price)}</span><button className="remove-line" onClick={() => removeFavorite(id)}>นำออกจากรายการโปรด</button></div></article>;
        })}</div>}
      </div>}

      {panel === "account" && <div className="store-panel-content account-content">
        {!supabase ? <div className="setup-message"><strong>ยังไม่ได้เชื่อมฐานข้อมูล</strong><p>ตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY หลังสร้าง Supabase project ก่อนเปิดระบบบัญชีลูกค้า</p></div>
          : user ? <>
            <div className="account-summary"><span>เข้าสู่ระบบแล้ว</span><strong>{user.email}</strong><button className="remove-line" onClick={signOut}>ออกจากระบบ</button></div>
            <h3>คำสั่งซื้อของฉัน</h3>
            {ordersError && <p className="form-error">{ordersError}</p>}
            {orders.length === 0 ? <p className="panel-note">ยังไม่มีคำสั่งซื้อ</p> : <div className="order-list">{orders.map((order) => <article className="order-row" key={order.order_number}><div><strong>{order.order_number}</strong><span>{new Date(order.created_at).toLocaleDateString("th-TH")}</span>{order.tracking_number && <span>{order.shipping_carrier}: {order.tracking_number}</span>}</div><div><strong>{money(order.total)}</strong><span>{order.payment_status === "paid" ? "ชำระแล้ว" : order.payment_status === "failed" ? "ยกเลิก/ชำระไม่สำเร็จ" : "รอตรวจสอบการชำระ"}</span><span>{order.status === "pending_payment" ? "รอชำระเงิน" : order.status === "processing" ? "กำลังเตรียมสินค้า" : order.status === "shipped" ? "จัดส่งแล้ว" : order.status === "completed" ? "เสร็จสิ้น" : order.status === "cancelled" ? "ยกเลิก" : order.status}</span></div></article>)}</div>}
          </> : <>
            <p className="panel-note">{authMode === "sign-in" ? "เข้าสู่ระบบเพื่อดูคำสั่งซื้อและจัดการบัญชี" : "สร้างบัญชีเพื่อสั่งซื้อและติดตามสถานะสินค้า"}</p>
            <form className="account-form" onSubmit={submitAuth}>
              {authMode === "sign-up" && <label>ชื่อ-นามสกุล<input required minLength={2} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>}
              <label>อีเมล<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label>รหัสผ่าน<input required type="password" minLength={8} autoComplete={authMode === "sign-in" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
              {authError && <p className="form-error">{authError}</p>}
              <button className="panel-primary-button" disabled={busy}>{busy ? "กำลังดำเนินการ…" : authMode === "sign-in" ? "เข้าสู่ระบบ" : "สร้างบัญชี"}</button>
            </form>
            <button className="panel-switch" onClick={() => { setAuthMode(authMode === "sign-in" ? "sign-up" : "sign-in"); setAuthError(""); }}>{authMode === "sign-in" ? "ยังไม่มีบัญชี? สมัครสมาชิก" : "มีบัญชีแล้ว? เข้าสู่ระบบ"}</button>
          </>}
      </div>}
    </section>
  </div>;
}
