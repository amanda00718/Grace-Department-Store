import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { formatPrice, settingsQuery } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "購物車與結帳｜恩典百貨" },
      { name: "description", content: "確認購物車商品並填寫資料完成訂購。" },
      { property: "og:title", content: "購物車與結帳｜恩典百貨" },
      { property: "og:description", content: "確認購物車商品並填寫資料完成訂購。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-hidden focus:border-primary";

function CartPage() {
  const { items, setQty, remove, total, clear } = useCart();
  const { data: settings } = useQuery(settingsQuery());
  const qc = useQueryClient();
  const [pay, setPay] = useState("現場付款");
  const [pickup, setPickup] = useState("活動現場取貨");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ order_no: string; total: number; pay: string } | null>(null);

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-accent" />
        <h1 className="mt-4 font-serif text-3xl font-bold">感謝您的訂購！</h1>
        <p className="mt-3 text-muted-foreground">願神祝福您。請記下您的訂單編號：</p>
        <p className="mt-3 text-3xl font-bold tracking-widest text-primary">{done.order_no}</p>
        <p className="mt-2">訂單金額：{formatPrice(done.total)}</p>
        <div className="mt-6 whitespace-pre-line rounded-2xl bg-card p-5 text-left shadow-soft">
          {done.pay === "銀行轉帳" ? (
            <>
              <p className="font-bold">請轉帳至以下帳戶：</p>
              <p className="mt-2">{settings?.bank_info}</p>
              <p className="mt-3 text-sm text-muted-foreground">轉帳後請告知工作人員帳號後五碼與訂單編號。</p>
            </>
          ) : (
            <><p className="font-bold">取貨時付款</p><p className="mt-2">{settings?.pickup_info}</p></>
          )}
        </div>
        <Link to="/" className="mt-8 inline-block rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground">繼續逛逛</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg">購物車是空的</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground">去逛逛</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { data, error: err } = await supabase.rpc("place_order", {
      _customer_name: String(f.get("name") ?? ""),
      _phone: String(f.get("phone") ?? ""),
      _email: String(f.get("email") ?? ""),
      _pickup_method: pickup,
      _address: String(f.get("address") ?? ""),
      _payment_method: pay,
      _note: String(f.get("note") ?? ""),
      _items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
    });
    setBusy(false);
    const row = data?.[0];
    if (err || !row) {
      setError(err?.message ?? "下單失敗，請再試一次");
      return;
    }
    clear();
    qc.invalidateQueries({ queryKey: ["products"] });
    setDone({ order_no: row.order_no, total: row.total, pay });
    window.scrollTo(0, 0);
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_420px]">
      <div>
        <h1 className="font-serif text-3xl font-bold">購物車</h1>
        <ul className="mt-6 space-y-3">
          {items.map((i) => (
            <li key={i.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl bg-card p-3 shadow-soft">
              {i.image_url ? <img src={i.image_url} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <div className="h-16 w-16 rounded-xl bg-muted" />}
              <div className="min-w-0">
                <p className="truncate font-medium">{i.name}</p>
                <p className="text-primary">{formatPrice(i.price)}</p>
                <div className="mt-1 flex items-center gap-2">
                  <button type="button" aria-label="減少" onClick={() => setQty(i.id, i.quantity - 1)} className="rounded-full border border-border p-1"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center text-sm">{i.quantity}</span>
                  <button type="button" aria-label="增加" onClick={() => setQty(i.id, i.quantity + 1)} className="rounded-full border border-border p-1"><Plus className="h-3 w-3" /></button>
                </div>
              </div>
              <button type="button" aria-label="移除" onClick={() => remove(i.id)} className="p-2 text-muted-foreground"><Trash2 className="h-5 w-5" /></button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl bg-card p-6 shadow-soft">
        <h2 className="font-serif text-2xl font-bold">填寫訂購資料</h2>
        <label className="block text-sm">姓名 *<input name="name" required className={field} /></label>
        <label className="block text-sm">手機 *<input name="phone" required type="tel" className={field} /></label>
        <label className="block text-sm">Email（選填）<input name="email" type="email" className={field} /></label>
        <fieldset className="text-sm">
          <legend>取貨方式</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {["活動現場取貨", "寄送到府"].map((o) => (
              <button key={o} type="button" onClick={() => setPickup(o)} className={`rounded-xl border px-3 py-3 ${pickup === o ? "border-primary bg-secondary font-bold" : "border-input"}`}>{o}</button>
            ))}
          </div>
        </fieldset>
        {pickup === "寄送到府" && <label className="block text-sm">寄送地址 *<input name="address" required className={field} /></label>}
        <fieldset className="text-sm">
          <legend>付款方式</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {["現場付款", "銀行轉帳"].map((o) => (
              <button key={o} type="button" onClick={() => setPay(o)} className={`rounded-xl border px-3 py-3 ${pay === o ? "border-primary bg-secondary font-bold" : "border-input"}`}>{o}</button>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm">備註<textarea name="note" rows={2} className={field} /></label>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span>合計</span>
          <span className="text-2xl font-bold text-primary">{formatPrice(total)}</span>
        </div>
        {error && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-primary py-4 text-lg font-bold text-primary-foreground shadow-soft disabled:opacity-60">
          {busy ? "送出中…" : "確認下單"}
        </button>
      </form>
    </div>
  );
}
