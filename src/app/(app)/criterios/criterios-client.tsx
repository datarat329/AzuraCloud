"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, SlidersHorizontal } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createCriterion, updateCriterion, deleteCriterio } from "@/lib/actions/criteria";

type CriterioRow = {
  id_criterio: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  escala_min: number;
  escala_max: number;
  unidad: string | null;
  direccion: "MAYOR_MEJOR" | "MENOR_MEJOR";
  tipo_origen: "MANUAL" | "AUTOMATICO";
  campo_auto: string | null;
  activo: boolean;
  usoCategorias: number;
  usoProductos: number;
  usoValores: number;
};

const AUTO_FIELDS = [
  { value: "PRECIO_OFERTA", label: "Precio unitario de la oferta (proveedor_producto)" },
  { value: "PLAZO_ENTREGA", label: "Plazo de entrega en días (proveedor_producto)" },
  { value: "CANTIDAD_MINIMA", label: "Cantidad mínima de pedido / MOQ (proveedor_producto)" },
  { value: "CUMPLIMIENTO_HISTORICO", label: "Cumplimiento histórico de órdenes (%)" },
];

function CriterionForm({
  initial,
  onClose,
}: {
  initial?: CriterioRow | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [tipoOrigen, setTipoOrigen] = useState<"MANUAL" | "AUTOMATICO">(
    initial?.tipo_origen || "MANUAL"
  );
  const isEdit = !!initial?.id_criterio;

  function onSubmit(fd: FormData) {
    setError("");
    start(async () => {
      try {
        if (isEdit) await updateCriterion(fd);
        else await createCriterion(fd);
        onClose();
        router.refresh();
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Error al guardar el criterio");
      }
    });
  }

  return (
    <form action={onSubmit} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_criterio" value={initial!.id_criterio} />}
      <div>
        <label className="label">Nombre del criterio</label>
        <input name="nombre" defaultValue={initial?.nombre || ""} className="input" placeholder="Ej. Garantía técnica" required />
      </div>
      <div>
        <label className="label">Código único</label>
        <input
          name="codigo"
          defaultValue={initial?.codigo || ""}
          readOnly={isEdit}
          className={`input ${isEdit ? "bg-slate-50 text-slate-500" : ""}`}
          placeholder="Se genera automático si se deja vacío"
        />
      </div>
      <div>
        <label className="label">Tipo de origen</label>
        <select
          name="tipo_origen"
          value={tipoOrigen}
          onChange={(e) => setTipoOrigen(e.target.value as "MANUAL" | "AUTOMATICO")}
          className="input"
        >
          <option value="MANUAL">Manual</option>
          <option value="AUTOMATICO">Automático</option>
        </select>
      </div>
      <div>
        <label className="label">Dirección de optimización</label>
        <select name="direccion" defaultValue={initial?.direccion || "MAYOR_MEJOR"} className="input">
          <option value="MAYOR_MEJOR">Mayor valor es mejor</option>
          <option value="MENOR_MEJOR">Menor valor es mejor</option>
        </select>
      </div>

      {tipoOrigen === "AUTOMATICO" && (
        <div className="md:col-span-2">
          <label className="label">Campo automático origen</label>
          <select name="campo_auto" defaultValue={initial?.campo_auto || "PRECIO_OFERTA"} className="input">
            {AUTO_FIELDS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="label">Escala mínima</label>
        <input name="escala_min" type="number" step="0.01" defaultValue={initial?.escala_min ?? 0} className="input" required />
      </div>
      <div>
        <label className="label">Escala máxima</label>
        <input name="escala_max" type="number" step="0.01" defaultValue={initial?.escala_max ?? 100} className="input" required />
      </div>
      <div>
        <label className="label">Unidad de medida</label>
        <input name="unidad" defaultValue={initial?.unidad || ""} className="input" placeholder="pts, %, meses, días, RD$" />
      </div>
      <div>
        <label className="label">Estado</label>
        <select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input">
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label">Descripción</label>
        <textarea
          name="descripcion"
          defaultValue={initial?.descripcion || ""}
          className="input min-h-[80px]"
          placeholder="Explica qué mide este criterio y cómo debe evaluarse."
        />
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
          {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear criterio"}
        </button>
      </div>
    </form>
  );
}

export function CriteriosClient({ criterios }: { criterios: CriterioRow[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CriterioRow | null>(null);
  const [q, setQ] = useState("");

  const filtered = criterios.filter((c) => {
    const t = q.trim().toLowerCase();
    return (
      !t ||
      c.nombre.toLowerCase().includes(t) ||
      c.codigo.toLowerCase().includes(t) ||
      (c.descripcion || "").toLowerCase().includes(t)
    );
  });

  const activos = criterios.filter((c) => c.activo).length;
  const automaticos = criterios.filter((c) => c.tipo_origen === "AUTOMATICO").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Configuración de evaluación</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Criterios de evaluación</h1>
          <p className="mt-2 text-sm text-slate-500">
            Catálogo configurable de criterios para evaluar suplidores según la naturaleza de cada categoría o producto.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus size={16} /> Nuevo criterio
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#1f6feb]/10 p-2 text-[#1f6feb]">
              <SlidersHorizontal size={18} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total criterios</p>
              <p className="text-2xl font-semibold text-slate-900">{criterios.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Criterios activos</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-700">{activos}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Automáticos / Manuales</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {automaticos} / {criterios.length - automaticos}
          </p>
        </div>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Buscar criterio por nombre, código o descripción..."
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
                <th className="th">Criterio</th>
                <th className="th">Origen</th>
                <th className="th">Dirección</th>
                <th className="th">Escala</th>
                <th className="th">Asignaciones</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id_criterio} className="hover:bg-slate-50/60">
                  <td className="td">
                    <p className="font-medium text-slate-900">{c.nombre}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono">{c.codigo}</span>
                      {c.descripcion ? ` · ${c.descripcion}` : ""}
                    </p>
                  </td>
                  <td className="td">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {c.tipo_origen === "AUTOMATICO" ? `Automático` : "Manual"}
                    </span>
                  </td>
                  <td className="td">
                    {c.direccion === "MENOR_MEJOR" ? "Menor mejor" : "Mayor mejor"}
                  </td>
                  <td className="td">
                    {c.escala_min} - {c.escala_max} {c.unidad || ""}
                  </td>
                  <td className="td text-xs text-slate-500">
                    {c.usoCategorias} cat. · {c.usoProductos} prod. · {c.usoValores} eval.
                  </td>
                  <td className="td">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${c.activo
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : "bg-rose-50 text-rose-700 ring-rose-200"
                        }`}
                    >
                      {c.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <button
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]"
                        onClick={() => {
                          setEditing(c);
                          setOpen(true);
                        }}
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        className="text-sm font-medium text-rose-600 hover:text-rose-700"
                        onClick={async () => {
                          const uso = c.usoCategorias + c.usoProductos + c.usoValores;
                          const msg = uso > 0
                            ? `"${c.nombre}" está en uso (${c.usoCategorias} cat., ${c.usoProductos} prod., ${c.usoValores} valores). Si continúas se eliminará en cascada de esas asignaciones. ¿Continuar?`
                            : `¿Eliminar el criterio "${c.nombre}"?`;
                          if (!confirm(msg)) return;
                          const fd = new FormData();
                          fd.set("id_criterio", String(c.id_criterio));
                          fd.set("forzar", "true");
                          try {
                            await deleteCriterio(fd);
                            window.location.reload();
                          } catch (e: unknown) {
                            alert(e instanceof Error ? e.message : "No se pudo eliminar");
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="td py-10 text-center text-slate-500">
                    No hay criterios registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalShell
        open={open}
        title={editing ? `Editar criterio: ${editing.nombre}` : "Nuevo criterio de evaluación"}
        subtitle="Define cómo se mide este criterio y su dirección de optimización."
        onClose={() => setOpen(false)}
        maxWidth="max-w-3xl"
      >
        <CriterionForm initial={editing} onClose={() => setOpen(false)} />
      </ModalShell>
    </div>
  );
}
