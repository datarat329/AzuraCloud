"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, PackageCheck, ShoppingCart } from "lucide-react";
import { SupplierBreakdownModal } from "@/components/supplier-breakdown-modal";
import {
  scoreCommonSuppliers,
  type CommonSupplierScore,
  type ProductEvaluationSummary,
} from "@/lib/scoring-engine";

type AlertRow = {
  id_producto: number;
  producto: string;
  existencia: number;
  transito: number;
  punto_reorden: number;
  stock_maximo: number;
  summary: ProductEvaluationSummary | null;
};

export function DashboardAlerts({ rows }: { rows: AlertRow[] }) {
  const router = useRouter();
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

  function canSelect(row: AlertRow) {
    if (selected.includes(row.id_producto)) return true;
    const offersCount = row.summary?.ofertas.length ?? 0;
    if (offersCount === 0) return false;
    if (selected.length === 0) return true;
    return scoreCommonSuppliers([...selected, row.id_producto], allSummaries).hasCommonOffers;
  }

  function toggle(id: number) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function generarOrden() {
    if (selected.length === 0 || !commonEval.hasCommonOffers) return;
    const params = new URLSearchParams();
    params.set("productos", selected.join(","));
    if (commonEval.recommended) {
      params.set("proveedor", String(commonEval.recommended.id_proveedor));
    }
    router.push(`/ordenes/nueva?${params.toString()}`);
  }

  return (
    <section className="card">
      <div className="border-b border-slate-100 px-6 py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Alertas de inventario</h2>
            <p className="mt-1 text-sm text-slate-500">
              Selecciona productos con suplidor en común. La recomendación se calcula con los criterios configurados por categoría/producto.
            </p>
          </div>
            <button
              type="button"
              className="btn btn-secondary shrink-0"
              onClick={generarOrden}
              disabled={selected.length === 0 || !commonEval.hasCommonOffers}
            >
              <ShoppingCart size={16} /> Generar orden ({selected.length})
            </button>
        </div>

        {selected.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <div>
              {commonEval.recommended ? (
                <>
                  Suplidor recomendado:{" "}
                  <span className="font-semibold text-slate-900">{commonEval.recommended.razon_social}</span> (
                  {commonEval.recommended.puntajePromedio?.toFixed(2)} / 100) · {commonEval.recommended.reglaResumen}
                </>
              ) : (
                <span className="text-amber-700 font-medium">{commonEval.statusMessage}</span>
              )}
            </div>
            {commonEval.hasCommonOffers && (
              <button
                type="button"
                className="inline-flex items-center gap-1 font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                onClick={() => setModalCommon(commonEval.commonSuppliers)}
              >
                <Eye size={14} /> Ver desglose
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4 p-5">
        {rows.map((item) => {
          const available = item.existencia + item.transito;
          const suggested = Math.max(item.stock_maximo - available, 0);
          const checked = selected.includes(item.id_producto);
          const disabled = !canSelect(item);
          const summary = item.summary;
          const offers = summary?.ofertas || [];
          const best = summary?.recomendado || null;

          return (
            <div
              key={item.id_producto}
              className={`rounded-xl border p-4 ${
                checked ? "border-[#1f6feb]/30 bg-[#1f6feb]/5" : "border-amber-100 bg-amber-50/50"
              } ${disabled ? "opacity-60" : ""}`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggle(item.id_producto)}
                  aria-label={`Seleccionar ${item.producto}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.producto}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        Disponible {available} / Reorden {item.punto_reorden} · Sugerido: {suggested} unds
                      </p>
                      {best ? (
                        <p className="mt-1 text-xs text-slate-700">
                          Sugerido: <span className="font-semibold text-slate-900">{best.razon_social}</span> (
                          {best.puntajeTotal?.toFixed(2)} / 100) · {best.reglaResumen}
                        </p>
                      ) : offers.length > 0 ? (
                        <p className="mt-1 text-xs text-amber-700">
                          {summary?.mensajeGeneral || "Sin evaluación suficiente para recomendar suplidor."}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-amber-700">Sin suplidores activos asignados</p>
                      )}
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-700">
                      Reabastecer
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {offers.length > 0 && summary ? (
                      <button
                        type="button"
                        onClick={() => setModalProduct(summary)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-[#1f6feb]"
                      >
                        <Eye size={13} /> Ver desglose ({offers.length} supl.)
                      </button>
                    ) : (
                      <span />
                    )}

                    {best ? (
                      <Link
                        href={`/ordenes/nueva?productos=${item.id_producto}&proveedor=${best.id_proveedor}`}
                        className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                      >
                        Generar orden sugerida
                      </Link>
                    ) : offers.length > 0 ? (
                      <Link
                        href={`/ordenes/nueva?productos=${item.id_producto}`}
                        className="text-xs font-medium text-slate-600 hover:text-[#1f6feb]"
                      >
                        Abrir orden manual
                      </Link>
                    ) : (
                      <Link href="/proveedores" className="text-xs font-medium text-amber-700 hover:underline">
                        Asignar suplidor
                      </Link>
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
          <p className="mt-2 text-sm text-slate-500">
            Las recomendaciones se calculan automáticamente a partir de los criterios ponderados por categoría y producto.
          </p>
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
    </section>
        );
}
