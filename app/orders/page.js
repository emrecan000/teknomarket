import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    return (
      <div className="text-center py-20">
        <p className="font-mono-custom text-xs tracking-widest text-(--ink-muted) mb-2">NOT_LOGGED_IN</p>
        <p className="text-(--ink-muted)">please login to view your orders.</p>
      </div>
    );
  }
  const user = await prisma.user.findUnique({ where: { username: session.user.username } });
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="font-mono-custom text-xs tracking-widest text-(--ink-muted) mb-2">NO_RECORDS</p>
        <p className="text-(--ink-muted)">you haven&apos;t placed any orders yet.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight mb-6">your orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-(--surface) border border-(--line) rounded-lg p-5">
            <div className="flex justify-between items-baseline mb-3">
              <span className="font-mono-custom text-sm font-semibold">
                order #{String(order.id).padStart(4, "0")}
              </span>
              <span className="font-mono-custom text-xs text-(--ink-muted)">
                {new Date(order.createdAt).toLocaleString("tr-TR")}
              </span>
            </div>
            <div className="space-y-1.5 mb-1">
              {order.items.map((item) => (
            <div key={item.id} className="text-sm flex justify-between text-(--ink-muted)">
              <span className="truncate pr-4">
                {item.title} × {item.quantity}
                {item.variantLabel && (
                  <span className="font-mono-custom text-[11px] block lowercase">{item.variantLabel}</span>
                )}
              </span>
              <span className="font-mono-custom shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
              ))}
            </div>
            <div className="perf-divider">
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-xs text-(--trace) mb-1 lowercase">
                  <span>discount ({order.discountCode})</span>
                  <span className="font-mono-custom">−${order.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-end items-baseline">
                <span className="text-sm text-(--ink-muted) mr-2">total</span>
                <span className="font-mono-custom text-lg font-semibold text-(--trace)">
                  ${order.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}