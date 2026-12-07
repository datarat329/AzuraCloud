"use client";

import { useMemo, useState } from "react";
import { FileText, Search } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { PrintInvoiceButton } from "./print-invoice";
import { cancelSale } from "@/lib/actions/core";

type FacturaRow = {
  id_factura: number;
  numero: string;
  ncf: string | null;
  cliente: string;
  total: number;
  estado: string;
  fecha: string;
  fechaLarga: string;
  metodo: string;
  subtotal: number;
  itbis: number;
  empresa: string;
  productos: string;
  items: { nombre: string; cantidad: number; precio: number; subtotal: number }[];
};

function statusTone(status: string) {
  const map: Record<string, string> = {
    PAGADA: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    EMITIDA: "bg-sky-50 text-sky-700 ring-sky-200",
    PENDIENTE: "bg-amber-50 text-amber-700 ring-amber-200",
    ANULADA: "bg-rose-50 text-rose-700 ring-rose-200",
    ABIERTA: "bg-amber-50 text-amber-700 ring-amber-200",
  };
  return map[status] || "bg-slate-100 text-slate-600 ring-slate-200";
}

function money(n: number) {
  return `RD$ ${n.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function FacturasRecientes({ facturas }: { facturas: FacturaRow[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("todos");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return facturas.filter((f) => {
      const matchQ =
        !t ||
        f.numero.toLowerCase().includes(t) ||
        f.cliente.toLowerCase().includes(t) ||
        (f.ncf || "").toLowerCase().includes(t) ||
        f.productos.toLowerCase().includes(t);
      const matchEstado = estado === "todos" || f.estado === estado;
      return matchQ && matchEstado;
    });
  }, [facturas, q, estado]);

  const totalFiltrado = filtered.reduce((acc, f) => acc + (f.estado !== "ANULADA" ? f.total : 0), 0);

  function close() {
    setOpen(false);
  }

  return (
    <>
      <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
        <FileText size={16} /> Facturas recientes ({facturas.length})
      </button>

      <ModalShell
        open={open}
        title="Facturas recientes"
        subtitle="Busca y filtra facturas. Puedes imprimir o anular desde aquí."
        onClose={close}
        maxWidth="max-w-6xl"
      >
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
            <label className="relative block">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="input pl-9"
                placeholder="Buscar por factura, cliente, NCF o producto"
              />
            </label>
            <select value={estado} onChange={(e) => setEstado(e.target.value)} className="input">
              <option value="todos">Todos los estados</option>
              <option value="PAGADA">Pagada</option>
              <option value="EMITIDA">Emitida</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="ANULADA">Anulada</option>
            </select>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setQ("");
                setEstado("todos");
              }}
            >
              Limpiar
            </button>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            <span>Mostrando {filtered.length} de {facturas.length}</span>
            <span>Total (sin anuladas): {money(totalFiltrado)}</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="th">Factura</th>
                  <th className="th">Cliente</th>
                  <th className="th">Total</th>
                  <th className="th">Estado</th>
                  <th className="th">Fecha</th>
                  <th className="th">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((f) => (
                  <tr key={f.id_factura} className="hover:bg-slate-50/60">
                    <td className="td">
                      <p className="font-medium text-slate-900">{f.numero}</p>
                      <p className="text-xs text-slate-500">{f.ncf || "Sin NCF"} | {f.productos || "Sin productos"}</p>
                    </td>
                    <td className="td">{f.cliente}</td>
                    <td className="td font-medium text-slate-900">{money(f.total)}</td>
                    <td className="td">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(f.estado)}`}>
                        {f.estado}
                      </span>
                    </td>
                    <td className="td text-slate-500">{f.fecha}</td>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <PrintInvoiceButton
                          invoice={{
                            numero: f.numero,
                            ncf: f.ncf,
                            cliente: f.cliente,
                            fecha: f.fechaLarga,
                            estado: f.estado,
                            metodo: f.metodo,
                            subtotal: f.subtotal,
                            itbis: f.itbis,
                            total: f.total,
                            empresa: f.empresa,
                            items: f.items,
                          }}
                        />
                        {f.estado !== "ANULADA" ? (
                          <form action={cancelSale}>
                            <input type="hidden" name="id_factura" value={f.id_factura} />
                            <input type="hidden" name="motivo" value="Anulada por el usuario" />
                            <button className="text-sm font-medium text-rose-600 hover:text-rose-700" type="submit">
                              Anular
                            </button>
                          </form>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td className="td py-10 text-center text-slate-500" colSpan={6}>
                      No hay facturas que coincidan con los filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </ModalShell>
    </>
  );
}
