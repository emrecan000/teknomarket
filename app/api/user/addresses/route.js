import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const user = await prisma.user.findUnique({
      where: { username: session.user.username },
      include: {
        addresses: {
          include: { country: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });
    if (!user) {
      return NextResponse.json({ message: "user not found" }, { status: 404 });
    }
    return NextResponse.json(user.addresses);
  } catch (error) {
    console.error("error fetching addresses:", error);
    return NextResponse.json({ message: "internal server error" }, { status: 500 });
  }
}
export async function POST(req) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const { countryId, addressText, isDefault } = await req.json();
    if (!countryId || !addressText) {
      return NextResponse.json({ message: "missing fields" }, { status: 400 });
    }
    const user = await prisma.user.findUnique({
      where: { username: session.user.username }
    });
    if (!user) {
      return NextResponse.json({ message: "user not found" }, { status: 404 });
    }
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false }
      });
    }
    const address = await prisma.address.create({
      data: {
        userId: user.id,
        countryId: Number(countryId),
        addressText,
        isDefault: Boolean(isDefault)
      },
      include: { country: true }
    });
    return NextResponse.json(address, { status: 201 });
  } catch (error) {
    console.error("error creating address:", error);
    return NextResponse.json({ message: "internal server error" }, { status: 500 });
  }
}
