"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PackageCheck, XCircle, X } from "lucide-react";
import { confirmOrder, receiveOrder, cancelOrder, approveOrder, rejectOrder } from "@/lib/actions/core";
import { saveOrderSupplierEvaluation } from "@/lib/actions/criteria";

type Detail = { id_detalle: number | bigint; nombre: string; cantidad: number; id_producto: number; recibida: number };
type Perms = { canApprove: boolean; canConfirm: boolean; canReceive: boolean; canCancel: boolean };
type EvalCriterion = { id_criterio: number; nombre: string; unidad: string | null; escala_min: number; escala_max: number; descripcion: string | null };
type EvalInitial = { id_criterio: number; valor: number | null };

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

export function OrderActions({
  orderId,
  numeroOrden,
  detalles,
  perms,
  status,
  supplierId,
  supplierName,
  productIds,
  evalCriteria,
  evalInitialValues,
  evaluationDone,
}: {
  orderId: number;
  numeroOrden: string;
  detalles: Detail[];
  perms: Perms;
  status: string;
  supplierId: number;
  supplierName: string;
  productIds: number[];
  evalCriteria: EvalCriterion[];
  evalInitialValues: EvalInitial[];
  evaluationDone: boolean;
}) {
  const router = useRouter();
  const [modal, setModal] = useState<null | "approve" | "confirm" | "receive" | "cancel" | "eval">(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [evalDone, setEvalDone] = useState(evaluationDone);
  const [evalValues, setEvalValues] = useState<Record<number, string>>(() => {
    const m: Record<number, string> = {};
    for (const v of evalInitialValues) m[v.id_criterio] = v.valor === null || v.valor === undefined ? "" : String(v.valor);
    return m;
  });

  const run = (fn: (fd: FormData) => Promise<unknown>, fd: FormData, after?: (res: unknown) => void) => {
    setError("");
    start(async () => {
      try {
        const res = await fn(fd);
        setModal(null);
        router.refresh();
        after?.(res);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Error al procesar la acción");
      }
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
        {showReceive && <button className="btn btn-secondary" onClick={() => { setError(""); setModal("receive"); }}><PackageCheck size={16} /> Registrar recepción</button>}
        {showCancel && <button className="btn btn-danger" onClick={() => setModal("cancel")}><XCircle size={16} /> Cancelar orden</button>}
        {status === "RECIBIDA" && evalCriteria.length > 0 && perms.canConfirm && !evalDone && (
          <button className="btn btn-secondary" onClick={() => { setError(""); setModal("eval"); }}>Evaluar suplidor</button>
        )}
        {!showApprove && !showConfirm && !showReceive && !showCancel && !(status === "RECIBIDA" && evalCriteria.length > 0 && perms.canConfirm) && (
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
        <p className="text-sm text-slate-600 mb-4">Registra las cantidades recibidas. Solo puedes ingresar lo pendiente por cada producto.</p>
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form
          action={(fd) =>
            run(receiveOrder, fd, (res) => {
              const r = res as { estado?: string } | void;
              if (r && r.estado === "RECIBIDA" && evalCriteria.length > 0 && !evalDone) {
                setModal("eval");
              }
            })
          }
          className="space-y-4"
        >
          <input type="hidden" name="id_orden" value={orderId} />
          {detalles.filter((d) => Math.max(Number(d.cantidad) - Number(d.recibida || 0), 0) > 0).map((d) => {
            const pendiente = Math.max(Number(d.cantidad) - Number(d.recibida || 0), 0);
            return (
              <div key={String(d.id_detalle)} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 md:grid-cols-3">
                <div className="md:col-span-3 text-sm font-medium text-slate-900">
                  {d.nombre}
                  <span className="text-slate-500"> (pedido: {d.cantidad} / recibido: {d.recibida} / pendiente: {pendiente})</span>
                </div>
                <input type="hidden" name="id_detalle" value={String(d.id_detalle)} />
                <div>
                  <label className="label">Cantidad recibida</label>
                  <input
                    name="cantidad_recibida"
                    type="number"
                    min="0"
                    max={pendiente}
                    step="0.001"
                    defaultValue={pendiente}
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Número de lote</label>
                  <input name="numero_lote" className="input" defaultValue={`LOT-${numeroOrden}-${d.id_producto}`} />
                </div>
              </div>
            );
          })}
          {detalles.every((d) => Math.max(Number(d.cantidad) - Number(d.recibida || 0), 0) <= 0) ? (
            <p className="text-sm text-slate-500">No hay productos pendientes por recibir.</p>
          ) : (
            <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Procesando..." : "Registrar recepción"}</button>
          )}
        </form>
      </Modal>

      <Modal open={modal === "eval"} title="Evaluar suplidor" onClose={() => setModal(null)}>
        <p className="text-sm text-slate-600 mb-4">
          Orden finalizada. Evalúa al suplidor <span className="font-medium text-slate-900">{supplierName}</span>. Los criterios mostrados son los aplicables a los productos de la orden (sin repetir) y el valor se aplicará a cada producto.
        </p>
        {evalDone && <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Esta orden ya tiene una evaluación registrada.</div>}
        {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <form
          action={(fd) => {
            fd.set("id_orden", String(orderId));
            fd.set("id_proveedor", String(supplierId));
            fd.set("product_ids", productIds.join(","));
            const items = evalCriteria.map((c) => {
              const raw = evalValues[c.id_criterio];
              return { id_criterio: c.id_criterio, valor: raw === "" ? null : Number(raw), fuente: "MANUAL", nota: "Evaluación al finalizar orden" };
            });
            fd.set("items", JSON.stringify(items));
            run(saveOrderSupplierEvaluation, fd, () => setEvalDone(true));
          }}
          className="space-y-4"
        >
          {evalCriteria.length === 0 ? (
            <p className="text-sm text-slate-500">No hay criterios manuales configurados para los productos de esta orden.</p>
          ) : (
            <div className="space-y-3">
              {evalCriteria.map((c) => (
                <div key={c.id_criterio} className="grid gap-2 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-[1fr_180px] sm:items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{c.nombre}</p>
                    <p className="text-xs text-slate-500">
                      Escala {c.escala_min} - {c.escala_max}{c.unidad ? ` ${c.unidad}` : ""}
                    </p>
                  </div>
                  <input
                    type="number"
                    min={c.escala_min}
                    max={c.escala_max}
                    step="0.01"
                    className="input"
                    value={evalValues[c.id_criterio] ?? ""}
                    onChange={(e) => setEvalValues((prev) => ({ ...prev, [c.id_criterio]: e.target.value }))}
                    placeholder="Valor"
                  />
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-end gap-3">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Omitir</button>
            <button type="submit" className="btn btn-primary" disabled={pending || evalCriteria.length === 0 || evalDone}>{pending ? "Guardando..." : "Guardar evaluación"}</button>
          </div>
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
