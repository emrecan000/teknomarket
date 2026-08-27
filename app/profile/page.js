import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import ProfileAddresses from "@/components/ProfileAddresses";
import LogoutButton from "@/components/LogoutButton";
import OrderReviewItem from "@/components/OrderReviewItem";
export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  const user = await prisma.user.findUnique({
    where: { username: session.user.username },
    include: {
      orders: {
        include: {
          items: {
            include: { review: true }
          }
        },
        orderBy: { createdAt: "desc" }
      },
      wishlist: true,
      addresses: {
        include: { country: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });
  const res = await fetch("https://fakestoreapi.com/products");
  const products = await res.json();
  const countries = await prisma.country.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold tracking-tight">my profile</h1>
        <LogoutButton />
      </div>
      <div className="glass-card p-6">
        <h2 className="text-xl mb-4">account details</h2>
        <p className="text-ink-muted">username: {user?.username}</p>
      </div>
      <div className="glass-card p-6">
        <h2 className="text-xl mb-4">my addresses</h2>
        <ProfileAddresses initialAddresses={user?.addresses || []} countries={countries} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-6">
          <h2 className="text-xl mb-4">order history</h2>
          {user?.orders?.length > 0 ? (
            <div className="space-y-6">
              {user.orders.map(order => (
                <div key={order.id} className="border border-(--line) rounded-lg p-4 bg-white/5">
                  <div className="flex justify-between items-center mb-3 pb-3 border-b border-(--line)">
                    <p className="font-mono-custom text-sm lowercase">order #{order.id}</p>
                    <p className="text-(--trace) text-sm font-bold">${order.total}</p>
                  </div>
                  <div className="space-y-1">
                    {order.items.map(item => (
                      <OrderReviewItem key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-ink-muted">you have no orders yet.</p>
          )}
        </div>
        <div className="glass-card p-6">
          <h2 className="text-xl mb-4">wishlist</h2>
          {user?.wishlist?.length > 0 ? (
            <ul className="space-y-4">
              {user.wishlist.map(item => {
                const p = products.find(prod => prod.id === item.productId);
                return (
                  <li key={item.id} className="border-b border-(--line) pb-4 flex justify-between items-center">
                    <p className="font-medium">{p ? p.title : `Product ID: ${item.productId}`}</p>
                    <form action={async () => {
                      "use server";
                      await prisma.wishlist.delete({ where: { id: item.id } });
                      revalidatePath("/profile");
                    }}>
                      <button type="submit" className="text-xs text-red-500 hover:text-red-400 font-mono-custom tracking-wider">
                        remove
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-ink-muted">your wishlist is empty.</p>
          )}
        </div>
      </div>
    </div>
  );
}
