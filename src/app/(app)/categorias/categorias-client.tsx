"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FolderTree, Pencil, Plus, Scale, Search, Sliders, Trash2 } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createCategory, saveCategoryCriteria, updateCategory } from "@/lib/actions/criteria";
import type {
  CategoryCriterionConfig,
  CriterionCatalogItem,
  CriterionLevel,
  EffectiveCriterion,
} from "@/lib/scoring-engine";

type CatRow = {
  id_categoria: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  parent_id: number | null;
  parentNombre: string | null;
  productosCount: number;
  subcategoriasCount: number;
  criteriosDirectos: CategoryCriterionConfig[];
  criteriosHeredadosPadre: EffectiveCriterion[];
  criteriosEfectivos: EffectiveCriterion[];
  sumaPesos: number;
};

type EditableLine = {
  id_criterio: number;
  peso: number;
  nivel: CriterionLevel;
  obligatorio: boolean;
  valor_minimo_aceptable: string;
};

function CategoryForm({
  initial,
  allCategories,
  onClose,
}: {
  initial?: CatRow | null;
  allCategories: CatRow[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const isEdit = !!initial?.id_categoria;

  const possibleParents = allCategories.filter((c) => c.id_categoria !== initial?.id_categoria);

  function onSubmit(fd: FormData) {
    setError("");
    start(async () => {
      try {
        if (isEdit) await updateCategory(fd);
        else await createCategory(fd);
        onClose();
        router.refresh();
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Error al guardar la categoría");
      }
    });
  }

  return (
    <form action={onSubmit} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_categoria" value={initial!.id_categoria} />}
      <div>
        <label className="label">Nombre</label>
        <input name="nombre" defaultValue={initial?.nombre || ""} className="input" required />
      </div>
      <div>
        <label className="label">Categoría principal (Opcional)</label>
        <select name="parent_id" defaultValue={initial?.parent_id ?? 0} className="input">
          <option value={0}>Categoría principal (sin padre)</option>
          {possibleParents.map((p) => (
            <option key={p.id_categoria} value={p.id_categoria}>
              {p.parentNombre ? `${p.parentNombre} > ${p.nombre}` : p.nombre}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Estado</label>
        <select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input">
          <option value="true">Activa</option>
          <option value="false">Inactiva</option>
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label">Descripción</label>
        <textarea name="descripcion" defaultValue={initial?.descripcion || ""} className="input min-h-[80px]" />
      </div>
      {error && (
        <div className="md:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      <div className="md:col-span-2 flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear categoría"}
        </button>
      </div>
    </form>
  );
}

function CategoryCriteriaModalForm({
  cat,
  catalogo,
  onClose,
}: {
  cat: CatRow;
  catalogo: CriterionCatalogItem[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [lines, setLines] = useState<EditableLine[]>(() =>
    cat.criteriosDirectos.map((d) => ({
      id_criterio: d.id_criterio,
      peso: d.peso,
      nivel: d.nivel,
      obligatorio: d.obligatorio,
      valor_minimo_aceptable: d.valor_minimo_aceptable != null ? String(d.valor_minimo_aceptable) : "",
    }))
  );
  const [selectedCritId, setSelectedCritId] = useState<number>(0);

  const catMap = new Map(catalogo.map((c) => [c.id_criterio, c]));
  const directIds = new Set(lines.map((l) => l.id_criterio));
  const inheritedOnly = cat.criteriosHeredadosPadre.filter((h) => !directIds.has(h.id_criterio));
  const effectiveSum =
    lines.reduce((a, l) => a + (Number(l.peso) || 0), 0) +
    inheritedOnly.reduce((a, h) => a + h.pesoConfigurado, 0);

  function addCriterion() {
    if (!selectedCritId) return;
    if (lines.some((l) => l.id_criterio === selectedCritId)) return;
    const inherited = cat.criteriosHeredadosPadre.find((h) => h.id_criterio === selectedCritId);
    const remaining = Math.max(0, Math.round((100 - effectiveSum) * 100) / 100);
    setLines((prev) => [
      ...prev,
      {
        id_criterio: selectedCritId,
        peso: inherited ? inherited.pesoConfigurado : remaining,
        nivel: inherited ? inherited.nivel : "MEDIO",
        obligatorio: inherited ? inherited.obligatorio : false,
        valor_minimo_aceptable:
          inherited && inherited.valor_minimo_aceptable != null
            ? String(inherited.valor_minimo_aceptable)
            : "",
      },
    ]);
    setSelectedCritId(0);
    setError("");
  }

  function updateLine(id: number, patch: Partial<EditableLine>) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id_criterio !== id) return l;
        const next = { ...l, ...patch };
        if (patch.nivel === "CRITICO") next.obligatorio = true;
        return next;
      })
    );
  }

  function removeLine(id: number) {
    setLines((prev) => prev.filter((l) => l.id_criterio !== id));
  }

  function normalizeWeights() {
    if (lines.length === 0) return;
    const inheritedSum = inheritedOnly.reduce((a, h) => a + h.pesoConfigurado, 0);
    const targetForDirect = Math.max(0, 100 - inheritedSum);
    const currentSum = lines.reduce((a, l) => a + Math.max(0, Number(l.peso) || 0), 0);
    if (currentSum <= 0) {
      const equal = Math.round((targetForDirect / lines.length) * 100) / 100;
      setLines((prev) =>
        prev.map((l, idx) => ({
          ...l,
          peso: idx === prev.length - 1 ? Math.round((targetForDirect - equal * (prev.length - 1)) * 100) / 100 : equal,
        }))
      );
      return;
    }
    let acc = 0;
    setLines((prev) =>
      prev.map((l, idx) => {
        if (idx === prev.length - 1) {
          return { ...l, peso: Math.max(0, Math.round((targetForDirect - acc) * 100) / 100) };
        }
        const scaled = Math.round(((Math.max(0, Number(l.peso) || 0) / currentSum) * targetForDirect) * 100) / 100;
        acc += scaled;
        return { ...l, peso: scaled };
      })
    );
  }

  function save() {
    setError("");
    const fd = new FormData();
    fd.set("id_categoria", String(cat.id_categoria));
    fd.set(
      "items",
      JSON.stringify(
        lines.map((l) => ({
          id_criterio: l.id_criterio,
          peso: Number(l.peso),
          nivel: l.nivel,
          obligatorio: l.obligatorio || l.nivel === "CRITICO",
          valor_minimo_aceptable: l.valor_minimo_aceptable.trim() === "" ? null : Number(l.valor_minimo_aceptable),
        }))
      )
    );
    start(async () => {
      try {
        await saveCategoryCriteria(fd);
        onClose();
        router.refresh();
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Error al guardar los criterios de la categoría");
      }
    });
  }

  const availableToAdd = catalogo.filter((c) => !directIds.has(c.id_criterio));
  const sumValid = (lines.length === 0 && inheritedOnly.length === 0) || Math.abs(effectiveSum - 100) <= 0.05;

  return (
    <div className="space-y-4">
      {cat.criteriosHeredadosPadre.length > 0 && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">
            Heredados de categoría padre ({cat.parentNombre})
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cat.criteriosHeredadosPadre.map((h) => {
              const overridden = directIds.has(h.id_criterio);
              return (
                <span
                  key={h.id_criterio}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${overridden
                    ? "bg-slate-200 text-slate-500 line-through"
                    : "bg-white text-sky-900 ring-1 ring-sky-200"
                    }`}
                >
                  {h.nombre}: {h.pesoConfigurado}% ({h.nivel})
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-sky-700">
            Puedes agregar el mismo criterio abajo para sobrescribir su peso/nivel en esta subcategoría.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-900">Agregar criterio a {cat.nombre}</p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <select
            className="input flex-1"
            value={selectedCritId}
            onChange={(e) => setSelectedCritId(Number(e.target.value))}
          >
            <option value={0}>Seleccionar criterio del catálogo...</option>
            {availableToAdd.map((c) => (
              <option key={c.id_criterio} value={c.id_criterio}>
                {c.nombre} ({c.tipo_origen === "AUTOMATICO" ? "Automático" : "Manual"} · {c.escala_min}-{c.escala_max} {c.unidad || ""})
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-secondary" onClick={addCriterion} disabled={!selectedCritId}>
            <Plus size={16} /> Agregar
          </button>
        </div>
      </div>

      <div className="overflow-auto rounded-xl border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="th">Criterio</th>
              <th className="th">Peso (%)</th>
              <th className="th">Nivel</th>
              <th className="th">Obligatorio</th>
              <th className="th">Mín. aceptable</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lines.map((l) => {
              const info = catMap.get(l.id_criterio);
              return (
                <tr key={l.id_criterio}>
                  <td className="td">
                    <p className="font-medium text-slate-900">{info?.nombre || `Criterio #${l.id_criterio}`}</p>
                    <p className="text-xs text-slate-500">
                      {info?.direccion === "MENOR_MEJOR" ? "Menor mejor" : "Mayor mejor"} · Escala {info?.escala_min}-{info?.escala_max} {info?.unidad || ""}
                    </p>
                  </td>
                  <td className="td">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.01"
                      className="input h-9 w-24"
                      value={l.peso}
                      onChange={(e) => updateLine(l.id_criterio, { peso: Number(e.target.value) })}
                    />
                  </td>
                  <td className="td">
                    <select
                      className="input h-9 w-28"
                      value={l.nivel}
                      onChange={(e) => updateLine(l.id_criterio, { nivel: e.target.value as CriterionLevel })}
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
                      checked={l.obligatorio || l.nivel === "CRITICO"}
                      disabled={l.nivel === "CRITICO"}
                      onChange={(e) => updateLine(l.id_criterio, { obligatorio: e.target.checked })}
                    />
                  </td>
                  <td className="td">
                    <input
                      type="number"
                      step="0.01"
                      className="input h-9 w-24"
                      placeholder="Opcional"
                      value={l.valor_minimo_aceptable}
                      onChange={(e) => updateLine(l.id_criterio, { valor_minimo_aceptable: e.target.value })}
                    />
                  </td>
                  <td className="td">
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => removeLine(l.id_criterio)}
                      aria-label="Quitar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {lines.length === 0 && (
              <tr>
                <td colSpan={6} className="td py-8 text-center text-slate-500">
                  Sin criterios propios asignados en esta categoría.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <div className="flex items-center gap-2">
          <Scale size={16} className={sumValid ? "text-emerald-600" : "text-amber-600"} />
          <span>
            Suma efectiva:{" "}
            <strong className={sumValid ? "text-emerald-700" : "text-rose-700"}>
              {effectiveSum.toFixed(2)}%
            </strong>{" "}
            {sumValid ? "(Válida)" : "(Debe sumar 100%)"}
          </span>
        </div>
        {lines.length > 0 && !sumValid && (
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
          {pending ? "Guardando..." : "Guardar criterios de categoría"}
        </button>
      </div>
    </div>
  );
}

export function CategoriasClient({
  categorias,
  catalogo,
}: {
  categorias: CatRow[];
  catalogo: CriterionCatalogItem[];
}) {
  const [openCat, setOpenCat] = useState(false);
  const [editingCat, setEditingCat] = useState<CatRow | null>(null);
  const [openCrits, setOpenCrits] = useState(false);
  const [selectedCat, setSelectedCat] = useState<CatRow | null>(null);
  const [q, setQ] = useState("");

  const filtered = categorias.filter((c) => {
    const t = q.trim().toLowerCase();
    return (
      !t ||
      c.nombre.toLowerCase().includes(t) ||
      (c.parentNombre || "").toLowerCase().includes(t) ||
      (c.descripcion || "").toLowerCase().includes(t)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Catálogo y reglas</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            Categorías y criterios heredados
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Administra categorías, subcategorías y los criterios ponderados que heredan automáticamente sus productos.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingCat(null);
            setOpenCat(true);
          }}
        >
          <Plus size={16} /> Nueva categoría
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Buscar categoría o subcategoría..."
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
                <th className="th">Categoría / Jerarquía</th>
                <th className="th">Criterios efectivos</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id_categoria} className="hover:bg-slate-50/60">
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <FolderTree size={16} className="text-slate-400" />
                      <div>
                        <p className="font-medium text-slate-900">
                          {c.parentNombre ? `${c.parentNombre} > ${c.nombre}` : c.nombre}
                        </p>
                        <p className="text-xs text-slate-500">{c.descripcion || "Sin descripción"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    {c.criteriosEfectivos.length === 0 ? (
                      <span className="text-xs text-amber-700">Sin criterios asignados</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {c.criteriosEfectivos.map((cr) => (
                          <span
                            key={cr.id_criterio}
                            className="inline-flex border-s border-dashed border-slate-400 ps-1 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {cr.nombre} ({cr.pesoConfigurado}%)
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="td">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${c.activo
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-rose-50 text-rose-700 ring-rose-200"
                        }`}
                    >
                      {c.activo ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex flex-wrap gap-3">
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]"
                        onClick={() => {
                          setEditingCat(c);
                          setOpenCat(true);
                        }}
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-slate-900"
                        onClick={() => {
                          setSelectedCat(c);
                          setOpenCrits(true);
                        }}
                      >
                        <Sliders size={14} /> Criterios
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="td py-10 text-center text-slate-500">
                    No hay categorías registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalShell
        open={openCat}
        title={editingCat ? `Editar categoría: ${editingCat.nombre}` : "Nueva categoría"}
        subtitle="Soporta jerarquía de categoría y subcategoría."
        onClose={() => setOpenCat(false)}
        maxWidth="max-w-2xl"
      >
        <CategoryForm initial={editingCat} allCategories={categorias} onClose={() => setOpenCat(false)} />
      </ModalShell>

      <ModalShell
        open={openCrits}
        title={selectedCat ? `Criterios de categoría: ${selectedCat.nombre}` : "Criterios de categoría"}
        subtitle="Los productos de esta categoría heredarán estos criterios automáticamente."
        onClose={() => setOpenCrits(false)}
        maxWidth="max-w-4xl"
      >
        {selectedCat ? (
          <CategoryCriteriaModalForm
            cat={selectedCat}
            catalogo={catalogo}
            onClose={() => setOpenCrits(false)}
          />
        ) : null}
      </ModalShell>
    </div>
  );
}
