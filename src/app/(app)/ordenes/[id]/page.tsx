import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock3, FileText, PackageCheck, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/auth";
import { money, fmtDate, statusTone } from "@/lib/format";
import { OrderActions } from "./actions";
import { PrintOrderButton, PrintReceptionButton } from "./print-actions";
import { getSetting } from "@/lib/settings";

export const dynamic = "force-dynamic";

const flow = ["PENDIENTE", "ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"];

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [order, session, empresaNombre] = await Promise.all([
    prisma.orden_compra.findUnique({
      where: { id_orden: id },
      include: {
        proveedor: true,
        usuario_orden_compra_id_usuario_creaTousuario: true,
        usuario_orden_compra_id_usuario_apruebaTousuario: true,
        detalle_orden: { include: { producto: true } },
      },
    }),
    getSession(),
    getSetting("empresa_nombre", "AzuraCloud"),
  ]);
  if (!order) return notFound();
  if (!session) return notFound();

  const eventos = await prisma.evento.findMany({
    where: { entidad: "orden_compra", entidad_id: String(order.id_orden) },
    include: { usuario: true },
    orderBy: { fecha_evento: "desc" },
    take: 20,
  });

  const status = order.estado;
  const perms = {
    canApprove: can(session, "ordenes.aprobar"),
    canConfirm: can(session, "ordenes.confirmar"),
    canReceive: can(session, "ordenes.recibir"),
    canCancel: can(session, "ordenes.cancelar"),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"><ArrowLeft size={16} /> Volver a órdenes</Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-[#1f6feb]">Detalle de orden</p>
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(status)}`}>{status}</span>
          </div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{order.numero_orden}</h1>
          <p className="mt-2 text-sm text-slate-500">{order.proveedor.razon_social} · Creada {fmtDate(order.fecha_creacion)}</p>
        </div>
        <div className="card p-4 lg:min-w-[420px]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Acciones</p>
          <div className="flex flex-wrap gap-2">
            <div className="flex flex-wrap gap-2 border-e border-slate-100 pe-2">
              <PrintOrderButton order={{
                numero: order.numero_orden,
                fecha: order.fecha_creacion.toLocaleString("es-DO"),
                proveedor: order.proveedor.razon_social,
                rnc: order.proveedor.rnc,
                contacto: order.proveedor.contacto,
                estado: order.estado,
                total: Number(order.monto_total),
                creadoPor: order.usuario_orden_compra_id_usuario_creaTousuario.username,
                aprobadoPor: order.usuario_orden_compra_id_usuario_apruebaTousuario?.username ?? null,
                empresa: empresaNombre,
                lineas: order.detalle_orden.map((d) => ({ producto: d.producto.nombre, cantidad: Number(d.cantidad), precio: Number(d.precio_unitario), subtotal: Number(d.subtotal) })),
              }} />
              {(["CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA", "ENVIADA"].includes(status)) && (
                <PrintReceptionButton order={{
                  numero: order.numero_orden,
                  fecha: order.fecha_creacion.toLocaleString("es-DO"),
                  proveedor: order.proveedor.razon_social,
                  rnc: order.proveedor.rnc,
                  contacto: order.proveedor.contacto,
                  estado: order.estado,
                  total: Number(order.monto_total),
                  creadoPor: order.usuario_orden_compra_id_usuario_creaTousuario.username,
                  aprobadoPor: order.usuario_orden_compra_id_usuario_apruebaTousuario?.username ?? null,
                  empresa: empresaNombre,
                  lineas: order.detalle_orden.map((d) => ({ producto: d.producto.nombre, cantidad: Number(d.cantidad), precio: Number(d.precio_unitario), subtotal: Number(d.subtotal) })),
                }} />
              )}
            </div>
            <OrderActions
              orderId={id}
              numeroOrden={order.numero_orden}
              status={status}
              detalles={order.detalle_orden.map((d) => ({ id_detalle: Number(d.id_detalle), nombre: d.producto.nombre, cantidad: Number(d.cantidad), id_producto: d.id_producto }))}
              perms={perms}
            />
          </div>
          <p className="mt-3 text-xs text-slate-400">Usuario: {session.nombre} {session.apellido} ({session.rol})</p>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-3">
          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Información general</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            <h2 className="text-base font-semibold text-slate-900">Productos de la orden</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-slate-50/70">
                  <tr>
                    <th className="th">Producto</th>
                    <th className="th">Cantidad pedida</th>
                    <th className="th">Cantidad recibida</th>
                    <th className="th">Pendiente</th>
                    <th className="th">Precio</th>
                    <th className="th">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.detalle_orden.map((d) => {
                    const pedida = Number(d.cantidad);
                    const recibida = status === "RECIBIDA" ? pedida : status === "PARCIALMENTE_RECIBIDA" ? null : 0;
                    const pendiente = recibida === null ? null : Math.max(pedida - recibida, 0);
                    return (
                      <tr key={String(d.id_detalle)}>
                        <td className="td">{d.producto.nombre}</td>
                        <td className="td">{pedida}</td>
                        <td className="td">{recibida === null ? <span className="text-amber-700 font-medium">Parcial</span> : recibida}</td>
                        <td className="td">{pendiente === null ? <span className="text-amber-700">Pendiente</span> : pendiente}</td>
                        <td className="td">{money(Number(d.precio_unitario))}</td>
                        <td className="td font-medium text-slate-900">{money(Number(d.subtotal))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-base font-semibold text-slate-900">Historial</h2>
            <p className="mt-1 text-sm text-slate-500">Registro de acciones realizadas sobre esta orden.</p>
            <div className="mt-4 space-y-4">
              {eventos.map((e) => (
                <div key={String(e.id_evento)} className="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <div className="mt-0.5 h-2.5 w-2.5 rounded-full bg-[#1f6feb]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-900">{e.descripcion}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{e.usuario?.username || "sistema"} · {fmtDate(e.fecha_evento)}</p>
                  </div>
                  <span className="text-xs text-slate-400">{e.accion}</span>
                </div>
              ))}
              {eventos.length === 0 && <p className="text-sm text-slate-500">No hay eventos registrados para esta orden.</p>}
            </div>
          </section>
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
