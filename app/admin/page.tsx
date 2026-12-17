"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Slip = { id: string; order_id: string; user_id: string; storage_path: string; created_at: string; review_note: string | null };
type OrderLine = { product_name: string; quantity: number; unit_price: number };
type Order = { id: string; order_number: string; customer_name: string; customer_email: string; customer_phone: string; shipping_address: string; shipping_district: string; shipping_province: string; shipping_postal_code: string; total: number; status: string; payment_status: string; shipping_carrier: string | null; tracking_number: string | null; created_at: string; lines?: OrderLine[] };
type ReviewItem = { slip: Slip; order: Order; imageUrl: string };
type ShopProduct = { id: string; name: string; category: string; price: number; compare_at_price: number | null; image_url: string; badge: string | null; color: string | null; stock_quantity: number; is_active: boolean };
type ProductDraft = Omit<ShopProduct, "is_active"> & { is_active: boolean };

const money = (value: number) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", maximumFractionDigits: 0 }).format(value);

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [adminTab, setAdminTab] = useState<"payments" | "orders" | "products">("payments");
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderDrafts, setOrderDrafts] = useState<Record<string, { carrier: string; tracking: string }>>({});
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productBusy, setProductBusy] = useState(false);
  const [productDraft, setProductDraft] = useState<ProductDraft>({ id: "", name: "", category: "แฟชั่น", price: 0, compare_at_price: null, image_url: "", badge: null, color: "#f1f0ed", stock_quantity: 0, is_active: true });
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadPendingSlips = useCallback(async () => {
    const client = supabase;
    if (!client) { setError("ยังไม่ได้ตั้งค่า Supabase"); setLoading(false); return; }
    setLoading(true);
    setError("");
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) { setAllowed(false); setLoading(false); return; }
    const { data: profile, error: profileError } = await client.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
    if (profileError || !profile?.is_admin) { setAllowed(false); setLoading(false); return; }
    setAllowed(true);
    const { data: productData, error: productError } = await client.from("products").select("id,name,category,price,compare_at_price,image_url,badge,color,stock_quantity,is_active").order("created_at", { ascending: false });
    if (!productError) setProducts((productData ?? []) as ShopProduct[]);
    const { data: orderData, error: orderError } = await client.from("orders").select("id,order_number,customer_name,customer_email,customer_phone,shipping_address,shipping_district,shipping_province,shipping_postal_code,total,status,payment_status,shipping_carrier,tracking_number,created_at").order("created_at", { ascending: false }).limit(100);
    if (!orderError) {
      const rows = (orderData ?? []) as Order[];
      const { data: lines } = rows.length
        ? await client.from("order_items").select("order_id,product_name,quantity,unit_price").in("order_id", rows.map((order) => order.id))
        : { data: [] };
      const lineMap = new Map<string, OrderLine[]>();
      for (const line of lines ?? []) lineMap.set(line.order_id, [...(lineMap.get(line.order_id) ?? []), line]);
      setOrders(rows.map((order) => ({ ...order, lines: lineMap.get(order.id) ?? [] })));
    }
    const { data: slips, error: slipsError } = await client.from("payment_slips").select("id,order_id,user_id,storage_path,created_at,review_note").eq("review_status", "pending_review").order("created_at", { ascending: true });
    if (slipsError) { setError("โหลดสลิปไม่สำเร็จ กรุณาตรวจสอบว่าได้รัน commerce_schema.sql แล้ว"); setLoading(false); return; }
    if (!slips?.length) { setItems([]); setLoading(false); return; }
    const orderIds = [...new Set(slips.map((slip) => slip.order_id))];
    const { data: orders, error: ordersError } = await client.from("orders").select("id,order_number,customer_name,customer_email,customer_phone,shipping_address,shipping_district,shipping_province,shipping_postal_code,total").in("id", orderIds);
    if (ordersError) { setError("โหลดคำสั่งซื้อไม่สำเร็จ"); setLoading(false); return; }
    const orderMap = new Map((orders ?? []).map((order) => [order.id, order as Order]));
    const reviewItems = await Promise.all(slips.map(async (slip) => {
      const { data } = await client.storage.from("payment-slips").createSignedUrl(slip.storage_path, 300);
      const order = orderMap.get(slip.order_id);
      return order && data?.signedUrl ? { slip, order, imageUrl: data.signedUrl } : null;
    }));
    setItems(reviewItems.filter((item): item is ReviewItem => item !== null));
    setLoading(false);
  }, []);

  useEffect(() => { void loadPendingSlips(); }, [loadPendingSlips]);

  async function review(item: ReviewItem, approved: boolean) {
    if (!supabase) return;
    setBusyId(item.slip.id);
    const { error: reviewError } = await supabase.rpc("review_payment_slip", {
      p_slip_id: item.slip.id,
      p_approved: approved,
      p_review_note: approved ? null : "กรุณาติดต่อร้านค้าเพื่อส่งหลักฐานใหม่",
    });
    setBusyId("");
    if (reviewError) { setError("บันทึกผลตรวจสลิปไม่สำเร็จ กรุณาลองอีกครั้ง"); return; }
    setItems((current) => current.filter((entry) => entry.slip.id !== item.slip.id));
  }

  function editProduct(product: ShopProduct) {
    setEditingProductId(product.id);
    setProductDraft({ ...product });
    setAdminTab("products");
  }

  function resetProductDraft() {
    setEditingProductId(null);
    setProductDraft({ id: "", name: "", category: "แฟชั่น", price: 0, compare_at_price: null, image_url: "", badge: null, color: "#f1f0ed", stock_quantity: 0, is_active: true });
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setProductBusy(true);
    setError("");
    const values = { ...productDraft, compare_at_price: productDraft.compare_at_price || null, badge: productDraft.badge || null, color: productDraft.color || null };
    const result = editingProductId
      ? await supabase.from("products").update(values).eq("id", editingProductId)
      : await supabase.from("products").insert(values);
    setProductBusy(false);
    if (result.error) { setError("บันทึกสินค้าไม่สำเร็จ ตรวจสอบข้อมูลและ Supabase schema"); return; }
    resetProductDraft();
    await loadPendingSlips();
  }

  async function deactivateProduct(product: ShopProduct) {
    if (!supabase || !window.confirm(`ซ่อนสินค้า ${product.name} จากหน้าร้านหรือไม่?`)) return;
    const { error: updateError } = await supabase.from("products").update({ is_active: false }).eq("id", product.id);
    if (updateError) setError("ซ่อนสินค้าไม่สำเร็จ");
    else await loadPendingSlips();
  }

  async function updateOrder(order: Order, status: string) {
    if (!supabase) return;
    setBusyId(order.id);
    setError("");
    const draft = orderDrafts[order.id] ?? { carrier: order.shipping_carrier ?? "", tracking: order.tracking_number ?? "" };
    const { error: updateError } = await supabase.rpc("admin_update_order_fulfillment", {
      p_order_id: order.id,
      p_status: status,
      p_shipping_carrier: draft.carrier,
      p_tracking_number: draft.tracking,
    });
    setBusyId("");
    if (updateError) { setError(updateError.message.includes("tracking") ? "กรุณากรอกบริษัทขนส่งและเลขพัสดุก่อนเปลี่ยนเป็นจัดส่งแล้ว" : "เปลี่ยนสถานะคำสั่งซื้อไม่สำเร็จ"); return; }
    await loadPendingSlips();
  }

  return <main className="admin-page">
    <header className="admin-header"><a href="/">LUMIÈRE</a><span>ระบบจัดการร้านค้า</span></header>
    <section className="admin-content">
      <div className="admin-title"><div><p className="eyebrow">STORE ADMIN</p><h1>จัดการร้านค้า</h1></div><button onClick={() => void loadPendingSlips()} disabled={loading}>รีเฟรช</button></div>
      {!allowed && !loading && <div className="admin-notice">หน้านี้สำหรับผู้ดูแลร้านเท่านั้น ลงชื่อเข้าบัญชีผู้ดูแลแล้วเปิดหน้านี้อีกครั้ง</div>}
      {error && <div className="admin-notice admin-error">{error}</div>}
      {allowed && <nav className="admin-tabs"><button className={adminTab === "payments" ? "active" : ""} onClick={() => setAdminTab("payments")}>สลิปที่รอตรวจสอบ ({items.length})</button><button className={adminTab === "orders" ? "active" : ""} onClick={() => setAdminTab("orders")}>คำสั่งซื้อ ({orders.length})</button><button className={adminTab === "products" ? "active" : ""} onClick={() => setAdminTab("products")}>สินค้าและสต็อก ({products.length})</button></nav>}
      {loading ? <p className="admin-muted">กำลังโหลดรายการ…</p> : allowed && adminTab === "payments" && items.length === 0 ? <p className="admin-muted">ไม่มีสลิปที่รอตรวจสอบ</p> : allowed && adminTab === "payments" && <div className="admin-review-list">
        {items.map((item) => <article className="admin-review-card" key={item.slip.id}>
          <a href={item.imageUrl} target="_blank" rel="noreferrer"><img src={item.imageUrl} alt={`สลิปคำสั่งซื้อ ${item.order.order_number}`} /></a>
          <div className="admin-order-details"><p className="eyebrow">{item.order.order_number}</p><h2>{item.order.customer_name}</h2><p>{item.order.customer_email} · {item.order.customer_phone}</p><p>{item.order.shipping_address}, {item.order.shipping_district}, {item.order.shipping_province} {item.order.shipping_postal_code}</p><strong className="admin-total">{money(item.order.total)}</strong><small>ส่งสลิปเมื่อ {new Date(item.slip.created_at).toLocaleString("th-TH")}</small>
            <div className="admin-actions"><button className="admin-approve" disabled={busyId === item.slip.id} onClick={() => void review(item, true)}>ยืนยันชำระแล้ว</button><button className="admin-reject" disabled={busyId === item.slip.id} onClick={() => void review(item, false)}>ปฏิเสธสลิป</button></div>
          </div>
        </article>)}
      </div>}
      {allowed && adminTab === "orders" && <div className="admin-order-list">{orders.length === 0 ? <p className="admin-muted">ยังไม่มีคำสั่งซื้อ</p> : orders.map((order) => {
        const draft = orderDrafts[order.id] ?? { carrier: order.shipping_carrier ?? "", tracking: order.tracking_number ?? "" };
        const options = order.status === "pending_payment" ? ["pending_payment", "cancelled"] : order.status === "paid" || order.status === "processing" ? ["processing", "shipped"] : order.status === "shipped" ? ["shipped", "completed"] : [order.status];
        return <article className="admin-order-card" key={order.id}>
          <div className="admin-order-head"><div><p className="eyebrow">{order.order_number}</p><strong>{order.customer_name}</strong></div><strong>{money(order.total)}</strong></div>
          <ul className="admin-order-lines">{order.lines?.map((line, index) => <li key={`${order.id}-${index}`}>{line.product_name} × {line.quantity} <span>{money(line.unit_price * line.quantity)}</span></li>)}</ul>
          <p>{order.customer_email} · {order.customer_phone}</p>
          <p>{order.shipping_address}, {order.shipping_district}, {order.shipping_province} {order.shipping_postal_code}</p>
          <div className="admin-order-head"><span>สถานะ: {order.status} · ชำระ: {order.payment_status}</span><small>{new Date(order.created_at).toLocaleString("th-TH")}</small></div>
          <div className="admin-fulfillment-fields"><label>ขนส่ง<input value={draft.carrier} onChange={(event) => setOrderDrafts({ ...orderDrafts, [order.id]: { ...draft, carrier: event.target.value } })} placeholder="เช่น ไปรษณีย์ไทย" /></label><label>เลขพัสดุ<input value={draft.tracking} onChange={(event) => setOrderDrafts({ ...orderDrafts, [order.id]: { ...draft, tracking: event.target.value } })} placeholder="เลขติดตามพัสดุ" /></label></div>
          <div className="admin-actions">{options.map((status) => status !== order.status && <button key={status} className={status === "cancelled" ? "admin-reject" : "admin-approve"} disabled={busyId === order.id} onClick={() => void updateOrder(order, status)}>{status === "shipped" ? "ทำเครื่องหมายจัดส่งแล้ว" : status === "completed" ? "ทำเครื่องหมายเสร็จสิ้น" : status === "cancelled" ? "ยกเลิกคำสั่งซื้อ" : "กำลังเตรียมสินค้า"}</button>)}</div>
          {order.tracking_number && <a className="admin-tracking-link" href={`https://www.google.com/search?q=${encodeURIComponent(`${order.shipping_carrier ?? ""} ${order.tracking_number}`)}`} target="_blank" rel="noreferrer">{order.shipping_carrier}: {order.tracking_number}</a>}
        </article>;
      })}</div>}
      {allowed && adminTab === "products" && <div className="admin-products-layout">
        <form className="admin-product-form" onSubmit={saveProduct}>
          <h2>{editingProductId ? "แก้ไขสินค้า" : "เพิ่มสินค้า"}</h2>
          <label>รหัสสินค้า<input required disabled={Boolean(editingProductId)} value={productDraft.id} onChange={(event) => setProductDraft({ ...productDraft, id: event.target.value.trim() })} placeholder="เช่น p9" /></label>
          <label>ชื่อสินค้า<input required value={productDraft.name} onChange={(event) => setProductDraft({ ...productDraft, name: event.target.value })} /></label>
          <label>หมวดหมู่<input required value={productDraft.category} onChange={(event) => setProductDraft({ ...productDraft, category: event.target.value })} /></label>
          <div className="admin-form-row"><label>ราคา (บาท)<input required type="number" min="0" step="1" value={productDraft.price} onChange={(event) => setProductDraft({ ...productDraft, price: Number(event.target.value) })} /></label><label>สต็อก<input required type="number" min="0" step="1" value={productDraft.stock_quantity} onChange={(event) => setProductDraft({ ...productDraft, stock_quantity: Number(event.target.value) })} /></label></div>
          <label>ราคาเดิม (ถ้ามี)<input type="number" min="0" step="1" value={productDraft.compare_at_price ?? ""} onChange={(event) => setProductDraft({ ...productDraft, compare_at_price: event.target.value ? Number(event.target.value) : null })} /></label>
          <label>URL รูปสินค้า<input required type="url" value={productDraft.image_url} onChange={(event) => setProductDraft({ ...productDraft, image_url: event.target.value })} /></label>
          <div className="admin-form-row"><label>ป้ายสินค้า<input value={productDraft.badge ?? ""} onChange={(event) => setProductDraft({ ...productDraft, badge: event.target.value || null })} /></label><label>สีพื้นหลัง<input value={productDraft.color ?? ""} onChange={(event) => setProductDraft({ ...productDraft, color: event.target.value || null })} /></label></div>
          <label className="admin-checkbox"><input type="checkbox" checked={productDraft.is_active} onChange={(event) => setProductDraft({ ...productDraft, is_active: event.target.checked })} /> แสดงสินค้าในหน้าร้าน</label>
          <button className="admin-approve" disabled={productBusy}>{productBusy ? "กำลังบันทึก…" : "บันทึกสินค้า"}</button>
          {editingProductId && <button type="button" className="admin-reject" onClick={resetProductDraft}>ยกเลิกแก้ไข</button>}
        </form>
        <div className="admin-product-list">{products.map((product) => <article className={`admin-product-row ${!product.is_active ? "is-inactive" : ""}`} key={product.id}>
          <img src={product.image_url} alt="" /><div><strong>{product.name}</strong><span>{product.category} · {money(product.price)}</span><span>คงเหลือ {product.stock_quantity} ชิ้น · {product.is_active ? "กำลังขาย" : "ซ่อน"}</span></div>
          <div className="admin-product-actions"><button onClick={() => editProduct(product)}>แก้ไข</button>{product.is_active && <button onClick={() => void deactivateProduct(product)}>ซ่อน</button>}</div>
        </article>)}</div>
      </div>}
    </section>
  </main>;
}
