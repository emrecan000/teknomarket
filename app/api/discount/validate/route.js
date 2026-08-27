import { prisma } from "@/lib/prisma";
import { evaluateDiscount } from "@/lib/discount";
export async function POST(request) {
  const { code, cartTotal } = await request.json();
  if (!code) {
    return Response.json({ valid: false, message: "please enter a code" });
  }
  const discountCode = await prisma.discountCode.findUnique({
    where: { code: code.toUpperCase() },
  });
  if (!discountCode) {
    return Response.json({ valid: false, message: "invalid code" });
  }
  const result = evaluateDiscount(discountCode, cartTotal);
  return Response.json(result);
}