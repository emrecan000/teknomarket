import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export async function POST(req) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const { productId, variantId, price, stock } = await req.json();
    if (!productId) {
      return NextResponse.json({ message: "productId is required" }, { status: 400 });
    }
    let override;
    if (price !== undefined && price !== "") {
      override = await prisma.productOverride.upsert({
        where: { productId },
        update: { price: parseFloat(price) },
        create: { productId, price: parseFloat(price) }
      });
    } else if (price === "") {
      override = await prisma.productOverride.upsert({
        where: { productId },
        update: { price: null },
        create: { productId, price: null }
      });
    }
    let variant;
    if (variantId && stock !== undefined && stock !== "") {
      variant = await prisma.productVariant.update({
        where: { id: parseInt(variantId) },
        data: { stock: parseInt(stock) }
      });
    }
    return NextResponse.json({ message: "success", override, variant }, { status: 200 });
  } catch (error) {
    console.error("admin products error:", error);
    return NextResponse.json({ message: "internal server error" }, { status: 500 });
  }
}
