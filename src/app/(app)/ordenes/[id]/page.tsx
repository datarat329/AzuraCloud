import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, FileText, PackageCheck, Send, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { approveOrder, rejectOrder, confirmOrder, receiveOrder, cancelOrder } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

const flow = ["PENDIENTE", "ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"];

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const order = await prisma.orden_compra.findUnique({
    where: { id_orden: id },
    include: {
      proveedor: true,
      usuario_orden_compra_id_usuario_creaTousuario: true,
      usuario_orden_compra_id_usuario_apruebaTousuario: true,
      detalle_orden: { include: { producto: true } },
    },
  });
  if (!order) return notFound();

  const status = order.estado;
  const canApprove = status === "PENDIENTE";
  const canConfirm = status === "ENVIADA";
  const canReceive = ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA"].includes(status);
  const canCancel = !["RECIBIDA", "CANCELADA"].includes(status);
  const isClosed = ["RECIBIDA", "CANCELADA"].includes(status);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"><ArrowLeft size={16} /> Volver a órdenes</Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#1f6feb]">Detalle de orden</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{order.numero_orden}</h1>
            <p className="mt-2 text-sm text-slate-500">{order.proveedor.razon_social}</p>
          </div>
          <span className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset ${statusTone(status)}`}>{status}</span>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Información general</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ["Proveedor", order.proveedor.razon_social],
                ["Monto total", money(Number(order.monto_total))],
                ["Umbral aplicado", money(Number(order.umbral_aplicado))],
                ["Creada por", order.usuario_orden_compra_id_usuario_creaTousuario.username],
                ["Aprobador", order.usuario_orden_compra_id_usuario_apruebaTousuario?.username ?? "Pendiente"],
                ["Fecha de creación", fmtDate(order.fecha_creacion)],
                ["Fecha aprobación", fmtDate(order.fecha_aprobacion)],
                ["Fecha envío", fmtDate(order.fecha_envio)],
              ].map(([k, v]) => (
                <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k}</dt><dd className="mt-1 text-sm font-medium text-slate-900">{v}</dd></div>
              ))}
            </dl>
            {order.motivo_rechazo && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><span className="font-semibold">Motivo:</span> {order.motivo_rechazo}</div>}
          </section>

          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Detalle de productos</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-slate-50/70"><tr><th className="th">Producto</th><th className="th">Cantidad</th><th className="th">Precio</th><th className="th">Subtotal</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {order.detalle_orden.map((d) => (
                    <tr key={String(d.id_detalle)}>
                      <td className="td">{d.producto.nombre}</td>
                      <td className="td">{Number(d.cantidad)}</td>
                      <td className="td">{money(Number(d.precio_unitario))}</td>
                      <td className="td font-medium text-slate-900">{money(Number(d.subtotal))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {canApprove && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Aprobación</h2>
              <p className="mt-1 text-sm text-slate-500">Aprueba o rechaza la orden. El motivo es obligatorio al rechazar.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <form action={approveOrder}><input type="hidden" name="id_orden" value={id} /><button className="btn btn-primary" type="submit"><Send size={16} /> Aprobar y emitir</button></form>
              </div>
              <form action={rejectOrder} className="mt-4 space-y-3">
                <input type="hidden" name="id_orden" value={id} />
                <div><label className="label">Motivo de rechazo</label><textarea name="motivo" className="input min-h-[90px]" placeholder="Indique el motivo" required /></div>
                <button className="btn btn-danger" type="submit"><XCircle size={16} /> Rechazar</button>
              </form>
            </section>
          )}

          {canConfirm && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Confirmación del proveedor</h2>
              <p className="mt-1 text-sm text-slate-500">Registra la confirmación cuando el proveedor acepte la orden.</p>
              <form action={confirmOrder} className="mt-4"><input type="hidden" name="id_orden" value={id} /><button className="btn btn-primary" type="submit"><CheckCircle2 size={16} /> Marcar como confirmada</button></form>
            </section>
          )}

          {canReceive && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Recepción de mercancía</h2>
              <p className="mt-1 text-sm text-slate-500">Registra cantidades recibidas y lote. La recepción puede ser parcial o total.</p>
              <form action={receiveOrder} className="mt-4 space-y-4">
                <input type="hidden" name="id_orden" value={id} />
                {order.detalle_orden.map((d) => (
                  <div key={String(d.id_detalle)} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 md:grid-cols-3">
                    <div className="md:col-span-3 text-sm font-medium text-slate-900">{d.producto.nombre} <span className="text-slate-500">(pedido: {Number(d.cantidad)})</span></div>
                    <input type="hidden" name="id_detalle" value={String(d.id_detalle)} />
                    <div><label className="label">Cantidad recibida</label><input name="cantidad_recibida" type="number" min="0" step="0.001" defaultValue={Number(d.cantidad)} className="input" /></div>
                    <div><label className="label">Número de lote</label><input name="numero_lote" className="input" defaultValue={`LOT-${order.numero_orden}-${d.id_producto}`} /></div>
                  </div>
                ))}
                <button className="btn btn-primary" type="submit"><PackageCheck size={16} /> Registrar recepción</button>
              </form>
            </section>
          )}

          {canCancel && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Cancelar orden</h2>
              <p className="mt-1 text-sm text-slate-500">Cancela la orden y libera la cantidad en tránsito.</p>
              <form action={cancelOrder} className="mt-4 space-y-3">
                <input type="hidden" name="id_orden" value={id} />
                <div><label className="label">Motivo de cancelación</label><textarea name="motivo" className="input min-h-[80px]" placeholder="Indique el motivo" required /></div>
                <button className="btn btn-danger" type="submit"><XCircle size={16} /> Cancelar orden</button>
              </form>
            </section>
          )}

          {isClosed && (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-slate-900">Orden cerrada</h2>
              <p className="mt-2 text-sm text-slate-600">{status === "RECIBIDA" ? "La orden fue recibida y cerrada correctamente." : `La orden fue cancelada. Motivo: ${order.motivo_rechazo || "No especificado"}.`}</p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Estado del proceso</h2>
            <div className="mt-5 space-y-4">
              {flow.map((step, index) => {
                const currentIndex = flow.indexOf(status);
                const done = status === "CANCELADA" ? false : index <= currentIndex;
                const current = step === status;
                return (
                  <div key={step} className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[#1f6feb] text-white" : "bg-slate-100 text-slate-400"}`}>{done ? <CheckCircle2 size={14} /> : index + 1}</div>
                    <div><p className={`text-sm font-medium ${current ? "text-[#1f6feb]" : done ? "text-slate-900" : "text-slate-400"}`}>{step}</p>{current && <p className="text-xs text-slate-500">Estado actual</p>}</div>
                  </div>
                );
              })}
              {status === "CANCELADA" && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white"><XCircle size={14} /></div>
                  <div><p className="text-sm font-medium text-rose-700">CANCELADA</p><p className="text-xs text-slate-500">Estado actual</p></div>
                </div>
              )}
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Resumen</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><FileText size={16} className="text-slate-400" /> Monto: <span className="font-medium text-slate-900">{money(Number(order.monto_total))}</span></div>
              <div className="flex items-center gap-2 text-slate-600"><Clock3 size={16} className="text-slate-400" /> Creada: <span className="font-medium text-slate-900">{fmtDate(order.fecha_creacion)}</span></div>
              <div className="flex items-center gap-2 text-slate-600"><PackageCheck size={16} className="text-slate-400" /> Productos: <span className="font-medium text-slate-900">{order.detalle_orden.length}</span></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
