"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import type {
  CommonSupplierScore,
  CriterionScoreBreakdown,
  EvaluationStatus,
  ProductEvaluationSummary,
} from "@/lib/scoring-engine";

export function statusBadgeClass(estado: EvaluationStatus) {
  switch (estado) {
    case "COMPLETA":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "PARCIAL":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    case "INSUFICIENTE":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "NO_CUMPLE_MINIMO":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    case "SIN_CRITERIOS":
    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

export function statusLabel(estado: EvaluationStatus) {
  switch (estado) {
    case "COMPLETA":
      return "Completa (Apto)";
    case "PARCIAL":
      return "Parcial (Apto)";
    case "INSUFICIENTE":
      return "Evaluación insuficiente";
    case "NO_CUMPLE_MINIMO":
      return "No cumple mínimo";
    case "SIN_CRITERIOS":
      return "Sin criterios";
    default:
      return estado;
  }
}

function BreakdownTable({ desglose }: { desglose: CriterionScoreBreakdown[] }) {
  if (desglose.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        No hay criterios configurados para calcular el desglose de este producto.
      </div>
    );
  }
  const totalAporte = desglose.reduce((acc, d) => acc + d.aporte, 0);
  return (
    <div className="overflow-auto rounded-xl border border-slate-200">
      <table className="min-w-full text-xs">
        <thead className="bg-slate-50/90">
          <tr>
            <th className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide text-slate-500">Criterio</th>
            <th className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide text-slate-500">Origen / Nivel</th>
            <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide text-slate-500">Peso</th>
            <th className="px-3 py-2.5 text-left font-semibold uppercase tracking-wide text-slate-500">Valor fuente</th>
            <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide text-slate-500">Norm. (0-100)</th>
            <th className="px-3 py-2.5 text-right font-semibold uppercase tracking-wide text-slate-500">Aporte</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {desglose.map((d) => (
            <tr key={d.id_criterio} className={d.faltante || d.incumpleMinimo ? "bg-rose-50/40" : ""}>
              <td className="px-3 py-2.5">
                <p className="font-semibold text-slate-900">{d.nombre}</p>
                {/* <p className="text-[11px] text-slate-500">
                  {d.direccion === "MENOR_MEJOR" ? "Menor mejor" : "Mayor mejor"} · {d.formulaNota}
                </p> */}
              </td>
              <td className="px-3 py-2.5">
                <p className="text-slate-700">{d.origenNombre}</p>
                <p className="text-[11px] text-slate-500">
                  Nivel {d.nivel}
                  {d.obligatorio ? " · Obligatorio" : " · Opcional"}
                </p>
              </td>
              <td className="px-3 py-2.5 text-right font-medium text-slate-800">{d.peso.toFixed(1)}%</td>
              <td className="px-3 py-2.5">
                {d.faltante ? (
                  <span className="font-semibold text-rose-600">Faltante</span>
                ) : (
                  <div>
                    <span className={`font-semibold ${d.incumpleMinimo ? "text-rose-700" : "text-slate-900"}`}>
                      {d.valorBruto} {d.unidad || ""}
                    </span>
                    {d.incumpleMinimo && d.valor_minimo_aceptable !== null && (
                      <span className="block text-[11px] text-rose-600">
                        Incumple límite ({d.direccion === "MAYOR_MEJOR" ? ">=" : "<="} {d.valor_minimo_aceptable})
                      </span>
                    )}
                    <span className="block text-[11px] text-slate-500">{d.fuente}</span>
                  </div>
                )}
              </td>
              <td className="px-3 py-2.5 text-right font-medium text-slate-800">{d.valorNormalizado.toFixed(2)}</td>
              <td className="px-3 py-2.5 text-right font-semibold text-slate-900">{d.aporte.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50/90 border-t border-slate-200">
          <tr>
            <td colSpan={2} className="px-3 py-2.5 font-semibold text-slate-700">
              Total ponderado (Suma de Peso x Normalizado / 100)
            </td>
            <td className="px-3 py-2.5 text-right font-semibold text-slate-800">
              {desglose.reduce((a, d) => a + d.peso, 0).toFixed(1)}%
            </td>
            <td colSpan={2} />
            <td className="px-3 py-2.5 text-right text-sm font-bold text-[#1f6feb]">
              {totalAporte.toFixed(2)}&nbsp;/&nbsp;100
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function SupplierBreakdownModal({
  open,
  onClose,
  title,
  productSummary,
  commonSuppliers,
  highlightedSupplierId,
  onSelectSupplier,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  productSummary?: ProductEvaluationSummary | null;
  commonSuppliers?: CommonSupplierScore[];
  highlightedSupplierId?: number | null;
  onSelectSupplier?: (supplierId: number) => void;
}) {
  const [selectedSuppId, setSelectedSuppId] = useState<number>(0);

  if (!open) return null;

  const isMulti = !productSummary && Array.isArray(commonSuppliers);
  const candidates = isMulti ? commonSuppliers || [] : productSummary?.ofertas || [];
  const activeSuppId =
    selectedSuppId && candidates.some((c) => c.id_proveedor === selectedSuppId)
      ? selectedSuppId
      : highlightedSupplierId && candidates.some((c) => c.id_proveedor === highlightedSupplierId)
        ? highlightedSupplierId
        : candidates[0]?.id_proveedor || 0;

  const activeCandidate = candidates.find((c) => c.id_proveedor === activeSuppId) || null;

  return (
    <ModalShell
      open={open}
      title={title || (productSummary ? `Comparar suplidores: ${productSummary.productoNombre}` : "Comparar suplidores")}
      subtitle="Comparativa por criterios configurados para esta selección."
      onClose={onClose}
      maxWidth="max-w-6xl"
    >
      <div className="space-y-5">
        {/* <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <div className="flex items-start gap-2">
            <Scale size={16} className="mt-0.5 shrink-0 text-[#1f6feb]" />
            <div>
              <p className="font-semibold text-slate-900">Regla de puntuación y selección</p>
              <p className="mt-1">
                Cada criterio se normaliza de 0 a 100 (mayor mejor o menor mejor según su naturaleza) y aporta{" "}
                <span className="font-mono font-semibold">aporte = normalizado x peso / 100</span>. Los criterios
                obligatorios o de nivel Crítico faltantes o por debajo del mínimo aceptable bloquean la recomendación
                automática. En empate, prioriza mayor puntaje en criterios Críticos, luego Altos, menor precio y menor plazo.
              </p>
            </div>
          </div>
        </div> */}



        <div>
          <div className="mb-2 flex flex-wrap justify-between items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ranking de suplidores candidatos ({candidates.length})
            </p>
            <div className="flex items-center gap-2">
              {productSummary && (
                <div>
                  {productSummary.recomendado ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 size={14} /> Recomendado: {productSummary.recomendado.razon_social} ({productSummary.recomendado.puntajeTotal?.toFixed(2)} / 100)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                      <AlertCircle size={14} /> Sin evaluación suficiente
                    </span>
                  )}
                </div>
              )}
              {onSelectSupplier && activeCandidate && (
                <button
                  type="button"
                  onClick={() => onSelectSupplier(activeCandidate.id_proveedor)}
                  className="btn btn-primary h-8 px-3 text-xs"
                >
                  Seleccionar este suplidor
                </button>
              )}
            </div>
          </div>
          {candidates.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              No existen ofertas activas de suplidores para esta selección.
            </div>
          ) : (
            <div className="grid gap-2 md:grid-cols-2">
              {candidates.map((c, idx) => {
                const score = isMulti
                  ? (c as CommonSupplierScore).puntajePromedio
                  : (c as ProductEvaluationSummary["ofertas"][number]).puntajeTotal;
                const selected = c.id_proveedor === activeSuppId;
                return (
                  <button
                    key={c.id_proveedor}
                    type="button"
                    onClick={() => setSelectedSuppId(c.id_proveedor)}
                    className={`rounded-xl border p-3.5 text-left transition ${selected
                      ? "border-[#1f6feb] bg-[#1f6feb]/5 ring-2 ring-[#1f6feb]/15"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          #{idx + 1} {c.razon_social}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {isMulti
                            ? `Precio ref. suma: RD$ ${(c as CommonSupplierScore).precioReferenciaTotal.toLocaleString("es-DO", { minimumFractionDigits: 2 })} · Plazo máx: ${(c as CommonSupplierScore).plazoMaxDias} días`
                            : `Oferta: RD$ ${(c as ProductEvaluationSummary["ofertas"][number]).precio_unitario.toLocaleString("es-DO", { minimumFractionDigits: 2 })} · ${(c as ProductEvaluationSummary["ofertas"][number]).tiempo_entrega_dias} días · MOQ ${(c as ProductEvaluationSummary["ofertas"][number]).cantidad_minima_pedido}`}
                        </p>
                        <p className="mt-2 text-xs text-slate-600">{c.motivoEstado}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold text-slate-900">
                          {score !== null ? `${score.toFixed(2)}` : "N/A"}
                          <span className="text-xs font-normal text-slate-400">&nbsp;/&nbsp;100</span>
                        </p>
                        <span className={`mt-0 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusBadgeClass(c.estado)}`}>
                          {statusLabel(c.estado)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {activeSuppId > 0 && !isMulti && productSummary && (() => {
          const item = productSummary.ofertas.find((o) => o.id_proveedor === activeSuppId);
          if (!item) return null;
          return (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900">Desglose por criterio: {item.razon_social}</h4>
                <span className="text-xs text-slate-500">{item.reglaResumen}</span>
              </div>
              {!item.apto && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                  <span>{item.motivoEstado}</span>
                </div>
              )}
              <BreakdownTable desglose={item.desglose} />
            </div>
          );
        })()}

        {activeSuppId > 0 && isMulti && commonSuppliers && (() => {
          const item = commonSuppliers.find((o) => o.id_proveedor === activeSuppId);
          if (!item) return null;
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900">
                  Detalle multi-producto: {item.razon_social}
                </h4>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Info size={14} /> {item.reglaResumen}
                </span>
              </div>
              {item.productos.map((prod) => (
                <div key={prod.id_producto} className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{prod.productoNombre}</p>
                      <p className="text-xs text-slate-500">
                        RD$ {prod.precio_unitario.toLocaleString("es-DO", { minimumFractionDigits: 2 })} · {prod.tiempo_entrega_dias} días · {prod.motivoEstado}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusBadgeClass(prod.estado)}`}>
                        {statusLabel(prod.estado)}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {prod.puntajeTotal !== null ? `${prod.puntajeTotal.toFixed(2)} / 100` : "N/A"}
                      </span>
                    </div>
                  </div>
                  <BreakdownTable desglose={prod.desglose} />
                </div>
              ))}
            </div>
          );
        })()}
      </div>
    </ModalShell>
  );
}
