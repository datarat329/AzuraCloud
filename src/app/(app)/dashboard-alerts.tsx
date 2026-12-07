"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PackageCheck, ShoppingCart } from "lucide-react";

type Offer = { id_proveedor: number; proveedor: string; puntaje: number };
type AlertRow = {
  id_producto: number;
  producto: string;
  existencia: number;
  transito: number;
  punto_reorden: number;
  stock_maximo: number;
  proveedores: Offer[];
};

function bestCommonSupplier(rows: AlertRow[], selectedIds: number[]) {
  const selected = rows.filter((r) => selectedIds.includes(r.id_producto));
  if (selected.length === 0) return null;
  // suppliers that offer ALL selected products
  const common = selected[0].proveedores.filter((p) =>
    selected.every((r) => r.proveedores.some((o) => o.id_proveedor === p.id_proveedor))
  );
  if (common.length === 0) return null;
  // pick highest score, then first
  common.sort((a, b) => b.puntaje - a.puntaje || a.proveedor.localeCompare(b.proveedor));
  return common[0];
}

export function DashboardAlerts({ rows }: { rows: AlertRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);

  const commonSupplier = useMemo(() => bestCommonSupplier(rows, selected), [rows, selected]);

  function canSelect(row: AlertRow) {
    if (selected.includes(row.id_producto)) return true;
    if (selected.length === 0) return row.proveedores.length > 0;
    const nextIds = [...selected, row.id_producto];
    return !!bestCommonSupplier(rows, nextIds);
  }

  function toggle(id: number) {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function generarOrden() {
    if (selected.length === 0) return;
    const best = bestCommonSupplier(rows, selected);
    const params = new URLSearchParams();
    params.set("productos", selected.join(","));
    if (best) params.set("proveedor", String(best.id_proveedor));
    router.push(`/ordenes/nueva?${params.toString()}`);
  }

  return (
    <section className="card">
      <div className="border-b border-slate-100 px-6 py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Alertas de inventario</h2>
            <p className="mt-1 text-sm text-slate-500">Productos que requieren atención. Selecciona varios con un suplidor en común para crear una sola orden.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={generarOrden} disabled={selected.length === 0 || !commonSupplier}>
            <ShoppingCart size={16} /> Generar orden ({selected.length})
          </button>
        </div>
        {selected.length > 0 && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            {commonSupplier
              ? <>Proveedor sugerido: <span className="font-semibold text-slate-900">{commonSupplier.proveedor}</span>{commonSupplier.puntaje ? ` (puntaje ${commonSupplier.puntaje.toFixed(2)})` : ""}. La orden se abrirá con este proveedor seleccionado.</>
              : <>No hay un suplidor en común para la selección actual.</>}
          </div>
        )}
      </div>
      <div className="space-y-4 p-5">
        {rows.map((item) => {
          const available = item.existencia + item.transito;
          const suggested = Math.max(item.stock_maximo - available, 0);
          const checked = selected.includes(item.id_producto);
          const disabled = !canSelect(item);
          const best = item.proveedores.slice().sort((a,b)=>b.puntaje-a.puntaje)[0];
          return (
            <div key={item.id_producto} className={`rounded-xl border p-4 ${checked ? "border-[#1f6feb]/30 bg-[#1f6feb]/5" : "border-amber-100 bg-amber-50/50"} ${disabled ? "opacity-60" : ""}`}>
              <div className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={checked} disabled={disabled} onChange={() => toggle(item.id_producto)} aria-label={`Seleccionar ${item.producto}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.producto}</p>
                      <p className="mt-1 text-xs text-slate-600">Disponible {available} / Reorden {item.punto_reorden}</p>
                      <p className="mt-1 text-xs text-slate-500">Suplidores: {item.proveedores.length > 0 ? item.proveedores.map((p) => p.proveedor).join(", ") : "Sin suplidor asignado"}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-700">Reabastecer</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">Sugerido: {suggested} unidades</p>
                    {best ? (
                      <Link href={`/ordenes/nueva?productos=${item.id_producto}&proveedor=${best.id_proveedor}`} className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Generar orden sugerida</Link>
                    ) : (
                      <span className="text-xs text-amber-700">Asigna un suplidor al producto</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm text-emerald-800">
            No hay productos bajo punto de reorden.
          </div>
        )}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
            <PackageCheck size={16} className="text-emerald-600" />
            Operación del día
          </div>
          <p className="mt-2 text-sm text-slate-500">Monitorea órdenes pendientes, recepciones y ventas desde un solo panel.</p>
        </div>
      </div>
    </section>
  );
}
