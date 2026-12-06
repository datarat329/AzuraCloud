"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Calculator, CheckCircle2, ShieldCheck } from "lucide-react";
import { inventory, providers, formatRD } from "@/lib/data";

const product = inventory[0];
const selectedProvider = providers[0];

export default function NewOrderPage() {
  const available = product.existence + product.inTransit;
  const suggested = Math.max(product.maxStock - available, 0);
  const adjusted = Math.max(suggested, product.providerMin);

  const [quantity, setQuantity] = useState(adjusted);
  const [unitPrice, setUnitPrice] = useState(1050);
  const [threshold, setThreshold] = useState(50000);
  const [saved, setSaved] = useState<"PENDIENTE" | "ENVIADA" | null>(null);

  const total = quantity * unitPrice;
  const initialStatus = useMemo(() => (total > threshold ? "PENDIENTE" : "ENVIADA"), [total, threshold]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800">
          <ArrowLeft size={16} /> Volver a órdenes
        </Link>
        <p className="mt-4 text-sm font-medium text-[#1f6feb]">Compras</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Nueva orden de compra</h1>
        <p className="mt-2 text-sm text-slate-500">Genera una orden a partir de una alerta de reabastecimiento.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Datos de la orden</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Producto</label>
              <input className="input bg-slate-50" value={product.product} readOnly />
            </div>
            <div>
              <label className="label">Proveedor seleccionado</label>
              <input className="input bg-slate-50" value={selectedProvider.name} readOnly />
            </div>
            <div>
              <label className="label">Cantidad</label>
              <input className="input" type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Precio unitario (RD$)</label>
              <input className="input" type="number" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Monto total</label>
              <input className="input bg-slate-50 font-semibold" value={formatRD(total)} readOnly />
            </div>
            <div>
              <label className="label">Umbral de aprobación (RD$)</label>
              <input className="input" type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#1f6feb]/15 bg-[#1f6feb]/5 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1f6feb]">
              <ShieldCheck size={18} />
              Estado inicial calculado
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-900">{initialStatus}</p>
            <p className="mt-2 text-sm text-slate-600">
              {initialStatus === "PENDIENTE"
                ? "El monto supera el umbral configurado. La orden quedará pendiente de aprobación."
                : "El monto no supera el umbral. La orden puede emitirse directamente."}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="btn btn-primary" onClick={() => setSaved(initialStatus)}>
              Guardar orden
            </button>
            <Link href="/ordenes" className="btn btn-secondary">Cancelar</Link>
          </div>

          {saved && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 size={18} />
              Orden OC-2026-020 guardada con estado {saved}.
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Calculator size={18} className="text-[#1f6feb]" />
              Cálculo de reabastecimiento
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Existencia actual", `${product.existence} unds`],
                ["En tránsito", `${product.inTransit} unds`],
                ["Disponible", `${available} unds`],
                ["Punto de reorden", `${product.reorderPoint} unds`],
                ["Stock máximo", `${product.maxStock} unds`],
                ["Cantidad sugerida", `${suggested} unds`],
                ["Ajuste por mínimo proveedor", `${adjusted} unds`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-slate-900">Proveedor recomendado</h2>
            <p className="mt-3 text-lg font-semibold text-slate-900">{selectedProvider.name}</p>
            <p className="mt-1 text-sm text-slate-500">Puntaje total: {selectedProvider.totalScore.toFixed(2)}</p>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p>Cumplimiento: {selectedProvider.fulfillment}%</p>
              <p>Plazo: {selectedProvider.leadTimeDays} días</p>
              <p>Calidad: {selectedProvider.quality}%</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
