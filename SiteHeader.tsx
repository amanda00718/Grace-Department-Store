import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warm font-serif text-lg font-bold text-primary-foreground">恩</span>
          <span className="font-serif text-xl font-bold tracking-wide text-foreground">恩典百貨</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link to="/" hash="products" className="hidden text-muted-foreground hover:text-foreground sm:inline">全部商品</Link>
          <Link to="/cart" className="relative inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground shadow-soft">
            <ShoppingBag className="h-4 w-4" />
            購物車
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-foreground">{count}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
