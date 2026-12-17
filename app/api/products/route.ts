import { NextResponse } from "next/server";
import { fallbackProducts } from "@/lib/products";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabase) return NextResponse.json({ products: fallbackProducts, source: "demo" });

  const { data, error } = await supabase
    .from("products")
    .select("id,name,category,price,compare_at_price,image_url,badge,color,stock_quantity")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase products query failed:", error.message);
    return NextResponse.json({ products: fallbackProducts, source: "demo" });
  }

  return NextResponse.json({ products: data?.length ? data : fallbackProducts, source: data?.length ? "supabase" : "demo" });
}
