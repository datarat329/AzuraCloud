"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Eye, Package, PackageX, ShoppingCart } from "lucide-react";
import { SupplierBreakdownModal } from "@/components/supplier-breakdown-modal";
import {
  scoreCommonSuppliers,
  type CommonSupplierScore,
  type ProductEvaluationSummary,
} from "@/lib/scoring-engine";

type Row = {
  key: string;
  id_producto: number;
  nombre: string;
  codigo: string;
  categoria: string;
  almacen: string;
  existencia: number;
  transito: number;
  disponible: number;
  reorden: number;
  estado: string;
  estadoTone: string;
  estadoKey: string;
  ultimoMovimiento: string;
  summary: ProductEvaluationSummary | null;
};

  export function InventarioClient({
    rows,
    total,
    enReorden,
    agotados,
    valorTotal,
  }: {
    rows: Row[];
    total: number;
    enReorden: number;
    agotados: number;
    valorTotal: string;
  }) {
    const router = useRouter();
    const [q, setQ] = useState("");
    const [filtro, setFiltro] = useState("todos");
    const [selected, setSelected] = useState<number[]>([]);
    const [modalProduct, setModalProduct] = useState<ProductEvaluationSummary | null>(null);
    const [modalCommon, setModalCommon] = useState<CommonSupplierScore[] | null>(null);

    const allSummaries = useMemo(
      () => rows.map((r) => r.summary).filter((s): s is ProductEvaluationSummary => !!s),
      [rows]
    );

    const commonEval = useMemo(
      () => scoreCommonSuppliers(selected, allSummaries),
      [selected, allSummaries]
    );

    const filtered = useMemo(() => {
      const t = q.toLowerCase();
      return rows.filter((r) => {
        const matchQ =
          !t ||
          r.nombre.toLowerCase().includes(t) ||
          r.codigo.toLowerCase().includes(t) ||
          r.categoria.toLowerCase().includes(t);
        const matchF =
          filtro === "todos" ||
          (filtro === "reorden" && (r.estadoKey === "reorden" || r.estadoKey === "alerta")) ||
          (filtro === "agotado" && r.estadoKey === "agotado") ||
          (filtro === "ok" && r.estadoKey === "ok") ||
          (filtro === "alerta" && r.estadoKey === "alerta");
        return matchQ && matchF;
      });
    }, [rows, q, filtro]);

    const selectableFiltered = filtered.filter(
      (r) =>
        (r.estadoKey === "reorden" || r.estadoKey === "agotado" || r.estadoKey === "alerta") &&
        (r.summary?.ofertas.length ?? 0) > 0
    );
    const allSelectableChecked =
      selectableFiltered.length > 0 && selectableFiltered.every((r) => selected.includes(r.id_producto));

    function canSelect(row: Row) {
      const isCritical = row.estadoKey === "reorden" || row.estadoKey === "agotado" || row.estadoKey === "alerta";
      if (!isCritical) return false;
      if (selected.includes(row.id_producto)) return true;
      if ((row.summary?.ofertas.length ?? 0) === 0) return false;
      if (selected.length === 0) return true;
      return scoreCommonSuppliers([...selected, row.id_producto], allSummaries).hasCommonOffers;
    }

    function toggle(id: number) {
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }

    function toggleAll() {
      if (allSelectableChecked) {
        const ids = new Set(selectableFiltered.map((r) => r.id_producto));
        setSelected((prev) => prev.filter((id) => !ids.has(id)));
      } else {
        const base = [...selected];
        for (const r of selectableFiltered) {
          if (base.includes(r.id_producto)) continue;
          if (scoreCommonSuppliers([...base, r.id_producto], allSummaries).hasCommonOffers) {
            base.push(r.id_producto);
          }
        }
        setSelected(base);
      }
    }

    function generarOrdenSeleccionados() {
      if (selected.length === 0 || !commonEval.hasCommonOffers) return;
      const params = new URLSearchParams();
      params.set("productos", selected.join(","));
      if (commonEval.recommended) {
        params.set("proveedor", String(commonEval.recommended.id_proveedor));
      }
      router.push(`/ordenes/nueva?${params.toString()}`);
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#1f6feb]">Almacén</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Inventario</h1>
            <p className="mt-2 text-sm text-slate-500">
              Control de stock y decisiones de reabastecimiento basadas en criterios evaluados.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={generarOrdenSeleccionados}
                disabled={selected.length === 0 || !commonEval.hasCommonOffers}
              >
                <ShoppingCart size={16} /> Generar orden ({selected.length})
              </button>
              <Link href="/ordenes/nueva" className="btn btn-primary">
                <ShoppingCart size={16} /> Crear orden de compra
              </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
                <Package size={18} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total artículos</p>
                <p className="text-2xl font-semibold text-slate-900">{total}</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
                <AlertTriangle size={18} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Por reordenar / alerta</p>
                <p className="text-2xl font-semibold text-amber-700">{enReorden}</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-rose-50 p-2 text-rose-600">
                <PackageX size={18} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Agotados</p>
                <p className="text-2xl font-semibold text-rose-700">{agotados}</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Valor inventario</p>
                <p className="text-2xl font-semibold text-slate-900">{valorTotal}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="input flex-1"
              placeholder="Buscar por nombre, código o categoría"
            />
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="input w-full lg:w-56">
              <option value="todos">Todos</option>
              <option value="reorden">Por reordenar / crítico</option>
              <option value="alerta">Solo alerta amarilla</option>
              <option value="agotado">Agotados</option>
              <option value="ok">En estado OK</option>
            </select>
            {selected.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={() => setSelected([])}>
                Limpiar selección
              </button>
            )}
          </div>

          {selected.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <div>
              <span className="font-medium text-slate-900">{selected.length}</span> producto(s) seleccionado(s).{" "}
              {commonEval.recommended ? (
                <span>
                  Proveedor sugerido:{" "}
                  <span className="font-semibold text-slate-900">{commonEval.recommended.razon_social}</span> (
                  {commonEval.recommended.puntajePromedio?.toFixed(2)} / 100 · {commonEval.recommended.reglaResumen}).
                </span>
              ) : (
                <span className="text-amber-700 font-medium">{commonEval.statusMessage}</span>
              )}
            </div>
            {commonEval.hasCommonOffers && (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                onClick={() => setModalCommon(commonEval.commonSuppliers)}
              >
                <Eye size={14} /> Ver desglose de selección
              </button>
            )}
          </div>
        )}
        <p className="mt-2 text-xs text-slate-500">
          Solo se pueden combinar productos en alerta que compartan al menos un suplidor activo en común.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th w-10">
                  <input
                    type="checkbox"
                    checked={allSelectableChecked}
                    onChange={toggleAll}
                    aria-label="Seleccionar todos"
                  />
                </th>
                <th className="th">Producto</th>
                <th className="th">Almacén</th>
                <th className="th">Stock actual</th>
                <th className="th">En tránsito</th>
                <th className="th">Disponible</th>
                <th className="th">Punto reorden</th>
                <th className="th">Estado</th>
                <th className="th">Suplidor sugerido (criterios)</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => {
                const isCritical = r.estadoKey === "reorden" || r.estadoKey === "agotado" || r.estadoKey === "alerta";
                const allowed = canSelect(r);
                const summary = r.summary;
                const offers = summary?.ofertas || [];
                const best = summary?.recomendado || null;

                return (
                  <tr key={r.key} className="hover:bg-slate-50/60">
                    <td className="td">
                      <input
                        type="checkbox"
                        checked={selected.includes(r.id_producto)}
                        disabled={!allowed}
                        onChange={() => toggle(r.id_producto)}
                        aria-label={`Seleccionar ${r.nombre}`}
                        title={
                          !isCritical
                            ? "Solo productos en alerta/reorden"
                            : offers.length === 0
                            ? "Sin suplidor asignado"
                            : !allowed
                            ? "No comparte suplidor común con la selección"
                            : ""
                        }
                      />
                    </td>
                    <td className="td">
                      <p className="font-medium text-slate-900">{r.nombre}</p>
                      <p className="text-xs text-slate-500">
                        {r.codigo} | {r.categoria}
                      </p>
                    </td>
                    <td className="td">{r.almacen}</td>
                    <td className="td">{r.existencia}</td>
                    <td className="td">{r.transito}</td>
                    <td className="td font-medium text-slate-900">{r.disponible}</td>
                    <td className="td">{r.reorden}</td>
                    <td className="td">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${r.estadoTone}`}
                      >
                        {r.estado}
                      </span>
                    </td>
                    <td className="td">
                      {best ? (
                        <div>
                          <p className="font-medium text-slate-900">{best.razon_social}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{best.puntajeTotal?.toFixed(2)} / 100</span>
                            {summary && (
                              <button
                                type="button"
                                onClick={() => setModalProduct(summary)}
                                className="inline-flex items-center gap-1 font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                              >
                                <Eye size={12} /> Desglose
                              </button>
                            )}
                          </div>
                        </div>
                      ) : offers.length > 0 && summary ? (
                        <div>
                          <span className="text-xs font-medium text-amber-700">Sin evaluación suficiente</span>
                          <button
                            type="button"
                            onClick={() => setModalProduct(summary)}
                            className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                          >
                            <Eye size={12} /> Ver motivo ({offers.length})
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-700">Sin suplidor</span>
                      )}
                    </td>
                    <td className="td">
                      {isCritical ? (
                        best ? (
                          <Link
                            href={`/ordenes/nueva?productos=${r.id_producto}&proveedor=${best.id_proveedor}`}
                            className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]"
                          >
                            Generar orden
                          </Link>
                        ) : offers.length > 0 ? (
                          <Link
                            href={`/ordenes/nueva?productos=${r.id_producto}`}
                            className="text-xs font-medium text-slate-600 hover:text-[#1f6feb]"
                          >
                            Orden manual
                          </Link>
                        ) : (
                          <span className="text-xs text-amber-700">Asignar suplidor</span>
                        )
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td className="td py-10 text-center text-slate-500" colSpan={10}>
                    No hay registros para el filtro seleccionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SupplierBreakdownModal
        open={!!modalProduct}
        onClose={() => setModalProduct(null)}
        productSummary={modalProduct}
      />
      <SupplierBreakdownModal
        open={!!modalCommon}
        onClose={() => setModalCommon(null)}
        commonSuppliers={modalCommon || undefined}
        highlightedSupplierId={commonEval.recommended?.id_proveedor}
      />
    </div>
        );
}
