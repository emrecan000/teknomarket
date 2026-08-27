import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AdminProducts from "@/components/AdminProducts";
import LogoutButton from "@/components/LogoutButton";
export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  const user = await prisma.user.findUnique({
    where: { username: session.user.username }
  });
  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <h1 className="text-3xl font-bold mb-4">unauthorized access</h1>
        <p className="text-ink-muted">you must be an admin to view this page.</p>
      </div>
    );
  }
  const users = await prisma.user.findMany();
  const orders = await prisma.order.findMany({
    include: { items: true }
  });
  const res = await fetch("https://fakestoreapi.com/products");
  const products = await res.json();
  const overrides = await prisma.productOverride.findMany();
  const variants = await prisma.productVariant.findMany();
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold tracking-tight text-gradient">admin dashboard</h1>
        <LogoutButton />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-6">
          <h2 className="text-xl mb-4">users ({users.length})</h2>
          <ul className="space-y-4">
            {users.map(u => (
              <li key={u.id} className="border-b border-(--line) pb-2 flex justify-between">
                <span>{u.username || u.email || 'unknown'}</span>
                <span className="text-ink-muted">{u.role}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-6">
          <h2 className="text-xl mb-4">recent orders ({orders.length})</h2>
          <ul className="space-y-4">
            {orders.map(o => (
              <li key={o.id} className="border-b border-(--line) pb-2 flex justify-between">
                <span>order #{o.id}</span>
                <span className="text-ink-muted">${o.total}</span>
              </li>
            ))}
          </ul>
        </div>
        <AdminProducts products={products} overrides={overrides} variants={variants} />
      </div>
    </div>
  );
}
