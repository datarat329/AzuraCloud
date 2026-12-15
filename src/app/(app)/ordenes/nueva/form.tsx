"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Eye,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { createOrder } from "@/lib/actions/core";
import { EntityPickerModal } from "@/components/entity-picker-modal";
import { SupplierBreakdownModal, statusBadgeClass, statusLabel } from "@/components/supplier-breakdown-modal";
import { scoreCommonSuppliers, type ProductEvaluationSummary } from "@/lib/scoring-engine";

type Prod = {
  id: number;
  nombre: string;
  codigo: string;
  existencia: number;
  transito: number;
  reorden: number;
  maximo: number;
  costo: number;
};
type Prov = {
  id: number;
  nombre: string;
  rnc: string;
  puntajePromedioGlobal: number | null;
  productos: { id_producto: number; precio: number; plazo: number; min: number }[];
};
type Line = {
  id_producto: number;
  nombre: string;
  codigo: string;
  cantidad: number;
  precio_unitario: number;
  min: number;
  sugerida: number;
  existencia: number;
  transito: number;
  reorden: number;
  maximo: number;
};

  export function NewOrderForm({
    productos,
    proveedores,
    evalSummaries,
    umbralAprobacion,
    initialProductIds,
    initialProviderId,
  }: {
    productos: Prod[];
    proveedores: Prov[];
    evalSummaries: ProductEvaluationSummary[];
    umbralAprobacion: number;
    initialProductIds?: number[];
    initialProviderId?: number;
  }) {
    const router = useRouter();
    const [pending, start] = useTransition();
    const [openBreakdown, setOpenBreakdown] = useState(false);

    const initialCommonEval = useMemo(() => {
      const ids = (initialProductIds || []).filter((n) => n > 0);
      if (ids.length === 0) return null;
      return scoreCommonSuppliers(ids, evalSummaries);
    }, [initialProductIds, evalSummaries]);

    const [providerId, setProviderId] = useState<number>(() => {
      const pid = Number(initialProviderId || 0);
      if (pid && proveedores.some((p) => p.id === pid)) return pid;
      if (initialCommonEval?.recommended) return initialCommonEval.recommended.id_proveedor;
      return 0;
    });

    const [openProd, setOpenProd] = useState(false);
    const [openProv, setOpenProv] = useState(false);
    const [msg, setMsg] = useState<string>("");
    const [lines, setLines] = useState<Line[]>(() => {
      const ids = (initialProductIds || []).filter((n) => n > 0);
      if (ids.length === 0) return [];
      const pid = Number(initialProviderId || 0) || (initialCommonEval?.recommended?.id_proveedor ?? 0);
      const prov = proveedores.find((p) => p.id === pid) || null;
      const out: Line[] = [];
      for (const id of ids) {
        if (out.some((l) => l.id_producto === id)) continue;
        const p = productos.find((x) => x.id === id);
        if (!p) continue;
        const available = p.existencia + p.transito;
        const sugerida = Math.max(p.maximo - available, 0) || 1;
        const offer = prov?.productos.find((x) => x.id_producto === p.id);
        if (prov && !offer) continue;
        const min = offer?.min ?? 1;
        const cantidad = Math.max(sugerida, min, 1);
        const precio = offer?.precio ?? p.costo;
        out.push({
          id_producto: p.id,
          nombre: p.nombre,
          codigo: p.codigo,
          cantidad,
          precio_unitario: precio,
          min,
          sugerida,
          existencia: p.existencia,
          transito: p.transito,
          reorden: p.reorden,
          maximo: p.maximo,
        });
      }
      return out;
    });

    const [activeLine, setActiveLine] = useState<number>(() => {
      const ids = (initialProductIds || []).filter((n) => n > 0);
      return ids[0] || 0;
    });

    const selectedProvider = proveedores.find((p) => p.id === providerId) || null;
    const lineProductIds = useMemo(() => lines.map((l) => l.id_producto), [lines]);

    const commonEval = useMemo(
      () => scoreCommonSuppliers(lineProductIds, evalSummaries),
      [lineProductIds, evalSummaries]
    );

    const selectedCommonScore = useMemo(
      () => commonEval.commonSuppliers.find((s) => s.id_proveedor === providerId) || null,
      [commonEval, providerId]
    );

    const proveedorOptions = useMemo(() => {
      return proveedores
        .map((p) => {
          const offered = lines.filter((l) => p.productos.some((pp) => pp.id_producto === l.id_producto)).length;
          const commonMatch = commonEval.commonSuppliers.find((c) => c.id_proveedor === p.id) || null;
          const score = commonMatch ? commonMatch.puntajePromedio : p.puntajePromedioGlobal;
          return {
            ...p,
            offered,
            commonMatch,
            score,
            apto: commonMatch ? commonMatch.apto : score !== null,
            estadoEval: commonMatch ? commonMatch.estado : score !== null ? "COMPLETA" : "SIN_CRITERIOS",
          };
        })
      .sort((a, b) => {
      if (b.offered !== a.offered) return b.offered - a.offered;
      if (a.apto !== b.apto) return a.apto ? -1 : 1;
      return (b.score ?? -1) - (a.score ?? -1);
    });
  }, [proveedores, lines, commonEval]);

  function offerFor(productId: number, provId: number) {
    const prov = proveedores.find((p) => p.id === provId);
    return prov?.productos.find((x) => x.id_producto === productId) || null;
  }

  function isOfferedBySelected(productId: number) {
    if (!providerId) return false;
    return !!offerFor(productId, providerId);
  }

  function addProduct(prod: Prod) {
    if (!providerId) {
      setMsg("Selecciona primero un proveedor.");
      return;
    }
    const pp = offerFor(prod.id, providerId);
    if (!pp) {
      setMsg("El proveedor seleccionado no suministra este producto.");
      return;
    }
    if (lines.some((l) => l.id_producto === prod.id)) {
      setActiveLine(prod.id);
      setOpenProd(false);
      return;
    }
    const available = prod.existencia + prod.transito;
    const sugerida = Math.max(prod.maximo - available, 0);
    const min = pp.min ?? 1;
    const cantidad = Math.max(sugerida, min, 1);
    const line: Line = {
      id_producto: prod.id,
      nombre: prod.nombre,
      codigo: prod.codigo,
      cantidad,
      precio_unitario: pp.precio,
      min,
      sugerida,
      existencia: prod.existencia,
      transito: prod.transito,
      reorden: prod.reorden,
      maximo: prod.maximo,
    };
    setLines((prev) => [...prev, line]);
    setActiveLine(prod.id);
    setOpenProd(false);
    setMsg("");
  }

  function updateLine(id: number, patch: Partial<Pick<Line, "cantidad" | "precio_unitario">>) {
    setLines((prev) => prev.map((l) => (l.id_producto === id ? { ...l, ...patch } : l)));
  }

  function removeLine(id: number) {
    setLines((prev) => prev.filter((l) => l.id_producto !== id));
    if (activeLine === id) setActiveLine(0);
  }

  function onSelectProvider(row: { id: number }) {
    const prov = proveedores.find((p) => p.id === row.id);
    const allowed = new Set((prov?.productos || []).map((pp) => pp.id_producto));
    setProviderId(row.id);
    const removedCount = lines.filter((l) => !allowed.has(l.id_producto)).length;
    setLines((prev) => {
      const kept = prev.filter((l) => allowed.has(l.id_producto));
      return kept.map((l) => {
        const pp = prov?.productos.find((x) => x.id_producto === l.id_producto);
        if (!pp) return l;
        const min = pp.min ?? 1;
        const cantidad = Math.max(l.cantidad, min, l.sugerida || 0) || min || 1;
        return { ...l, precio_unitario: pp.precio, min, cantidad };
      });
    });
    if ((prov?.productos || []).length === 0) {
      setMsg("Este proveedor no tiene productos asignados. Asigna productos en el módulo Proveedores.");
    } else if (removedCount > 0) {
      setMsg(`Se quitaron ${removedCount} producto(s) que no son ofertados por este proveedor.`);
    } else {
      setMsg("");
    }
  }

  const total = lines.reduce((a, l) => a + (Number(l.cantidad) || 0) * (Number(l.precio_unitario) || 0), 0);
  const estado = total > umbralAprobacion ? "PENDIENTE" : "ENVIADA";
  const active = lines.find((l) => l.id_producto === activeLine) || lines[0] || null;
  const activeAvailable = active ? active.existencia + active.transito : 0;
  const offeredProductIds = new Set((selectedProvider?.productos || []).map((p) => p.id_producto));
  const availableProducts = providerId ? productos.filter((p) => offeredProductIds.has(p.id)) : [];
  const missingOfferLines = lines.filter((l) => !isOfferedBySelected(l.id_producto));

  function submit() {
    setMsg("");
    if (!providerId) {
      setMsg("Selecciona un proveedor.");
      return;
    }
    if (lines.length === 0) {
      setMsg("Agrega al menos un producto.");
      return;
    }
    if (lines.some((l) => l.cantidad <= 0)) {
      setMsg("Todas las cantidades deben ser mayores a 0.");
      return;
    }
    if (lines.some((l) => l.min > 0 && l.cantidad < l.min)) {
      setMsg("Hay productos con cantidad menor al mínimo del proveedor.");
      return;
    }
    if (missingOfferLines.length > 0) {
      setMsg("Hay productos que no están ofertados por el proveedor seleccionado.");
      return;
    }
    const fd = new FormData();
    fd.set("id_proveedor", String(providerId));
    fd.set(
      "items",
      JSON.stringify(
        lines.map((l) => ({
          id_producto: l.id_producto,
          cantidad: Number(l.cantidad),
          precio_unitario: Number(l.precio_unitario),
        }))
      )
    );
    start(async () => {
      try {
        const res = await createOrder(fd);
        setMsg(`Orden ${res.numero} creada con estado ${res.estado}.`);
        router.push(`/ordenes/${res.id}`);
        router.refresh();
      } catch (e: unknown) {
        setMsg(e instanceof Error ? e.message : "Error al crear la orden");
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <section className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Datos de la orden</h2>
            <p className="mt-1 text-sm text-slate-500">Un proveedor, múltiples productos compatibles en una sola orden.</p>
          </div>
          {lines.length > 0 && commonEval.hasCommonOffers && (
            <button
              type="button"
              onClick={() => setOpenBreakdown(true)}
              className="btn btn-secondary py-2 text-xs"
            >
              <Eye size={15} /> Comparar suplidores y desglose
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label">Proveedor</label>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                readOnly
                value={selectedProvider ? selectedProvider.nombre : ""}
                placeholder="Seleccionar proveedor"
              />
              <button type="button" className="btn btn-secondary" onClick={() => setOpenProv(true)}>
                <Search size={16} /> Seleccionar
              </button>
            </div>

            {selectedProvider ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span>RNC: {selectedProvider.rnc || "-"}</span>
                <span>·</span>
                <span>Productos ofertados: {selectedProvider.productos.length}</span>
                {selectedCommonScore ? (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-slate-900">
                      Puntaje en selección: {selectedCommonScore.puntajePromedio?.toFixed(2) ?? "N/A"} / 100
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusBadgeClass(
                        selectedCommonScore.estado
                      )}`}
                    >
                      {statusLabel(selectedCommonScore.estado)}
                    </span>
                  </>
                ) : selectedProvider.puntajePromedioGlobal !== null ? (
                  <>
                    <span>·</span>
                    <span>Promedio general: {selectedProvider.puntajePromedioGlobal.toFixed(2)} / 100</span>
                  </>
                ) : (
                  <>
                    <span>·</span>
                    <span className="text-amber-700">Sin evaluación suficiente</span>
                  </>
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-amber-700">
                Selecciona un proveedor para ver los productos que suministra.
              </p>
            )}

            {lines.length > 0 && commonEval.recommended && commonEval.recommended.id_proveedor !== providerId && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
                <span>
                  Sugerencia por criterios: <strong>{commonEval.recommended.razon_social}</strong> obtuvo{" "}
                  <strong>{commonEval.recommended.puntajePromedio?.toFixed(2)} / 100</strong> para los productos actuales.
                </span>
                <button
                  type="button"
                  onClick={() => onSelectProvider({ id: commonEval.recommended!.id_proveedor })}
                  className="font-semibold text-[#1f6feb] hover:underline"
                >
                  Aplicar recomendado
                </button>
              </div>
            )}

            {lines.length > 0 && !commonEval.recommended && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{commonEval.statusMessage}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Productos de la orden</h3>
            <p className="text-xs text-slate-500">
              Solo se pueden agregar productos ofertados por el proveedor seleccionado.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (!providerId) {
                setMsg("Selecciona primero un proveedor.");
                return;
              }
              setOpenProd(true);
            }}
          >
            <Plus size={16} /> Agregar producto
          </button>
        </div>

        <div className="mt-3 overflow-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Sugerida</th>
                <th className="th">Cantidad</th>
                <th className="th">Precio (RD$)</th>
                <th className="th">Subtotal</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((l) => (
                  <tr
                    key={l.id_producto}
                    className={`hover:bg-slate-50/60 ${activeLine === l.id_producto ? "bg-[#1f6feb]/5" : ""}`}
                    onClick={() => setActiveLine(l.id_producto)}
                  >
                    <td className="td">
                      <div className="font-medium text-slate-900">{l.nombre}</div>
                      <div className="text-xs text-slate-500">
                        {l.codigo}
                        {l.min > 1 ? ` | Min. proveedor: ${l.min}` : ""}
                      </div>
                    </td>
                    <td className="td text-slate-600">{l.sugerida}</td>
                    <td className="td">
                      <input
                        type="number"
                        min={l.min || 1}
                        className="input h-9 w-24"
                        value={l.cantidad}
                        onChange={(e) => updateLine(l.id_producto, { cantidad: Number(e.target.value) })}
                      />
                    </td>
                    <td className="td">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        className="input h-9 w-28"
                        value={l.precio_unitario}
                        onChange={(e) => updateLine(l.id_producto, { precio_unitario: Number(e.target.value) })}
                      />
                    </td>
                    <td className="td font-medium text-slate-900">
                      RD$ {(l.cantidad * l.precio_unitario).toLocaleString("es-DO", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="td">
                        <button
                          type="button"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeLine(l.id_producto);
                          }}
                          aria-label="Quitar"
                        >
                          <Trash2 size={16} />
                        </button>
                    </td>
                  </tr>
              ))}
                  {lines.length === 0 && (
                <tr>
                  <td className="td py-10 text-center text-slate-500" colSpan={6}>
                    {providerId
                      ? 'No hay productos agregados. Usa "Agregar producto" para construir la orden.'
                      : "Selecciona un proveedor y luego agrega sus productos."}
                  </td>
                </tr>
                  )}
                </tbody>
          </table>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Monto total</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              RD$ {total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-1 text-xs text-slate-500">{lines.length} producto(s)</p>
          </div>
          <div className="rounded-2xl border border-[#1f6feb]/15 bg-[#1f6feb]/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1f6feb]">
              <ShieldCheck size={18} /> Estado inicial calculado
            </div>
            <p className="mt-2 text-xl font-semibold text-slate-900">{estado}</p>
            <p className="mt-1 text-xs text-slate-600">
              {estado === "PENDIENTE"
                ? `Supera el umbral (RD$ ${umbralAprobacion.toLocaleString("es-DO")}): quedará pendiente de aprobación por gerencia.`
                : "Se emitirá directamente."}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="btn btn-primary"
            onClick={submit}
            disabled={pending || !providerId || lines.length === 0}
          >
            {pending ? "Guardando..." : "Guardar orden"}
          </button>
          <button className="btn btn-secondary" onClick={() => router.push("/ordenes")}>
            Cancelar
          </button>
        </div>
        {msg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <CheckCircle2 size={16} className="text-emerald-600" />
            {msg}
          </div>
        )}
      </section>

      <div className="space-y-6">
        <section className="card p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Scale size={18} className="text-[#1f6feb]" /> Justificación de selección
            </div>
            <div className="flex items-center gap-2">
              {(() => {
                const activeSummary = active ? (evalSummaries.find((e) => e.id_producto === active.id_producto) || null) : null;
                const bestForActive = activeSummary?.recomendado || null;
                const bestId = bestForActive?.id_proveedor || commonEval.recommended?.id_proveedor || null;
                const canApply = !!bestId && bestId !== providerId;
                const label = bestForActive ? "Mejor suplidor" : "Mejor opción";
                return canApply ? (
                  <button
                    type="button"
                    onClick={() => onSelectProvider({ id: bestId! })}
                    className="rounded-lg border border-[#1f6feb]/20 bg-[#1f6feb]/5 px-2.5 py-1.5 text-xs font-semibold text-[#1f6feb] hover:bg-[#1f6feb]/10"
                    title={bestForActive ? "Cambiar al mejor suplidor para el producto seleccionado" : "Cambiar al mejor suplidor para la selección"}
                  >
                    {label}
                  </button>
                ) : null;
              })()}
              {lines.length > 0 && commonEval.hasCommonOffers && (
                <button
                  type="button"
                  onClick={() => setOpenBreakdown(true)}
                  className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                >
                  Comparar
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {selectedCommonScore
              ? selectedCommonScore.reglaResumen
              : "Agrega productos para evaluar criterios y compatibilidad del suplidor."}
          </p>

          {selectedProvider && (
            <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{selectedProvider.nombre}</span>
                {selectedCommonScore && (
                  <span className="font-bold text-[#1f6feb]">
                    {selectedCommonScore.puntajePromedio?.toFixed(2) ?? "N/A"} / 100
                  </span>
                )}
              </div>
              <p className="text-slate-600">
                Cubre {lines.filter((l) => isOfferedBySelected(l.id_producto)).length} de {lines.length} producto(s)
                en la orden.
              </p>
              {selectedCommonScore && (
                <>
                  <p className="text-slate-600">{selectedCommonScore.motivoEstado}</p>
                  <div className="mt-2 space-y-1.5 border-t border-slate-200 pt-2">
                    {selectedCommonScore.productos.map((p) => (
                      <div key={p.id_producto} className="flex items-center justify-between gap-2">
                        <span className="truncate text-slate-700">{p.productoNombre}</span>
                        <span className="shrink-0 font-semibold text-slate-900">
                          {p.puntajeTotal !== null ? `${p.puntajeTotal.toFixed(2)} pts` : statusLabel(p.estado)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        <section className="card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Calculator size={18} className="text-[#1f6feb]" /> Cálculo de reabastecimiento
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {active ? `Producto: ${active.nombre}` : "Selecciona una línea para ver el cálculo."}
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              ["Producto", active?.nombre || "-"],
              ["Existencia actual", `${active?.existencia ?? 0} unds`],
              ["En tránsito", `${active?.transito ?? 0} unds`],
              ["Disponible", `${activeAvailable} unds`],
              ["Punto de reorden", `${active?.reorden ?? 0} unds`],
              ["Stock máximo", `${active?.maximo ?? 0} unds`],
              ["Cantidad sugerida", `${active?.sugerida ?? 0} unds`],
              ["Mínimo proveedor", `${active?.min ?? 0} unds`],
              ["Cantidad en orden", `${active?.cantidad ?? 0} unds`],
            ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                >
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium text-slate-900">{v}</dd>
                </div>
            ))}
              </dl>
        </section>
      </div>

      <EntityPickerModal
        open={openProd}
        title="Seleccionar producto"
        rows={availableProducts.map((p) => ({ ...p, existenciaLabel: String(p.existencia) }))}
        columns={[
          { key: "codigo", label: "Código" },
          { key: "nombre", label: "Nombre" },
          { key: "existenciaLabel", label: "Existencia" },
          { key: "reorden", label: "P. reorden" },
        ]}
        searchKeys={["codigo", "nombre"]}
        onClose={() => setOpenProd(false)}
        onSelect={(row) => addProduct(row as Prod)}
      />

      <EntityPickerModal
        open={openProv}
        title="Seleccionar proveedor"
        rows={proveedorOptions.map((p) => ({
          ...p,
          puntajeLabel: p.score !== null ? `${p.score.toFixed(2)} / 100` : "Sin eval.",
          estadoLabel: p.commonMatch ? statusLabel(p.commonMatch.estado) : p.score !== null ? "Disponible" : "Sin criterios",
          oferta: `${p.offered}/${lines.length || 0}`,
          ofertados: p.productos.length,
        }))}
        columns={[
          { key: "nombre", label: "Proveedor" },
          { key: "rnc", label: "RNC" },
          { key: "puntajeLabel", label: "Puntaje criterios" },
          { key: "estadoLabel", label: "Estado" },
          { key: "ofertados", label: "Ofertados" },
          { key: "oferta", label: "Cubre selección" },
        ]}
        searchKeys={["nombre", "rnc"]}
        onClose={() => setOpenProv(false)}
        onSelect={(row) => {
          onSelectProvider(row as { id: number });
          setOpenProv(false);
        }}
      />

      <SupplierBreakdownModal
        open={openBreakdown}
        onClose={() => setOpenBreakdown(false)}
        commonSuppliers={commonEval.commonSuppliers}
        highlightedSupplierId={providerId || commonEval.recommended?.id_proveedor}
        onSelectSupplier={(id) => {
          onSelectProvider({ id });
          setOpenBreakdown(false);
        }}
      />
    </div>
  );
}

