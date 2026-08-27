import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function POST(req) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json(
        { message: "username and password are required" },
        { status: 400 }
      );
    }
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });
    if (existingUser) {
      return NextResponse.json(
        { message: "user already exists" },
        { status: 400 }
      );
    }
    const user = await prisma.user.create({
      data: {
        username,
        password,
        role: "user",
      },
    });
    return NextResponse.json(
      { message: "user created successfully", user: { id: user.id, username: user.username } },
      { status: 201 }
    );
  } catch (error) {
    console.error("registration error:", error);
    return NextResponse.json(
      { message: "internal server error" },
      { status: 500 }
    );
  }
}
