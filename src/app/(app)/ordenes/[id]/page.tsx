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
import { resolveEffectiveCriteria, type CategoryNode, type CategoryCriterionConfig, type ProductCriterionConfig, type CriterionCatalogItem, type CriterionDirection, type CriterionOriginType, type CriterionAutoField, type CriterionLevel } from "@/lib/scoring-engine";

export const dynamic = "force-dynamic";

const flow = ["PENDIENTE", "ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"];

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const [order, session, empresaNombre, recepcionesMov] = await Promise.all([
    prisma.orden_compra.findUnique({
      where: { id_orden: id },
      include: {
        proveedor: true,
        usuario_orden_compra_id_usuario_creaTousuario: true,
        usuario_orden_compra_id_usuario_apruebaTousuario: true,
        detalle_orden: { include: { producto: true } },
        evaluacion: {
          include: { evaluacion_detalle: true },
          orderBy: { fecha_evaluacion: "desc" },
          take: 5,
        },
      },
    }),
    getSession(),
    getSetting("empresa_nombre", "AzuraCloud"),
    prisma.movimiento.findMany({
      where: { id_orden: id, tipo: "ENTRADA" },
      select: { id_producto: true, cantidad: true },
    }),
  ]);
  if (!order) return notFound();
  if (!session) return notFound();

  const recibidoPorProducto = new Map<number, number>();
  for (const m of recepcionesMov) {
    recibidoPorProducto.set(m.id_producto, (recibidoPorProducto.get(m.id_producto) || 0) + Number(m.cantidad));
  }

  // Criterios agrupados de los productos de la orden (para evaluación al finalizar)
  const productIds = order.detalle_orden.map((d) => d.id_producto);
  const [cats, critCatalog, catCrit, prodCrit, manualVals] = await Promise.all([
    prisma.categoria.findMany({ select: { id_categoria: true, nombre: true, parent_id: true } }),
    prisma.criterio_evaluacion.findMany(),
    prisma.categoria_criterio.findMany(),
    prisma.producto_criterio.findMany({ where: { id_producto: { in: productIds } } }),
    prisma.proveedor_producto_criterio.findMany({
      where: { id_proveedor: order.id_proveedor, id_producto: { in: productIds } },
      orderBy: { fecha_registro: "desc" },
    }),
  ]);
  const categoriesMap = new Map<number, CategoryNode>(cats.map((c) => [c.id_categoria, { id_categoria: c.id_categoria, nombre: c.nombre, parent_id: c.parent_id }]));
  const criteriaCatalog = new Map<number, CriterionCatalogItem>(critCatalog.map((c) => [c.id_criterio, {
    id_criterio: c.id_criterio, codigo: c.codigo, nombre: c.nombre, descripcion: c.descripcion,
    escala_min: Number(c.escala_min), escala_max: Number(c.escala_max), unidad: c.unidad,
    direccion: (c.direccion as CriterionDirection) || "MAYOR_MEJOR",
    tipo_origen: (c.tipo_origen as CriterionOriginType) || "MANUAL",
    campo_auto: (c.campo_auto as CriterionAutoField | null) || null,
    activo: c.activo,
  }]));
  const categoryCriteria: CategoryCriterionConfig[] = catCrit.map((cc) => ({
    id_categoria: cc.id_categoria, id_criterio: cc.id_criterio, peso: Number(cc.peso),
    nivel: (cc.nivel as CriterionLevel) || "MEDIO", obligatorio: cc.obligatorio,
    valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null, activo: cc.activo,
  }));
  const productCriteria: ProductCriterionConfig[] = prodCrit.map((pc) => ({
    id_producto: pc.id_producto, id_criterio: pc.id_criterio, peso: Number(pc.peso),
    nivel: (pc.nivel as CriterionLevel) || "MEDIO", obligatorio: pc.obligatorio,
    valor_minimo_aceptable: pc.valor_minimo_aceptable != null ? Number(pc.valor_minimo_aceptable) : null, excluir: pc.excluir, activo: pc.activo,
  }));

  const groupedCritMap = new Map<number, { id_criterio: number; nombre: string; unidad: string | null; escala_min: number; escala_max: number; descripcion: string | null }>();
  for (const det of order.detalle_orden) {
    const eff = resolveEffectiveCriteria({
      productId: det.id_producto,
      categoryId: det.producto.id_categoria,
      categoriesMap,
      categoryCriteria,
      productCriteria,
      criteriaCatalog,
    });
    for (const c of eff.criterios) {
      if (c.tipo_origen !== "MANUAL") continue; // evaluación manual como en proveedores
      if (!groupedCritMap.has(c.id_criterio)) {
        groupedCritMap.set(c.id_criterio, {
          id_criterio: c.id_criterio,
          nombre: c.nombre,
          unidad: c.unidad,
          escala_min: c.escala_min,
          escala_max: c.escala_max,
          descripcion: c.descripcion,
        });
      }
    }
  }
  const evalCriteria = Array.from(groupedCritMap.values());
  const lastManualByCrit = new Map<number, number>();
  for (const mv of manualVals) {
    if (!lastManualByCrit.has(mv.id_criterio)) lastManualByCrit.set(mv.id_criterio, Number(mv.valor));
  }
  const evaluationDone = order.evaluacion.some((e) => e.tipo === "POST_RECEPCION");
  const evalInitialValues = evalCriteria.map((c) => ({
    id_criterio: c.id_criterio,
    valor: lastManualByCrit.has(c.id_criterio) ? lastManualByCrit.get(c.id_criterio)! : null,
  }));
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
              supplierId={order.id_proveedor}
              supplierName={order.proveedor.razon_social}
              productIds={productIds}
              evalCriteria={evalCriteria}
              evalInitialValues={evalInitialValues}
              evaluationDone={evaluationDone}
              detalles={order.detalle_orden.map((d) => ({ id_detalle: Number(d.id_detalle), nombre: d.producto.nombre, cantidad: Number(d.cantidad), id_producto: d.id_producto, recibida: Math.min(recibidoPorProducto.get(d.id_producto) || 0, Number(d.cantidad)) }))}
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
                    const recibida = Math.min(recibidoPorProducto.get(d.id_producto) || 0, pedida);
                    const pendiente = Math.max(pedida - recibida, 0);
                    return (
                      <tr key={String(d.id_detalle)}>
                        <td className="td">{d.producto.nombre}</td>
                        <td className="td">{pedida}</td>
                        <td className="td">
                          <span className={recibida > 0 ? "font-medium text-slate-900" : "text-slate-500"}>{recibida}</span>
                        </td>
                        <td className="td">
                          <span className={pendiente > 0 ? "font-medium text-amber-700" : "text-emerald-700"}>{pendiente}</span>
                        </td>
                        <td className="td">{money(Number(d.precio_unitario))}</td>
                        <td className="td font-medium text-slate-900">{money(Number(d.subtotal))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card p-6 hidden">
            <h2 className="text-base font-semibold text-slate-900">Auditoría de selección del suplidor</h2>
            <p className="mt-1 text-sm text-slate-500">Snapshot de criterios, pesos y puntajes calculados al generar la orden.</p>
            {(() => {
              const snap = order.evaluacion_seleccion as null | {
                puntaje_elegido?: number | null;
                estado_evaluacion?: string;
                regla_resumen?: string;
                motivo_estado?: string;
                coincide_recomendado?: boolean;
                ranking_candidatos?: Array<{ id_proveedor: number; razon_social: string; puntajePromedio: number | null; estado: string; apto: boolean }>;
              };
              const ev = order.evaluacion[0];
              if (!snap && !ev) {
                return <p className="mt-4 text-sm text-slate-500">Esta orden no cuenta con snapshot de evaluación registrado.</p>;
              }
              return (
                <div className="mt-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Puntaje obtenido</p>
                      <p className="mt-1 text-lg font-bold text-[#1f6feb]">
                        {snap?.puntaje_elegido != null ? `${Number(snap.puntaje_elegido).toFixed(2)} / 100` : ev ? `${Number(ev.puntaje_total).toFixed(2)} / 100` : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estado de evaluación</p>
                      <p className="mt-1 font-medium text-slate-900">{snap?.estado_evaluacion || ev?.estado || "COMPLETA"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Regla aplicada</p>
                      <p className="mt-1 text-xs text-slate-700">{snap?.regla_resumen || ev?.regla_resumen || "Evaluación por criterios"}</p>
                    </div>
                  </div>

                  {ev && ev.evaluacion_detalle.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="min-w-full text-xs">
                        <thead className="bg-slate-50/80">
                          <tr>
                            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-500">Criterio</th>
                            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-500">Nivel</th>
                            <th className="px-3 py-2 text-right font-semibold uppercase text-slate-500">Peso</th>
                            <th className="px-3 py-2 text-left font-semibold uppercase text-slate-500">Valor fuente</th>
                            <th className="px-3 py-2 text-right font-semibold uppercase text-slate-500">Norm.</th>
                            <th className="px-3 py-2 text-right font-semibold uppercase text-slate-500">Aporte</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {ev.evaluacion_detalle.map((d) => (
                            <tr key={d.id_evaluacion_detalle}>
                              <td className="px-3 py-2 font-medium text-slate-900">{d.criterio_nombre}</td>
                              <td className="px-3 py-2 text-slate-600">{d.nivel}{d.obligatorio ? " · Oblig." : ""}</td>
                              <td className="px-3 py-2 text-right">{Number(d.peso).toFixed(1)}%</td>
                              <td className="px-3 py-2 text-slate-700">
                                {d.faltante ? "Faltante" : `${Number(d.valor_bruto ?? 0)} (${d.fuente})`}
                              </td>
                              <td className="px-3 py-2 text-right">{Number(d.valor_normalizado).toFixed(2)}</td>
                              <td className="px-3 py-2 text-right font-semibold text-slate-900">{Number(d.aporte).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {snap?.ranking_candidatos && snap.ranking_candidatos.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Candidatos evaluados en ese momento</p>
                      <div className="flex flex-wrap gap-2">
                        {snap.ranking_candidatos.map((c) => (
                          <span key={c.id_proveedor} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ring-1 ring-inset ${c.id_proveedor === order.id_proveedor ? "bg-[#1f6feb]/10 text-[#1f6feb] ring-[#1f6feb]/30 font-semibold" : "bg-slate-50 text-slate-700 ring-slate-200"}`}>
                            {c.razon_social}: {c.puntajePromedio != null ? `${c.puntajePromedio.toFixed(2)} / 100` : c.estado}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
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
