"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PackageCheck, XCircle, X } from "lucide-react";
import { confirmOrder, receiveOrder, cancelOrder, approveOrder, rejectOrder } from "@/lib/actions/core";

type Detail = { id_detalle: number | bigint; nombre: string; cantidad: number; id_producto: number };
type Perms = { canApprove: boolean; canConfirm: boolean; canReceive: boolean; canCancel: boolean };

function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/45" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function OrderActions({ orderId, numeroOrden, detalles, perms, status }: { orderId: number; numeroOrden: string; detalles: Detail[]; perms: Perms; status: string }) {
  const router = useRouter();
  const [modal, setModal] = useState<null | "approve" | "confirm" | "receive" | "cancel">(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const run = (fn: (fd: FormData) => Promise<void>, fd: FormData) => {
    setError("");
    start(async () => {
      try { await fn(fd); setModal(null); router.refresh(); }
      catch (e: unknown) { setError(e instanceof Error ? e.message : "Error al procesar la acción"); }
    });
  };

  const showApprove = status === "PENDIENTE" && perms.canApprove;
  const showConfirm = status === "ENVIADA" && perms.canConfirm;
  const showReceive = ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA"].includes(status) && perms.canReceive;
  const showCancel = !["RECIBIDA", "CANCELADA"].includes(status) && perms.canCancel;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {showApprove && <button className="btn btn-primary" onClick={() => setModal("approve")}>Aprobar / Rechazar</button>}
        {showConfirm && <button className="btn btn-primary" onClick={() => setModal("confirm")}><CheckCircle2 size={16} /> Marcar como confirmada</button>}
        {showReceive && <button className="btn btn-secondary" onClick={() => setModal("receive")}><PackageCheck size={16} /> Registrar recepción</button>}
        {showCancel && <button className="btn btn-danger" onClick={() => setModal("cancel")}><XCircle size={16} /> Cancelar orden</button>}
        {!showApprove && !showConfirm && !showReceive && !showCancel && (
          <span className="text-sm text-slate-500">No hay acciones disponibles para tu rol o el estado actual.</span>
        )}
      </div>

      <Modal open={modal === "approve"} title="Aprobar o rechazar orden" onClose={() => setModal(null)}>
        <p className="text-sm text-slate-600 mb-4">Revisa la orden antes de aprobar. Si rechazas, el motivo es obligatorio.</p>
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form action={(fd) => run(approveOrder, fd)} className="mb-4">
          <input type="hidden" name="id_orden" value={orderId} />
          <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Procesando..." : "Aprobar y emitir"}</button>
        </form>
        <div className="border-t border-slate-100 pt-4">
          <form action={(fd) => run(rejectOrder, fd)} className="space-y-3">
            <input type="hidden" name="id_orden" value={orderId} />
            <div>
              <label className="label">Motivo de rechazo</label>
              <textarea name="motivo" className="input min-h-[90px]" placeholder="Indique el motivo" required />
            </div>
            <button className="btn btn-danger" type="submit" disabled={pending}>{pending ? "Procesando..." : "Rechazar orden"}</button>
          </form>
        </div>
      </Modal>

      <Modal open={modal === "confirm"} title="Confirmar orden con proveedor" onClose={() => setModal(null)}>
        <p className="text-sm text-slate-600 mb-4">Confirma que el proveedor aceptó la orden {numeroOrden}.</p>
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form action={(fd) => run(confirmOrder, fd)} className="space-y-4">
          <input type="hidden" name="id_orden" value={orderId} />
          <div>
            <label className="label">Comentario (opcional)</label>
            <textarea name="comentario" className="input min-h-[80px]" placeholder="Nota de confirmación" />
          </div>
          <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Procesando..." : "Confirmar orden"}</button>
        </form>
      </Modal>

      <Modal open={modal === "receive"} title="Registrar recepción de mercancía" onClose={() => setModal(null)}>
        <p className="text-sm text-slate-600 mb-4">Registra cantidades recibidas y número de lote. Puede ser parcial o total.</p>
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form action={(fd) => run(receiveOrder, fd)} className="space-y-4">
          <input type="hidden" name="id_orden" value={orderId} />
          {detalles.map((d) => (
            <div key={String(d.id_detalle)} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 md:grid-cols-3">
              <div className="md:col-span-3 text-sm font-medium text-slate-900">{d.nombre} <span className="text-slate-500">(pedido: {d.cantidad})</span></div>
              <input type="hidden" name="id_detalle" value={String(d.id_detalle)} />
              <div>
                <label className="label">Cantidad recibida</label>
                <input name="cantidad_recibida" type="number" min="0" step="0.001" defaultValue={d.cantidad} className="input" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Número de lote</label>
                <input name="numero_lote" className="input" defaultValue={`LOT-${numeroOrden}-${d.id_producto}`} />
              </div>
            </div>
          ))}
          <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Procesando..." : "Registrar recepción"}</button>
        </form>
      </Modal>

      <Modal open={modal === "cancel"} title="Cancelar orden" onClose={() => setModal(null)}>
        <p className="text-sm text-slate-600 mb-4">Esta acción cancelará la orden y liberará el tránsito. El motivo es obligatorio.</p>
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form action={(fd) => run(cancelOrder, fd)} className="space-y-4">
          <input type="hidden" name="id_orden" value={orderId} />
          <div>
            <label className="label">Motivo de cancelación</label>
            <textarea name="motivo" className="input min-h-[100px]" placeholder="Indique el motivo" required />
          </div>
          <button className="btn btn-danger" type="submit" disabled={pending}>{pending ? "Procesando..." : "Confirmar cancelación"}</button>
        </form>
      </Modal>
    </>
  );
}
