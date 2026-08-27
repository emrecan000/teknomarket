import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const { productId, orderItemId, rating, comment } = await req.json();
    if (!productId || !orderItemId || !rating) {
      return NextResponse.json({ message: "missing fields" }, { status: 400 });
    }
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ message: "invalid rating" }, { status: 400 });
    }
    if (comment && comment.length > 50) {
      return NextResponse.json({ message: "comment exceeds 50 characters" }, { status: 400 });
    }
    const user = await prisma.user.findUnique({
      where: { username: session.user.username },
    });
    if (!user) {
      return NextResponse.json({ message: "user not found" }, { status: 404 });
    }
    const orderItem = await prisma.orderItem.findUnique({
      where: { id: orderItemId },
      include: { order: true }
    });
    if (!orderItem || orderItem.order.userId !== user.id) {
      return NextResponse.json({ message: "unauthorized to review this item" }, { status: 403 });
    }
    const existingReview = await prisma.review.findUnique({
      where: { orderItemId }
    });
    if (existingReview) {
      return NextResponse.json({ message: "already reviewed" }, { status: 400 });
    }
    const review = await prisma.review.create({
      data: {
        productId: Number(productId),
        orderItemId: Number(orderItemId),
        userId: user.id,
        rating: Number(rating),
        comment: comment ? comment.substring(0, 50) : null
      }
    });
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("error submitting review:", error);
    return NextResponse.json({ message: "internal server error" }, { status: 500 });
  }
}
