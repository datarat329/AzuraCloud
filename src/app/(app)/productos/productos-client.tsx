"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, RotateCcw, Scale, Search, Sliders, Trash2 } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createProduct, updateProduct } from "@/lib/actions/core";
import { saveProductCriteria } from "@/lib/actions/criteria";
import type {
  CriterionCatalogItem,
  CriterionLevel,
  EffectiveCriterion,
  ExcludedInheritedCriterion,
  ProductCriterionConfig,
} from "@/lib/scoring-engine";

type Categoria = { id_categoria: number; nombre: string };
type Proveedor = { id_proveedor: number; nombre: string };
type Producto = {
  id_producto: number;
  id_categoria: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  unidad_medida: string;
  costo_estandar: number;
  precio_venta: number | null;
  codigo_barra: string | null;
  foto_url: string | null;
  impuesto_pct: number;
  ubicacion: string | null;
  es_perecedero: boolean;
  vida_util_dias: number | null;
  activo: boolean;
  categoria: string;
  id_proveedor_principal: number | null;
  proveedor_principal: string | null;
  punto_reorden: number;
  stock_seguridad: number;
  stock_maximo: number;
  criteriosEfectivos: EffectiveCriterion[];
  criteriosExcluidos: ExcludedInheritedCriterion[];
  criteriosHeredadosBase: EffectiveCriterion[];
  criteriosPropiosRaw: ProductCriterionConfig[];
  sumaPesos: number;
};

  function ProductForm({
    initial,
    categorias,
    proveedores,
    onClose,
  }: {
    initial?: Partial<Producto>;
    categorias: Categoria[];
    proveedores: Proveedor[];
    onClose: () => void;
  }) {
    const isEdit = !!initial?.id_producto;
    const action = async (fd: FormData) => {
      if (isEdit) await updateProduct(fd);
      else await createProduct(fd);
      onClose();
    };
    return (
      <form action={action} className="grid gap-4 md:grid-cols-2">
        {isEdit && <input type="hidden" name="id_producto" value={initial!.id_producto} />}
        <div>
          <label className="label">Código / SKU</label>
          <input name="codigo" defaultValue={initial?.codigo || ""} className="input" required />
        </div>
        <div>
          <label className="label">Código de barras</label>
          <input name="codigo_barra" defaultValue={initial?.codigo_barra || ""} className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Nombre</label>
          <input name="nombre" defaultValue={initial?.nombre || ""} className="input" required />
        </div>
        <div>
          <label className="label">Categoría</label>
          <select name="id_categoria" defaultValue={initial?.id_categoria || categorias[0]?.id_categoria} className="input">
            {categorias.map((c) => (
              <option key={c.id_categoria} value={c.id_categoria}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Unidad de medida</label>
          <input name="unidad_medida" defaultValue={initial?.unidad_medida || "Unidad"} className="input" />
        </div>
        <div>
          <label className="label">Costo estándar</label>
          <input name="costo_estandar" type="number" step="0.01" defaultValue={initial?.costo_estandar ?? 0} className="input" />
        </div>
        <div>
          <label className="label">Precio de venta</label>
          <input name="precio_venta" type="number" step="0.01" defaultValue={initial?.precio_venta ?? ""} className="input" />
        </div>
        <div>
          <label className="label">ITBIS / Impuesto (%)</label>
          <input name="impuesto_pct" type="number" step="0.01" defaultValue={initial?.impuesto_pct ?? 18} className="input" />
        </div>
        <div>
          <label className="label">Ubicación en almacén</label>
          <input name="ubicacion" defaultValue={initial?.ubicacion || ""} className="input" />
        </div>
        <div>
          <label className="label">Vida útil (días)</label>
          <input name="vida_util_dias" type="number" defaultValue={initial?.vida_util_dias ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Estado</label>
          <select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input">
            <option value="true">Activo</option>
            <option value="false">Inactivo</option>
          </select>
        </div>
        <div>
          <label className="label">Proveedor principal</label>
          <select name="id_proveedor_principal" defaultValue={initial?.id_proveedor_principal ?? 0} className="input">
            <option value={0}>Sin proveedor principal</option>
            {proveedores.map((p) => (
              <option key={p.id_proveedor} value={p.id_proveedor}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">URL de foto</label>
          <input name="foto_url" defaultValue={initial?.foto_url || ""} className="input" placeholder="https://..." />
        </div>
        <div className="md:col-span-2">
          <label className="label">Descripción</label>
          <textarea name="descripcion" defaultValue={initial?.descripcion || ""} className="input min-h-[80px]" />
        </div>
        <div className="md:col-span-2 border-t border-slate-100 pt-4">
          <p className="text-sm font-semibold text-slate-900">Parámetros de inventario</p>
          <p className="mt-1 text-xs text-slate-500">Se aplican al almacén principal y alimentan las alertas de reabastecimiento.</p>
        </div>
        <div>
          <label className="label">Punto de reorden</label>
          <input name="punto_reorden" type="number" min={0} step="0.01" defaultValue={initial?.punto_reorden ?? 0} className="input" />
        </div>
        <div>
          <label className="label">Stock de seguridad</label>
          <input name="stock_seguridad" type="number" min={0} step="0.01" defaultValue={initial?.stock_seguridad ?? 0} className="input" />
        </div>
        <div>
          <label className="label">Stock máximo</label>
          <input name="stock_maximo" type="number" min={0} step="0.01" defaultValue={initial?.stock_maximo ?? 0} className="input" />
        </div>
        <div className="flex items-center gap-2 self-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="es_perecedero" defaultChecked={!!initial?.es_perecedero} /> Perecedero
          </label>
        </div>
        <div className="md:col-span-2 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            {isEdit ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </form>
    );
  }

    type DraftRow = {
      id_criterio: number;
      peso: number;
      nivel: CriterionLevel;
      obligatorio: boolean;
      valor_minimo_aceptable: string;
      excluir: boolean;
      mode: "INHERITED" | "OVERRIDE" | "OWN" | "EXCLUDED";
      inheritedOrigin?: string;
    };

    function buildInitialDraft(prod: Producto): DraftRow[] {
      const ownMap = new Map(prod.criteriosPropiosRaw.map((pc) => [pc.id_criterio, pc]));
      const rows: DraftRow[] = [];

      for (const h of prod.criteriosHeredadosBase) {
        const own = ownMap.get(h.id_criterio);
        if (own) {
          rows.push({
            id_criterio: h.id_criterio,
            peso: own.excluir ? h.pesoConfigurado : own.peso,
            nivel: own.excluir ? h.nivel : own.nivel,
            obligatorio: own.excluir ? h.obligatorio : own.obligatorio,
            valor_minimo_aceptable:
              own.excluir
                ? h.valor_minimo_aceptable != null
                  ? String(h.valor_minimo_aceptable)
                  : ""
                : own.valor_minimo_aceptable != null
                  ? String(own.valor_minimo_aceptable)
                  : "",
            excluir: own.excluir,
            mode: own.excluir ? "EXCLUDED" : "OVERRIDE",
            inheritedOrigin: h.origenNombre,
          });
        } else {
          rows.push({
            id_criterio: h.id_criterio,
            peso: h.pesoConfigurado,
            nivel: h.nivel,
            obligatorio: h.obligatorio,
            valor_minimo_aceptable: h.valor_minimo_aceptable != null ? String(h.valor_minimo_aceptable) : "",
            excluir: false,
            mode: "INHERITED",
            inheritedOrigin: h.origenNombre,
          });
        }
      }

      for (const own of prod.criteriosPropiosRaw) {
        if (prod.criteriosHeredadosBase.some((h) => h.id_criterio === own.id_criterio)) continue;
        if (own.excluir) continue;
        rows.push({
          id_criterio: own.id_criterio,
          peso: own.peso,
          nivel: own.nivel,
          obligatorio: own.obligatorio,
          valor_minimo_aceptable: own.valor_minimo_aceptable != null ? String(own.valor_minimo_aceptable) : "",
          excluir: false,
          mode: "OWN",
        });
      }

      return rows;
    }

    function ProductCriteriaModalForm({
      prod,
      catalogo,
      onClose,
    }: {
      prod: Producto;
      catalogo: CriterionCatalogItem[];
      onClose: () => void;
    }) {
      const router = useRouter();
      const [pending, start] = useTransition();
      const [error, setError] = useState("");
      const [rows, setRows] = useState<DraftRow[]>(() => buildInitialDraft(prod));
      const [addId, setAddId] = useState<number>(0);

      const catMap = new Map(catalogo.map((c) => [c.id_criterio, c]));
      const activeRows = rows.filter((r) => !r.excluir);
      const excludedRows = rows.filter((r) => r.excluir);
      const sum = activeRows.reduce((a, r) => a + (Number(r.peso) || 0), 0);
      const sumValid = activeRows.length === 0 || Math.abs(sum - 100) <= 0.05;

      function patchRow(id: number, patch: Partial<DraftRow>) {
        setRows((prev) =>
          prev.map((r) => {
            if (r.id_criterio !== id) return r;
            const next = { ...r, ...patch };
            if (patch.nivel === "CRITICO") next.obligatorio = true;
            if (r.mode === "INHERITED" && patch.excluir !== true) {
              next.mode = "OVERRIDE";
            }
            return next;
          })
        );
      }

      function excludeInherited(id: number) {
        setRows((prev) =>
          prev.map((r) => (r.id_criterio === id ? { ...r, excluir: true, mode: "EXCLUDED" } : r))
        );
      }

      function restoreInherited(id: number) {
        const base = prod.criteriosHeredadosBase.find((h) => h.id_criterio === id);
        setRows((prev) =>
          prev.map((r) =>
            r.id_criterio === id
              ? {
                ...r,
                excluir: false,
                mode: "INHERITED",
                peso: base?.pesoConfigurado ?? r.peso,
                nivel: base?.nivel ?? r.nivel,
                obligatorio: base?.obligatorio ?? r.obligatorio,
                valor_minimo_aceptable:
                  base && base.valor_minimo_aceptable != null ? String(base.valor_minimo_aceptable) : "",
              }
              : r
          )
        );
      }

      function removeOwn(id: number) {
        setRows((prev) => prev.filter((r) => r.id_criterio !== id));
      }

      function addOwn() {
        if (!addId) return;
        if (rows.some((r) => r.id_criterio === addId)) return;
        const remaining = Math.max(0, Math.round((100 - sum) * 100) / 100);
        setRows((prev) => [
          ...prev,
          {
            id_criterio: addId,
            peso: remaining,
            nivel: "MEDIO",
            obligatorio: false,
            valor_minimo_aceptable: "",
            excluir: false,
            mode: "OWN",
          },
        ]);
        setAddId(0);
        setError("");
      }

      function resetToInheritance() {
        setRows(
          prod.criteriosHeredadosBase.map((h) => ({
            id_criterio: h.id_criterio,
            peso: h.pesoConfigurado,
            nivel: h.nivel,
            obligatorio: h.obligatorio,
            valor_minimo_aceptable: h.valor_minimo_aceptable != null ? String(h.valor_minimo_aceptable) : "",
            excluir: false,
            mode: "INHERITED",
            inheritedOrigin: h.origenNombre,
          }))
        );
        setError("");
      }

      function normalizeWeights() {
        if (activeRows.length === 0) return;
        const total = activeRows.reduce((a, r) => a + Math.max(0, Number(r.peso) || 0), 0);
        let acc = 0;
        const ids = activeRows.map((r) => r.id_criterio);
        setRows((prev) =>
          prev.map((r) => {
            if (r.excluir) return r;
            const idx = ids.indexOf(r.id_criterio);
            const mode = r.mode === "INHERITED" ? "OVERRIDE" : r.mode;
            if (total <= 0) {
              const eq = Math.round((100 / ids.length) * 100) / 100;
              const val = idx === ids.length - 1 ? Math.round((100 - eq * (ids.length - 1)) * 100) / 100 : eq;
              return { ...r, peso: val, mode };
            }
            if (idx === ids.length - 1) {
              return { ...r, peso: Math.max(0, Math.round((100 - acc) * 100) / 100), mode };
            }
            const scaled = Math.round(((Math.max(0, Number(r.peso) || 0) / total) * 100) * 100) / 100;
            acc += scaled;
            return { ...r, peso: scaled, mode };
          })
        );
      }

      function save() {
        setError("");
        // Only persist overrides, exclusions, and own criteria (keep pure INHERITED rows implicit)
        const toPersist = rows.filter((r) => r.mode !== "INHERITED");
        const fd = new FormData();
        fd.set("id_producto", String(prod.id_producto));
        fd.set(
          "items",
          JSON.stringify(
            toPersist.map((r) => ({
              id_criterio: r.id_criterio,
              peso: Number(r.peso),
              nivel: r.nivel,
              obligatorio: r.obligatorio || r.nivel === "CRITICO",
              valor_minimo_aceptable: r.valor_minimo_aceptable.trim() === "" ? null : Number(r.valor_minimo_aceptable),
              excluir: r.excluir,
            }))
          )
        );
        start(async () => {
          try {
            await saveProductCriteria(fd);
            onClose();
            router.refresh();
          } catch (e: unknown) {
            setError(e instanceof Error ? e.message : "Error al guardar criterios del producto");
          }
        });
      }

      const available = catalogo.filter((c) => !rows.some((r) => r.id_criterio === c.id_criterio));

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
            <div>
              <span className="text-slate-500">Categoría: </span>
              <span className="font-semibold text-slate-900">{prod.categoria}</span>
              <span className="text-slate-500"> · Hereda {prod.criteriosHeredadosBase.length} criterio(s) base</span>
            </div>
            {prod.criteriosHeredadosBase.length > 0 && (
              <button type="button" className="btn btn-secondary py-1.5 text-xs" onClick={resetToInheritance}>
                <RotateCcw size={14} /> Restablecer herencia
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">Agregar criterio específico al producto</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <select className="input flex-1" value={addId} onChange={(e) => setAddId(Number(e.target.value))}>
                <option value={0}>Seleccionar criterio adicional...</option>
                {available.map((c) => (
                  <option key={c.id_criterio} value={c.id_criterio}>
                    {c.nombre} ({c.tipo_origen === "AUTOMATICO" ? "Automático" : "Manual"} · {c.escala_min}-{c.escala_max} {c.unidad || ""})
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-secondary" onClick={addOwn} disabled={!addId}>
                <Plus size={16} /> Agregar
              </button>
            </div>
          </div>

          <div className="overflow-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50/80">
                <tr>
                  <th className="th">Criterio / Origen</th>
                  <th className="th">Peso (%)</th>
                  <th className="th">Nivel</th>
                  <th className="th">Obligatorio</th>
                  <th className="th">Mín. aceptable</th>
                  <th className="th"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeRows.map((r) => {
                  const info = catMap.get(r.id_criterio);
                  return (
                    <tr key={r.id_criterio}>
                      <td className="td">
                        <p className="font-medium text-slate-900">{info?.nombre || `Criterio #${r.id_criterio}`}</p>
                        <p className="text-xs text-slate-500">
                          {r.mode === "INHERITED"
                            ? `Heredado de ${r.inheritedOrigin}`
                            : r.mode === "OVERRIDE"
                              ? `Sobrescrito (base: ${r.inheritedOrigin})`
                              : "Específico del producto"}
                        </p>
                      </td>
                      <td className="td">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          className="input h-9 w-24"
                          value={r.peso}
                          onChange={(e) => patchRow(r.id_criterio, { peso: Number(e.target.value) })}
                        />
                      </td>
                      <td className="td">
                        <select
                          className="input h-9 w-28"
                          value={r.nivel}
                          onChange={(e) => patchRow(r.id_criterio, { nivel: e.target.value as CriterionLevel })}
                        >
                          <option value="CRITICO">CRITICO</option>
                          <option value="ALTO">ALTO</option>
                          <option value="MEDIO">MEDIO</option>
                          <option value="BAJO">BAJO</option>
                        </select>
                      </td>
                      <td className="td">
                        <input
                          type="checkbox"
                          checked={r.obligatorio || r.nivel === "CRITICO"}
                          disabled={r.nivel === "CRITICO"}
                          onChange={(e) => patchRow(r.id_criterio, { obligatorio: e.target.checked })}
                        />
                      </td>
                      <td className="td">
                        <input
                          type="number"
                          step="0.01"
                          className="input h-9 w-24"
                          placeholder="Opcional"
                          value={r.valor_minimo_aceptable}
                          onChange={(e) => patchRow(r.id_criterio, { valor_minimo_aceptable: e.target.value })}
                        />
                      </td>
                      <td className="td">
                        {r.mode === "OWN" ? (
                          <button
                            type="button"
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => removeOwn(r.id_criterio)}
                            title="Quitar criterio propio"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="text-xs font-medium text-rose-600 hover:text-rose-700"
                            onClick={() => excludeInherited(r.id_criterio)}
                          >
                            Excluir
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {activeRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="td py-8 text-center text-slate-500">
                      Este producto no tiene criterios activos configurados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {excludedRows.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-800">
              <p className="font-semibold">Criterios heredados excluidos para este producto:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {excludedRows.map((r) => (
                  <button
                    key={r.id_criterio}
                    type="button"
                    onClick={() => restoreInherited(r.id_criterio)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 font-medium text-slate-700 ring-1 ring-amber-300 hover:bg-amber-100"
                  >
                    {catMap.get(r.id_criterio)?.nombre} · Restaurar
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <div className="flex items-center gap-2">
              <Scale size={16} className={sumValid ? "text-emerald-600" : "text-amber-600"} />
              <span>
                Suma efectiva:{" "}
                <strong className={sumValid ? "text-emerald-700" : "text-rose-700"}>{sum.toFixed(2)}%</strong>{" "}
                {sumValid ? "(Válida)" : "(Debe sumar 100%)"}
              </span>
            </div>
            {activeRows.length > 0 && !sumValid && (
              <button type="button" className="btn btn-secondary py-1.5 text-xs" onClick={normalizeWeights}>
                Normalizar pesos a 100%
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={save} disabled={pending || !sumValid}>
              {pending ? "Guardando..." : "Guardar criterios del producto"}
            </button>
          </div>
        </div>
      );
    }

    export function ProductosClient({
      productos,
      categorias,
      proveedores,
      catalogoCriterios,
    }: {
      productos: Producto[];
      categorias: Categoria[];
      proveedores: Proveedor[];
      catalogoCriterios: CriterionCatalogItem[];
    }) {
      const [open, setOpen] = useState(false);
      const [editing, setEditing] = useState<Producto | null>(null);
      const [openCrits, setOpenCrits] = useState(false);
      const [selectedProd, setSelectedProd] = useState<Producto | null>(null);
      const [q, setQ] = useState("");

      const filtered = productos.filter((p) => {
        const t = q.toLowerCase();
        return (
          !t ||
          p.nombre.toLowerCase().includes(t) ||
          p.codigo.toLowerCase().includes(t) ||
          (p.codigo_barra || "").toLowerCase().includes(t) ||
          p.categoria.toLowerCase().includes(t)
        );
      });

      return (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#1f6feb]">Catálogo</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Productos</h1>
              <p className="mt-2 text-sm text-slate-500">
                Gestión del catálogo de productos, parámetros de inventario y criterios de evaluación heredados o propios.
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
            >
              <Plus size={16} /> Nuevo producto
            </button>
          </div>

                    <div className="card p-4">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          className="input pl-9"
                          placeholder="Buscar por nombre, código, código de barras o categoría..."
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
                              <th className="th">Producto</th>
                              <th className="th">Categoría</th>
                              <th className="th">Criterios aplicables</th>
                              <th className="th">Costo</th>
                              <th className="th">Pto. reorden</th>
                              <th className="th">Estado</th>
                              <th className="th">Acción</th>
                            </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filtered.map((p) => {
                        const hasOwn = p.criteriosPropiosRaw.length > 0;
                        return (
                          <tr key={p.id_producto} className="hover:bg-slate-50/60">
                            <td className="td">
                              <p className="font-medium text-slate-900">{p.nombre}</p>
                              <p className="text-xs text-slate-500">
                                {p.codigo}
                                {p.codigo_barra ? ` · ${p.codigo_barra}` : ""}
                              </p>
                            </td>
                            <td className="td">{p.categoria}</td>
                            <td className="td">
                              {p.criteriosEfectivos.length === 0 ? (
                                <span className="text-xs text-amber-700">Sin criterios</span>
                              ) : (
                                <div>
                                  <span className="text-xs font-semibold text-slate-800">
                                    {p.criteriosEfectivos.length} criterio(s)
                                  </span>
                                  <span className="block text-[11px] text-slate-500">
                                    {hasOwn ? "Personalizado / sobrescrito" : "Heredado de categoría"}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="td">RD$ {p.costo_estandar.toLocaleString("es-DO")}</td>
                            <td className="td">{p.punto_reorden}</td>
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
                                    setSelectedProd(p);
                                    setOpenCrits(true);
                                  }}
                                >
                                  <Sliders size={14} /> Criterios
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filtered.length === 0 && (
                        <tr>
                          <td className="td py-10 text-center text-slate-500" colSpan={7}>
                            No hay productos.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
        </div>
          </div>

            <ModalShell
              open={open}
              title={editing ? "Editar producto" : "Nuevo producto"}
              subtitle="Datos del producto. Usa el modal para crear o editar sin salir de la lista."
              onClose={() => setOpen(false)}
              maxWidth="max-w-4xl"
            >
              <ProductForm
                initial={editing || undefined}
                categorias={categorias}
                proveedores={proveedores}
                onClose={() => setOpen(false)}
              />
            </ModalShell>

            <ModalShell
              open={openCrits}
              title={selectedProd ? `Criterios de evaluación: ${selectedProd.nombre}` : "Criterios del producto"}
              subtitle="Visualiza los criterios heredados de la categoría y sobrescribe o añade criterios específicos."
              onClose={() => setOpenCrits(false)}
              maxWidth="max-w-4xl"
            >
              {selectedProd ? (
                <ProductCriteriaModalForm
                  prod={selectedProd}
                  catalogo={catalogoCriterios}
                  onClose={() => setOpenCrits(false)}
                />
              ) : null}
            </ModalShell>
          </div>
          );
}
