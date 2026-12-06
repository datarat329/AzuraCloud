"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export type PickerColumn<T> = {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
};

type Props<T extends { id: string | number }> = {
  open: boolean;
  title: string;
  rows: T[];
  columns: PickerColumn<T>[];
  searchKeys: (keyof T)[];
  onSelect: (row: T) => void;
  onClose: () => void;
  createHref?: string;
  createLabel?: string;
};

export function EntityPickerModal<T extends { id: string | number }>({
  open,
  title,
  rows,
  columns,
  searchKeys,
  onSelect,
  onClose,
  createHref,
  createLabel = "Crear nuevo",
}: Props<T>) {
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) return;
    setQ("");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(term))
    );
  }, [q, rows, searchKeys]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/45" onClick={onClose} />
      <div className="relative z-10 flex w-full max-w-4xl max-h-[85vh] flex-col rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-500">Busca y selecciona un registro.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="input pl-9"
              placeholder="Buscar por nombre, código o teléfono..."
            />
          </div>
          {createHref && (
            <a href={createHref} className="btn btn-secondary whitespace-nowrap">{createLabel}</a>
          )}
        </div>

        <div className="overflow-auto px-5 py-3">
          <table className="min-w-full">
            <thead className="bg-slate-50/70 sticky top-0">
              <tr>
                {columns.map((c) => <th key={c.key} className="th">{c.label}</th>)}
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={String(row.id)} className="hover:bg-slate-50/60">
                  {columns.map((c) => (
                    <td key={c.key} className="td">
                      {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? "—")}
                    </td>
                  ))}
                  <td className="td">
                    <button
                      className="text-sm font-semibold text-[#1f6feb] hover:text-[#1559c7]"
                      onClick={() => { onSelect(row); onClose(); }}
                    >
                      Seleccionar
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td className="td py-10 text-center text-slate-500" colSpan={columns.length + 1}>No se encontraron resultados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">{filtered.length} registro(s)</div>
      </div>
    </div>
  );
}
