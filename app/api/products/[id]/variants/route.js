import { prisma } from "@/lib/prisma";
export async function GET(request, { params }) {
  const { id } = await params;
  const variants = await prisma.productVariant.findMany({
    where: { productId: Number(id) },
  });
  return Response.json(variants);
}