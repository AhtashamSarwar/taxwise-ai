import { NextResponse } from "next/server";
import { getDefaultProducts } from "@/lib/product-store";

export async function GET() {
  return NextResponse.json({ products: getDefaultProducts() });
}
