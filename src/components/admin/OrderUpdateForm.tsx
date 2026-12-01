"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderAction, type ActionResult } from "@/app/admin/actions";
import { Field, inputCls, Notice, textareaCls } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { ORDER_STATUSES, type Order } from "@/types/order";

export function OrderUpdateForm({ order }: { order: Pick<Order, "id" | "orderStatus" | "paymentMethod" | "paymentStatus" | "fulfilment"> }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.orderStatus);
  const [f, setF] = useState(order.fulfilment);
  const [cod, setCod] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (status === "cancelled" && order.orderStatus !== "cancelled" && !window.confirm("Cancel this order? Reserved stock will be returned. Refunds must be issued from your Razorpay dashboard.")) return;
        start(async () => {
          const r = await updateOrderAction(JSON.stringify({ orderId: order.id, orderStatus: status, markCodCollected: cod, courier: f.courier ?? "", trackingNumber: f.trackingNumber ?? "", trackingUrl: f.trackingUrl ?? "", note: f.note ?? "" }));
          setResult(r);
          if (r.ok) router.refresh();
        });
      }}
    >
      <Field label="Order status">
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as Order["orderStatus"])}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      </Field>
      {order.paymentMethod === "cod" && order.paymentStatus === "cod_pending" && (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cod} onChange={(e) => setCod(e.target.checked)} /> Cash collected on delivery</label>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Courier"><input className={inputCls} value={f.courier ?? ""} onChange={(e) => setF({ ...f, courier: e.target.value })} /></Field>
        <Field label="Tracking number"><input className={inputCls} value={f.trackingNumber ?? ""} onChange={(e) => setF({ ...f, trackingNumber: e.target.value })} /></Field>
      </div>
      <Field label="Tracking URL"><input className={inputCls} value={f.trackingUrl ?? ""} placeholder="https://…" onChange={(e) => setF({ ...f, trackingUrl: e.target.value })} /></Field>
      <Field label="Internal note"><textarea className={textareaCls} rows={3} value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
      {result && <Notice tone={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Notice>}
      <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Saving…" : "Update order"}</Button>
    </form>
  );
}
