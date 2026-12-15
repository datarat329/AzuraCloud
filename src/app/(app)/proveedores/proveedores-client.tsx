"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Eye, PackagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { SupplierBreakdownModal, statusBadgeClass, statusLabel } from "@/components/supplier-breakdown-modal";
import { createSupplier, saveSupplierProducts, updateSupplier } from "@/lib/actions/core";
import { saveSupplierProductCriteria } from "@/lib/actions/criteria";
import type {
  EffectiveCriterion,
  EvaluationStatus,
  ProductEvaluationSummary,
} from "@/lib/scoring-engine";

type Prod = { id_producto: number; nombre: string; codigo: string; costo: number };
type ValorGuardado = { id_criterio: number; valor: number | null; fuente: string; nota: string };
type Oferta = {
  id_producto: number;
  nombre: string;
  codigo: string;
  precio_unitario: number;
  tiempo_entrega_dias: number;
  cantidad_minima_pedido: number;
  activo: boolean;
  puntaje: number | null;
  estadoEval: EvaluationStatus;
  apto: boolean;
  valoresGuardados: ValorGuardado[];
};
type Prov = {
  id_proveedor: number;
  razon_social: string;
  rnc: string | null;
  contacto: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  terminos_pago: string | null;
  condicion_pago: string | null;
  tiempo_entrega_dias: number | null;
  notas: string | null;
  activo: boolean;
  productos: number;
  score: number | null;
  evaluatedCount: number;
  ofertas: Oferta[];
};

function ProvForm({ initial, onClose }: { initial?: Partial<Prov>; onClose: () => void }) {
  const isEdit = !!initial?.id_proveedor;
  const action = async (fd: FormData) => {
    if (isEdit) await updateSupplier(fd);
    else await createSupplier(fd);
    onClose();
  };
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_proveedor" value={initial!.id_proveedor} />}
      <div className="md:col-span-2">
        <label className="label">Razón social / Empresa</label>
        <input name="razon_social" defaultValue={initial?.razon_social || ""} className="input" required />
      </div>
      <div>
        <label className="label">RNC</label>
        <input name="rnc" defaultValue={initial?.rnc || ""} className="input" />
      </div>
      <div>
        <label className="label">Contacto</label>
        <input name="contacto" defaultValue={initial?.contacto || ""} className="input" />
      </div>
      <div>
        <label className="label">Teléfono</label>
        <input name="telefono" defaultValue={initial?.telefono || ""} className="input" />
      </div>
      <div>
        <label className="label">Correo</label>
        <input name="email" type="email" defaultValue={initial?.email || ""} className="input" />
      </div>
      <div>
        <label className="label">Tiempo de entrega base (días)</label>
        <input name="tiempo_entrega_dias" type="number" min={0} defaultValue={initial?.tiempo_entrega_dias ?? ""} className="input" />
      </div>
      <div>
        <label className="label">Condición de pago</label>
        <input name="condicion_pago" defaultValue={initial?.condicion_pago || ""} className="input" placeholder="Contado / Crédito 30 días" />
      </div>
      <div>
        <label className="label">Términos de pago</label>
        <input name="terminos_pago" defaultValue={initial?.terminos_pago || ""} className="input" />
      </div>
      <div className="md:col-span-2">
        <label className="label">Dirección</label>
        <input name="direccion" defaultValue={initial?.direccion || ""} className="input" />
      </div>
      <div>
        <label className="label">Estado</label>
        <select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input">
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label">Notas</label>
        <textarea name="notas" defaultValue={initial?.notas || ""} className="input min-h-[80px]" />
      </div>
      <div className="md:col-span-2 flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary">
          {isEdit ? "Guardar cambios" : "Crear proveedor"}
        </button>
      </div>
    </form>
  );
}

function SupplierProductsForm({
  proveedor,
  productos,
  onClose,
}: {
  proveedor: Prov;
  productos: Prod[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<Oferta[]>(proveedor.ofertas || []);
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [msg, setMsg] = useState("");

  function addRow() {
    const prod = productos.find((p) => p.id_producto === selectedProductId);
    if (!prod) return;
    if (rows.some((r) => r.id_producto === prod.id_producto)) {
      setMsg("Ese producto ya está asignado.");
      return;
    }
    setRows((prev) => [
      ...prev,
      {
        id_producto: prod.id_producto,
        nombre: prod.nombre,
        codigo: prod.codigo,
        precio_unitario: prod.costo || 0,
        tiempo_entrega_dias: proveedor.tiempo_entrega_dias ?? 0,
        cantidad_minima_pedido: 1,
        activo: true,
        puntaje: null,
        estadoEval: "SIN_CRITERIOS",
        apto: false,
        valoresGuardados: [],
      },
    ]);
    setSelectedProductId(0);
    setMsg("");
  }
  function updateRow(id: number, patch: Partial<Oferta>) {
    setRows((prev) => prev.map((r) => (r.id_producto === id ? { ...r, ...patch } : r)));
  }
  function removeRow(id: number) {
    setRows((prev) => prev.filter((r) => r.id_producto !== id));
  }
  async function save() {
    setMsg("");
    const fd = new FormData();
    fd.set("id_proveedor", String(proveedor.id_proveedor));
    fd.set(
      "items",
      JSON.stringify(
        rows.map((r) => ({
          id_producto: r.id_producto,
          precio_unitario: Number(r.precio_unitario),
          tiempo_entrega_dias: Number(r.tiempo_entrega_dias),
          cantidad_minima_pedido: Number(r.cantidad_minima_pedido),
          activo: !!r.activo,
        }))
      )
    );
    try {
      await saveSupplierProducts(fd);
      onClose();
      router.refresh();
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Error al guardar productos del proveedor");
    }
  }

  const available = productos.filter((p) => !rows.some((r) => r.id_producto === p.id_producto));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-900">Asignar producto al proveedor</p>
        <p className="mt-1 text-xs text-slate-500">
          Los valores de precio, plazo y mínimo alimentan automáticamente los criterios objetivos de evaluación.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <select
            className="input flex-1"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(Number(e.target.value))}
          >
            <option value={0}>Seleccionar producto...</option>
            {available.map((p) => (
              <option key={p.id_producto} value={p.id_producto}>
                {p.codigo} - {p.nombre}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-secondary" onClick={addRow}>
            <PackagePlus size={16} /> Agregar
          </button>
        </div>
      </div>

      <div className="overflow-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="th">Producto</th>
              <th className="th">Precio (RD$)</th>
              <th className="th">Plazo (días)</th>
              <th className="th">Mínimo</th>
              <th className="th">Activo</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id_producto}>
                <td className="td">
                  <div className="font-medium text-slate-900">{r.nombre}</div>
                  <div className="text-xs text-slate-500">{r.codigo}</div>
                </td>
                <td className="td">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className="input h-9 w-28"
                    value={r.precio_unitario}
                    onChange={(e) => updateRow(r.id_producto, { precio_unitario: Number(e.target.value) })}
                  />
                </td>
                <td className="td">
                  <input
                    type="number"
                    min={0}
                    className="input h-9 w-20"
                    value={r.tiempo_entrega_dias}
                    onChange={(e) => updateRow(r.id_producto, { tiempo_entrega_dias: Number(e.target.value) })}
                  />
                </td>
                <td className="td">
                  <input
                    type="number"
                    min={0.001}
                    step="0.001"
                    className="input h-9 w-24"
                    value={r.cantidad_minima_pedido}
                    onChange={(e) => updateRow(r.id_producto, { cantidad_minima_pedido: Number(e.target.value) })}
                  />
                </td>
                <td className="td">
                  <input
                    type="checkbox"
                    checked={r.activo}
                    onChange={(e) => updateRow(r.id_producto, { activo: e.target.checked })}
                  />
                </td>
                <td className="td">
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => removeRow(r.id_producto)}
                    aria-label="Quitar"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className="td py-8 text-center text-slate-500" colSpan={6}>
                  Este proveedor no tiene productos asignados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {msg && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{msg}</div>}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn btn-primary" onClick={save}>
          Guardar productos del proveedor
        </button>
      </div>
    </div>
  );
}

type DraftVal = { valor: string; fuente: string; nota: string };

function SupplierEvaluationModalForm({
  proveedor,
  productEvaluations,
  onOpenComparison,
  onClose,
}: {
  proveedor: Prov;
  productEvaluations: Record<number, { effective: EffectiveCriterion[]; summary: ProductEvaluationSummary }>;
  onOpenComparison: (summary: ProductEvaluationSummary) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [selectedProdId, setSelectedProdId] = useState<number>(() => proveedor.ofertas[0]?.id_producto || 0);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const buildInitialMap = (prodId: number) => {
    const oferta = proveedor.ofertas.find((o) => o.id_producto === prodId);
    const map: Record<number, DraftVal> = {};
    for (const vg of oferta?.valoresGuardados || []) {
      map[vg.id_criterio] = {
        valor: vg.valor !== null ? String(vg.valor) : "",
        fuente: vg.fuente || "MANUAL",
        nota: vg.nota || "",
      };
    }
    return map;
  };

  const [valuesMap, setValuesMap] = useState<Record<number, DraftVal>>(() => buildInitialMap(selectedProdId));

  function onChangeProduct(prodId: number) {
    setSelectedProdId(prodId);
    setValuesMap(buildInitialMap(prodId));
    setMsg("");
  }

  const currentOferta = proveedor.ofertas.find((o) => o.id_producto === selectedProdId) || null;
  const evalBundle = selectedProdId ? productEvaluations[selectedProdId] : undefined;
  const criteriaList = evalBundle?.effective || [];
  const currentScoreObj =
    evalBundle?.summary.ofertas.find((o) => o.id_proveedor === proveedor.id_proveedor) || null;

  function updateVal(critId: number, patch: Partial<DraftVal>) {
    setValuesMap((prev) => {
      const curr = prev[critId] || { valor: "", fuente: "MANUAL", nota: "" };
      return { ...prev, [critId]: { ...curr, ...patch } };
    });
  }

  function saveEvaluation() {
    if (!currentOferta) return;
    setMsg("");
    setIsError(false);

    const editableCriteria = criteriaList.filter(
      (c) => c.tipo_origen === "MANUAL" || c.campo_auto === "CUMPLIMIENTO_HISTORICO"
    );

    const payload = editableCriteria.map((c) => {
      const entry = valuesMap[c.id_criterio] || { valor: "", fuente: "MANUAL", nota: "" };
      return {
        id_criterio: c.id_criterio,
        valor: entry.valor.trim() === "" ? null : Number(entry.valor),
        fuente: entry.fuente || "MANUAL",
        nota: entry.nota || "",
      };
    });

    const fd = new FormData();
    fd.set("id_proveedor", String(proveedor.id_proveedor));
    fd.set("id_producto", String(currentOferta.id_producto));
    fd.set("items", JSON.stringify(payload));

    start(async () => {
      try {
        await saveSupplierProductCriteria(fd);
        setMsg("Evaluación guardada y puntaje recalculado.");
        setIsError(false);
        router.refresh();
      } catch (e: unknown) {
        setMsg(e instanceof Error ? e.message : "Error al guardar la evaluación");
        setIsError(true);
      }
    });
  }

  if (proveedor.ofertas.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Este proveedor no tiene productos asignados todavía. Usa primero el botón &quot;Productos&quot; para registrar sus ofertas.
        </div>
        <div className="flex justify-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[1.5fr_1fr]">
        <div>
          <label className="label">Producto ofertado por {proveedor.razon_social}</label>
          <select
            className="input"
            value={selectedProdId}
            onChange={(e) => onChangeProduct(Number(e.target.value))}
          >
            {proveedor.ofertas.map((o) => (
              <option key={o.id_producto} value={o.id_producto}>
                {o.codigo} - {o.nombre} ({o.puntaje !== null ? `${o.puntaje.toFixed(2)} pts` : statusLabel(o.estadoEval)})
              </option>
            ))}
          </select>
        </div>
        {currentScoreObj && (
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Puntaje actual</span>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusBadgeClass(currentScoreObj.estado)}`}>
                {statusLabel(currentScoreObj.estado)}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {currentScoreObj.puntajeTotal !== null ? currentScoreObj.puntajeTotal.toFixed(2) : "N/A"}
                <span className="text-xs font-normal text-slate-400"> / 100</span>
              </p>
              {evalBundle && (
                <button
                  type="button"
                  onClick={() => onOpenComparison(evalBundle.summary)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                >
                  <Eye size={14} /> Comparar suplidores
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {criteriaList.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          El producto seleccionado no tiene criterios configurados (ni en su categoría ni propios). Configúralos en Categorías o Productos.
        </div>
      ) : (
        <div className="overflow-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="th">Criterio y escala</th>
                <th className="th">Peso / Nivel</th>
                <th className="th">Valor</th>
                <th className="th">Fuente</th>
                <th className="th">Observación / Nota</th>
                <th className="th text-right">Aporte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {criteriaList.map((c) => {
                const autoBreak = currentScoreObj?.desglose.find((d) => d.id_criterio === c.id_criterio);
                const isPureAuto = c.tipo_origen === "AUTOMATICO" && c.campo_auto !== "CUMPLIMIENTO_HISTORICO";
                const entry = valuesMap[c.id_criterio] || { valor: "", fuente: "MANUAL", nota: "" };

                return (
                  <tr key={c.id_criterio}>
                    <td className="td">
                      <p className="font-medium text-slate-900">{c.nombre}</p>
                      <p className="text-xs text-slate-500">
                        {c.origenNombre} · Escala {c.escala_min}-{c.escala_max} {c.unidad || ""} (
                        {c.direccion === "MENOR_MEJOR" ? "Menor mejor" : "Mayor mejor"})
                        {c.valor_minimo_aceptable !== null ? ` · Mín. aceptable: ${c.valor_minimo_aceptable}` : ""}
                      </p>
                    </td>
                    <td className="td">
                      <p className="font-semibold text-slate-800">{c.pesoEfectivo.toFixed(1)}%</p>
                      <p className="text-xs text-slate-500">
                        {c.nivel}
                      </p>
                    </td>
                    <td className="td">
                      {isPureAuto ? (
                        <div>
                          <span className="font-semibold text-slate-900">
                            {autoBreak?.valorBruto ?? "-"} {c.unidad || ""}
                          </span>
                          <span className="block text-[11px] text-slate-500">Oferta</span>
                        </div>
                      ) : (
                        <div>
                          <input
                            type="number"
                            min={c.escala_min}
                            max={c.escala_max}
                            step="0.01"
                            className="input h-9 w-28"
                            placeholder={`${c.escala_min}..${c.escala_max}`}
                            value={entry.valor}
                            onChange={(e) => updateVal(c.id_criterio, { valor: e.target.value })}
                          />
                          {c.campo_auto === "CUMPLIMIENTO_HISTORICO" && autoBreak && !autoBreak.faltante && (
                            <span className="mt-1 block text-[11px] text-slate-500">
                              Heredado
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="td">
                      {isPureAuto ? (
                        <span className="text-xs text-slate-500">Por {(autoBreak?.fuente || "Oferta").replace(/oferta|vigente|\(|\)/gi, "")}</span>
                      ) : (
                        <select
                          className="input h-9 w-45"
                          value={entry.fuente}
                          onChange={(e) => updateVal(c.id_criterio, { fuente: e.target.value })}
                        >
                          <option value="MANUAL">Evaluación manual</option>
                          <option value="AUDITORIA">Auditoría técnica</option>
                          <option value="COTIZACION">Cotización formal</option>
                          <option value="MUESTRA">Prueba de muestra</option>
                          <option value="HISTORICO">Referencia histórica</option>
                        </select>
                      )}
                    </td>
                    <td className="td">
                      {isPureAuto ? (
                        <span className="text-xs text-slate-400">Calculado de relación <br /> proveedor - producto</span>
                      ) : (
                        <input
                          className="input h-9 w-35"
                          placeholder="Justificación breve..."
                          value={entry.nota}
                          onChange={(e) => updateVal(c.id_criterio, { nota: e.target.value })}
                        />
                      )}
                    </td>
                    <td className="td text-right font-semibold text-slate-900">
                      {autoBreak ? `${autoBreak.aporte.toFixed(2)} pts` : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {msg && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${isError ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
        >
          {msg}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cerrar
        </button>
        {criteriaList.length > 0 && (
          <button type="button" className="btn btn-primary" onClick={saveEvaluation} disabled={pending}>
            {pending ? "Guardando..." : "Guardar evaluación de criterios"}
          </button>
        )}
      </div>
    </div>
  );
}

export function ProveedoresClient({
  proveedores,
  productos,
  productEvaluations,
}: {
  proveedores: Prov[];
  productos: Prod[];
  productEvaluations: Record<number, { effective: EffectiveCriterion[]; summary: ProductEvaluationSummary }>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Prov | null>(null);
  const [openProducts, setOpenProducts] = useState(false);
  const [openEval, setOpenEval] = useState(false);
  const [selected, setSelected] = useState<Prov | null>(null);
  const [breakdownSummary, setBreakdownSummary] = useState<ProductEvaluationSummary | null>(null);
  const [q, setQ] = useState("");

  const filtered = proveedores.filter((p) => {
    const t = q.toLowerCase();
    return (
      !t ||
      p.razon_social.toLowerCase().includes(t) ||
      (p.rnc || "").toLowerCase().includes(t) ||
      (p.contacto || "").toLowerCase().includes(t)
    );
  });

  // Keep selected synced after router.refresh()
  const activeSelected = selected
    ? proveedores.find((p) => p.id_proveedor === selected.id_proveedor) || selected
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Proveedores</h1>
          <p className="mt-2 text-sm text-slate-500">
            Gestión de suplidores, ofertas comerciales por producto y evaluación transparente basada en criterios.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={16} /> Nuevo proveedor
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Buscar por nombre, RNC o contacto..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Proveedor</th>
                <th className="th">Contacto</th>
                <th className="th">Condición</th>
                <th className="th">Productos</th>
                <th className="th">Evaluación promedio</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id_proveedor} className="hover:bg-slate-50/60">
                  <td className="td">
                    <p className="font-medium text-slate-900">{p.razon_social}</p>
                    <p className="text-xs text-slate-500">{p.rnc || "Sin RNC"}</p>
                  </td>
                  <td className="td">
                    <p>{p.contacto || "-"}</p>
                    <p className="text-xs text-slate-500">{p.telefono || p.email || ""}</p>
                  </td>
                  <td className="td">{p.condicion_pago || p.terminos_pago || "-"}</td>
                  <td className="td">{p.productos}</td>
                  <td className="td">
                    {p.score !== null ? (
                      <div>
                        <span className="font-semibold text-slate-900">{p.score.toFixed(2)} / 100</span>
                        <span className="block text-xs text-slate-500">{p.evaluatedCount} prod. evaluado(s)</span>
                      </div>
                    ) : (
                      <span className="text-xs text-amber-700">Sin evaluación suficiente</span>
                    )}
                  </td>
                  <td className="td">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-rose-50 text-rose-700 ring-rose-200"
                        }`}
                    >
                      {p.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex flex-wrap gap-3">
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]"
                        onClick={() => {
                          setEditing(p);
                          setOpen(true);
                        }}
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-slate-900"
                        onClick={() => {
                          setSelected(p);
                          setOpenProducts(true);
                        }}
                      >
                        <PackagePlus size={14} /> Productos
                      </button>
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
                        onClick={() => {
                          setSelected(p);
                          setOpenEval(true);
                        }}
                      >
                        <ClipboardCheck size={14} /> Evaluar criterios
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="td py-10 text-center text-slate-500" colSpan={7}>
                    No hay proveedores.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalShell
        open={open}
        title={editing ? "Editar proveedor" : "Nuevo proveedor"}
        subtitle="Datos del suplidor. La asignación de productos y criterios se gestionan desde sus botones respectivos."
        onClose={() => setOpen(false)}
        maxWidth="max-w-4xl"
      >
        <ProvForm initial={editing || undefined} onClose={() => setOpen(false)} />
      </ModalShell>

      <ModalShell
        open={openProducts}
        title={activeSelected ? `Productos de ${activeSelected.razon_social}` : "Productos del proveedor"}
        subtitle="Define qué productos suministra este proveedor, con precio, plazo y mínimo."
        onClose={() => setOpenProducts(false)}
        maxWidth="max-w-5xl"
      >
        {activeSelected ? (
          <SupplierProductsForm
            proveedor={activeSelected}
            productos={productos}
            onClose={() => setOpenProducts(false)}
          />
        ) : null}
      </ModalShell>

      <ModalShell
        open={openEval}
        title={activeSelected ? `Evaluación por criterios: ${activeSelected.razon_social}` : "Evaluación por criterios"}
        subtitle="Captura los valores de criterios manuales por producto y consulta los automáticos de oferta."
        onClose={() => setOpenEval(false)}
        maxWidth="max-w-7xl"
      >
        {activeSelected ? (
          <SupplierEvaluationModalForm
            proveedor={activeSelected}
            productEvaluations={productEvaluations}
            onOpenComparison={(summary) => setBreakdownSummary(summary)}
            onClose={() => setOpenEval(false)}
          />
        ) : null}
      </ModalShell>

      <SupplierBreakdownModal
        open={!!breakdownSummary}
        onClose={() => setBreakdownSummary(null)}
        productSummary={breakdownSummary}
        highlightedSupplierId={activeSelected?.id_proveedor}
      />
    </div>
  );
}
