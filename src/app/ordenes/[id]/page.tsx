"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  PackageCheck,
  Send,
  XCircle,
} from "lucide-react";
import { initialOrders, statusTone, formatRD, type OrderStatus } from "@/lib/data";

const flow: OrderStatus[] = ["PENDIENTE", "ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"];

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const base = useMemo(() => initialOrders.find((o) => o.id === params.id) ?? initialOrders[0], [params.id]);

  const [status, setStatus] = useState<OrderStatus>(base.status);
  const [reason, setReason] = useState(base.cancelReason ?? "");
  const [receivedQty, setReceivedQty] = useState<number>(base.receivedQty ?? 0);
  const [lot, setLot] = useState(base.lot ?? "LOT-2026-1201");
  const [message, setMessage] = useState("");

  function act(next: OrderStatus, msg: string) {
    setStatus(next);
    setMessage(msg);
  }

  const canApprove = status === "PENDIENTE";
  const canConfirm = status === "ENVIADA";
  const canReceive = status === "ENVIADA" || status === "CONFIRMADA" || status === "PARCIALMENTE_RECIBIDA";
  const isClosed = status === "RECIBIDA" || status === "CANCELADA";

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800">
          <ArrowLeft size={16} /> Volver a órdenes
        </Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#1f6feb]">Detalle de orden</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{base.id}</h1>
            <p className="mt-2 text-sm text-slate-500">{base.product} · {base.provider}</p>
          </div>
          <span className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ${statusTone[status]}`}>
            {status}
          </span>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Información general</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ["Proveedor", base.provider],
                ["Producto", base.product],
                ["Cantidad", `${base.quantity} unidades`],
                ["Precio unitario", formatRD(base.unitPrice)],
                ["Monto total", formatRD(base.total)],
                ["Creada por", base.createdBy],
                ["Fecha de creación", base.createdAt],
                ["Aprobador", base.approvedBy ?? "Pendiente"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k}</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {canApprove && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Aprobación</h2>
              <p className="mt-1 text-sm text-slate-500">Revisa la orden y registra una decisión.</p>
              <div className="mt-4">
                <label className="label">Motivo de rechazo (solo si rechaza)</label>
                <textarea className="input min-h-[96px]" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Indique el motivo" />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="btn btn-primary" onClick={() => act("ENVIADA", "Orden aprobada y emitida al proveedor.")}>
                  <Send size={16} /> Aprobar y emitir
                </button>
                <button className="btn btn-danger" onClick={() => { if (!reason.trim()) { setMessage("Debe indicar un motivo para rechazar la orden."); return; } act("CANCELADA", "Orden rechazada. El motivo quedó registrado."); }}>
                  <XCircle size={16} /> Rechazar
                </button>
              </div>
            </section>
          )}

          {canConfirm && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Confirmación del proveedor</h2>
              <p className="mt-1 text-sm text-slate-500">Registra la confirmación cuando el proveedor acepte la orden.</p>
              <div className="mt-5">
                <button className="btn btn-primary" onClick={() => act("CONFIRMADA", "Confirmación del proveedor registrada.")}>
                  <CheckCircle2 size={16} /> Marcar como confirmada
                </button>
              </div>
            </section>
          )}

          {canReceive && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Recepción de mercancía</h2>
              <p className="mt-1 text-sm text-slate-500">Registra la cantidad recibida y el lote para actualizar el inventario.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Cantidad recibida</label>
                  <input className="input" type="number" value={receivedQty} onChange={(e) => setReceivedQty(Number(e.target.value))} />
                </div>
                <div>
                  <label className="label">Lote</label>
                  <input className="input" value={lot} onChange={(e) => setLot(e.target.value)} />
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-500">Pedido: {base.quantity} unidades. Recibido: {receivedQty} unidades.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    if (receivedQty <= 0 || receivedQty >= base.quantity) { setMessage("Para recepción parcial, la cantidad debe ser mayor a 0 y menor que la cantidad pedida."); return; }
                    act("PARCIALMENTE_RECIBIDA", "Recepción parcial registrada. La orden quedó pendiente del saldo.");
                  }}
                >
                  Registrar recepción parcial
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (receivedQty < base.quantity) { setMessage("Para cerrar la orden, la cantidad recibida debe completar el total pedido."); return; }
                    act("RECIBIDA", "Recepción total registrada. La orden fue cerrada.");
                  }}
                >
                  <PackageCheck size={16} /> Registrar recepción total
                </button>
              </div>
            </section>
          )}

          {isClosed && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Orden cerrada</h2>
              <p className="mt-2 text-sm text-slate-600">
                {status === "RECIBIDA"
                  ? "La orden fue recibida y cerrada correctamente."
                  : `La orden fue cancelada. Motivo: ${reason || "No especificado"}.`}
              </p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Estado del proceso</h2>
            <div className="mt-5 space-y-4">
              {flow.map((step, index) => {
                const currentIndex = flow.indexOf(status);
                const done = status === "CANCELADA" ? false : index <= currentIndex;
                const current = step === status;
                return (
                  <div key={step} className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[#1f6feb] text-white" : "bg-slate-100 text-slate-400"}`}>
                      {done ? <CheckCircle2 size={14} /> : index + 1}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${current ? "text-[#1f6feb]" : done ? "text-slate-900" : "text-slate-400"}`}>{step}</p>
                      {current && <p className="text-xs text-slate-500">Estado actual</p>}
                    </div>
                  </div>
                );
              })}
              {status === "CANCELADA" && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white">
                    <XCircle size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-rose-700">CANCELADA</p>
                    <p className="text-xs text-slate-500">Estado actual</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Resumen</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><FileText size={16} className="text-slate-400" /> Monto: <span className="font-medium text-slate-900">{formatRD(base.total)}</span></div>
              <div className="flex items-center gap-2 text-slate-600"><Clock3 size={16} className="text-slate-400" /> Creada: <span className="font-medium text-slate-900">{base.createdAt}</span></div>
              <div className="flex items-center gap-2 text-slate-600"><PackageCheck size={16} className="text-slate-400" /> Recepción: <span className="font-medium text-slate-900">{receivedQty}/{base.quantity}</span></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
