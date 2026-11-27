import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { discountLabel, formatPrice, type Product } from "@/lib/store";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { add } = useCart();
  const soldOut = product.stock <= 0;
  const off = discountLabel(product.price, product.original_price);
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-transform hover:-translate-y-1">
      <Link to="/product/$id" params={{ id: product.id }} className="relative block aspect-square overflow-hidden bg-muted">
        {product.image_url && (
          <img
            src={product.image_url}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            width={600}
            height={600}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {off && !soldOut && <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{off}</span>}
        {soldOut && <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 text-lg font-bold text-background">已售完</span>}
        {!soldOut && product.stock <= 5 && (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-foreground">僅剩 {product.stock} 件</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs text-accent">{product.category}</span>
        <Link to="/product/$id" params={{ id: product.id }} className="font-medium leading-snug text-foreground">{product.name}</Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            <div className="text-xl font-bold text-primary">{formatPrice(product.price)}</div>
            {product.original_price && product.original_price > product.price && (
              <div className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</div>
            )}
          </div>
          <button
            type="button"
            disabled={soldOut}
            aria-label={`加入購物車：${product.name}`}
            onClick={() => {
              add({ id: product.id, name: product.name, price: product.price, image_url: product.image_url, stock: product.stock });
              toast.success(`已加入購物車：${product.name}`);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
