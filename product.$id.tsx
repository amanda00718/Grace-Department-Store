import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { discountLabel, formatPrice, productQuery } from "@/lib/store";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.id));
    if (!p) throw notFound();
    return { name: p.name, description: p.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name}｜恩典百貨` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: `${loaderData.name}｜恩典百貨` },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "商品｜恩典百貨" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="py-24 text-center">
      <p>找不到這個商品</p>
      <Link to="/" className="mt-4 inline-block text-primary underline">回首頁</Link>
    </div>
  ),
  errorComponent: () => <div className="py-24 text-center">商品載入失敗，請重新整理</div>,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(id));
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  if (!p) return null;
  const soldOut = p.stock <= 0;
  const off = discountLabel(p.price, p.original_price);
  const addToCart = () => add({ id: p.id, name: p.name, price: p.price, image_url: p.image_url, stock: p.stock }, qty);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
      <div className="overflow-hidden rounded-3xl bg-muted shadow-soft">
        {p.image_url && <img src={p.image_url} alt={p.name} className="aspect-square w-full object-cover" />}
      </div>
      <div className="flex flex-col">
        <span className="text-sm text-accent">{p.category}</span>
        <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">{p.name}</h1>
        <div className="mt-5 flex items-end gap-3">
          <span className="text-4xl font-bold text-primary">{formatPrice(p.price)}</span>
          {p.original_price && p.original_price > p.price && <span className="pb-1 text-muted-foreground line-through">{formatPrice(p.original_price)}</span>}
          {off && <span className="mb-1 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">{off}</span>}
        </div>
        <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">{p.description}</p>
        <p className="mt-6 text-sm">{soldOut ? "已售完" : `庫存：${p.stock} 件`}</p>
        {!soldOut && (
          <>
            <div className="mt-4 flex w-fit items-center rounded-full border border-border bg-card">
              <button type="button" aria-label="減少" className="p-3" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center font-bold">{qty}</span>
              <button type="button" aria-label="增加" className="p-3" onClick={() => setQty((q) => Math.min(p.stock, q + 1))}><Plus className="h-4 w-4" /></button>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { addToCart(); toast.success("已加入購物車"); }} className="rounded-full border-2 border-primary px-6 py-4 font-bold text-primary">加入購物車</button>
              <button type="button" onClick={() => { addToCart(); navigate({ to: "/cart" }); }} className="rounded-full bg-primary px-6 py-4 font-bold text-primary-foreground shadow-soft">立即購買</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
