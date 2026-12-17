export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  compare_at_price?: number;
  image_url: string;
  badge?: string;
  color?: string;
  stock_quantity?: number;
};

export const fallbackProducts: Product[] = [
  { id: "p1", name: "Aura Smart Watch Series 5", category: "เทคโนโลยี", price: 12900, compare_at_price: 15900, image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85", badge: "ลด 19%", color: "#e7e4df", stock_quantity: 100 },
  { id: "p2", name: "Everyday Leather Tote", category: "แฟชั่น", price: 4890, image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85", badge: "ขายดี", color: "#e7ddd1", stock_quantity: 100 },
  { id: "p3", name: "Ceramic Morning Set", category: "บ้านและไลฟ์สไตล์", price: 1690, compare_at_price: 2190, image_url: "https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=900&q=85", badge: "New in", color: "#e9e4de", stock_quantity: 100 },
  { id: "p4", name: "Sculpted Home Speaker", category: "เทคโนโลยี", price: 7590, image_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85", color: "#e1e3e4", stock_quantity: 100 },
  { id: "p5", name: "Linen Weekend Shirt", category: "แฟชั่น", price: 2290, compare_at_price: 2890, image_url: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85", badge: "ลด 20%", color: "#e9e5dc", stock_quantity: 100 },
  { id: "p6", name: "Soft Form Table Lamp", category: "บ้านและไลฟ์สไตล์", price: 3590, image_url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85", color: "#e7e2dc", stock_quantity: 100 },
  { id: "p7", name: "Minimal Analog Watch", category: "แฟชั่น", price: 5990, image_url: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85", badge: "ขายดี", color: "#e4e2de", stock_quantity: 100 },
  { id: "p8", name: "Travel Essentials Kit", category: "บ้านและไลฟ์สไตล์", price: 1890, image_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85", badge: "New in", color: "#e6e3de", stock_quantity: 100 },
];

export const categories = ["ทั้งหมด", "แฟชั่น", "บ้านและไลฟ์สไตล์", "เทคโนโลยี"];
