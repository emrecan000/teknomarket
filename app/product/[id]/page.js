import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
async function getProduct(id) {
  const res = await fetch(`https://fakestoreapi.com/products/${id}`, { next: { revalidate: 3600 } });
  return res.json();
}
export default async function ProductDetail({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  const dbReviews = await prisma.review.findMany({
    where: { productId: Number(id) },
    include: {
      user: true,
      orderItem: {
        include: {
          order: {
            include: {
              address: {
                include: { country: true }
              }
            }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
  const override = await prisma.productOverride.findUnique({
    where: { productId: Number(id) }
  });
  if (override) {
    if (override.price !== null) product.price = override.price;
    if (override.stock !== null) product.stock = override.stock;
  }
  // Calculate average rating based on local DB reviews
  const avgRating = dbReviews.length > 0
    ? dbReviews.reduce((acc, curr) => acc + curr.rating, 0) / dbReviews.length
    : null;
  return (
    <div>
      <div className="mb-4">
        <Link href="/" className="font-mono-custom text-xs text-(--ink-muted) hover:text-(--trace) transition-colors">
          ← back to products
        </Link>
      </div>
      <div className="grid md:grid-cols-2 gap-10 bg-(--surface) border border-(--line) rounded-lg p-6 sm:p-8">
        <div className="pcb-grid relative rounded-lg aspect-square">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-10"
            priority
            unoptimized
          />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono-custom text-xs tracking-wide text-(--trace) lowercase">
              {product.category}
            </span>
            <span className="font-mono-custom text-xs text-(--ink-muted)">
              SKU-{String(product.id).padStart(4, "0")}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight mb-3">{product.title}</h1>
          <p className="text-sm text-(--ink-muted) mb-5">
            {avgRating ? (
              <>⭐ {avgRating.toFixed(1)} <span className="font-mono-custom">· {dbReviews.length} reviews</span></>
            ) : (
              <span className="font-mono-custom">no reviews yet</span>
            )}
          </p>
          <p className="text-(--ink) leading-relaxed mb-8">{product.description}</p>
          <div className="mt-auto flex flex-col gap-4">
            <AddToCartButton product={product} />
            <form action={async () => {
              "use server"
              const session = await auth();
              if (session?.user) {
                const user = await prisma.user.findUnique({where: {username: session.user.username}});
                if (user) {
                  await prisma.wishlist.create({data: {productId: product.id, userId: user.id}});
                }
              }
            }} className="flex justify-end">
              <button type="submit" className="font-mono-custom text-sm px-6 py-3 rounded transition-all active:scale-95 bg-(--surface-2) border border-(--line) text-(--ink-muted) hover:text-(--ink) hover:bg-white/5 lowercase">
                + add to wishlist
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="mt-12 mb-20 max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold tracking-tight mb-8 lowercase">reviews ({dbReviews.length})</h2>
        {dbReviews.length === 0 ? (
          <div className="bg-(--surface) border border-(--line) rounded-lg p-8 text-center">
            <p className="text-ink-muted lowercase">be the first to review this product.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {dbReviews.map(review => {
              const countryName = review.orderItem?.order?.address?.country?.name || "Unknown";
              return (
                <div key={review.id} className="glass-card p-6 flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-amber-400 text-sm mb-1">
                        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                      </div>
                      <p className="font-semibold text-sm">@{review.user.username || review.user.name}</p>
                    </div>
                  </div>
                  {review.comment && <p className="text-sm leading-relaxed">"{review.comment}"</p>}
                  <div className="mt-2 pt-3 border-t border-(--line) flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--ink-muted) lowercase font-mono-custom">
                    <span>{review.orderItem?.title || product.title}</span>
                    {review.orderItem?.variantLabel && <span>· {review.orderItem.variantLabel}</span>}
                    <span>· ordered from {countryName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}