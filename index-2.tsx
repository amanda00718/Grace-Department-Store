import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Gift, HeartHandshake, Sparkles } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { ProductCard } from "@/components/ProductCard";
import { productsQuery, settingsQuery } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "恩典百貨｜全新好物愛心義賣" },
      { name: "description", content: "教會愛心活動，全新商品以超值價格分享給大家，線上直接下單、現場取貨。" },
      { property: "og:title", content: "恩典百貨｜全新好物愛心義賣" },
      { property: "og:description", content: "全新商品超值價，線上直接下單、現場取貨。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery()), context.queryClient.ensureQueryData(settingsQuery())]),
  component: Index,
});

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const { data: settings } = useSuspenseQuery(settingsQuery());
  const [cat, setCat] = useState("全部");
  const cats = ["全部", ...Array.from(new Set(products.map((p) => p.category)))];
  const shown = cat === "全部" ? products : products.filter((p) => p.category === cat);

  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={hero} alt="恩典百貨義賣現場" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-foreground/75 via-foreground/45 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-1 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4" /> 全新商品・愛心價
          </span>
          <h1 className="mt-5 max-w-xl font-serif text-4xl font-bold leading-tight text-background sm:text-6xl">
            把恩典，<br />分享到每個家
          </h1>
          <p className="mt-5 max-w-md text-lg text-background/90">{settings?.announcement}</p>
          <a href="#products" className="mt-8 inline-flex rounded-full bg-primary px-8 py-4 text-lg font-bold text-primary-foreground shadow-soft">
            立即選購
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:grid-cols-3">
        {[
          { icon: Gift, t: "100% 全新商品", d: "每件都是全新未使用" },
          { icon: Sparkles, t: "超值愛心價", d: "最低只要原價 3 折" },
          { icon: HeartHandshake, t: "所得用於事工", d: "每筆訂單都是祝福" },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-soft">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><Icon className="h-6 w-6" /></span>
            <div><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
          </div>
        ))}
      </section>

      <section id="products" className="mx-auto max-w-6xl scroll-mt-20 px-4">
        <h2 className="font-serif text-3xl font-bold">精選好物</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full border px-4 py-2 text-sm ${c === cat ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}
            >
              {c}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">商品即將上架，敬請期待！</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {shown.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
          </div>
        )}
      </section>
    </div>
  );
}
