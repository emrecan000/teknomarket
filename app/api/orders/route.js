import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export async function POST(request) {
  const body = await request.json();
  const { items, total, discountCode, discountAmount, shippingCost, addressId } = body;
  const session = await auth();
  let userId = null;
  if (session?.user?.username) {
    const user = await prisma.user.findUnique({ where: { username: session.user.username } });
    if (user) userId = user.id;
  }
  const order = await prisma.order.create({
    data: {
      userId,
      total,
      discountCode: discountCode || null,
      discountAmount: discountAmount || 0,
      shippingCost: shippingCost || 0,
      addressId: addressId || null,
      items: {
        create: items.map((item) => ({
          productId: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          variantLabel: item.variantLabel || null,
        })),
      },
    },
    include: { items: true },
  });
  return Response.json(order);
}
export async function GET() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(orders);
}