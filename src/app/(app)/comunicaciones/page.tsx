import Link from "next/link";
import { AlertTriangle, Clock3, PackageCheck, ShoppingCart } from "lucide-react";
import { prisma } from "@/lib/db";
import { fmtDate, money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ComunicacionesPage() {
  const [lowStock, pendientes, porConfirmar, recientes] = await Promise.all([
    prisma.$queryRaw<{ id_producto: number; producto: string; existencia: number | string; cantidad_en_transito: number | string; punto_reorden: number | string }[]>`
      SELECT i.id_producto, p.nombre as producto, i.existencia, i.cantidad_en_transito, i.punto_reorden
      FROM inventario i JOIN producto p ON p.id_producto=i.id_producto
      WHERE (i.existencia + i.cantidad_en_transito) <= i.punto_reorden
      ORDER BY (i.existencia + i.cantidad_en_transito) ASC
    `,
    prisma.orden_compra.findMany({
      where: { estado: "PENDIENTE" },
      include: { proveedor: true },
      orderBy: { fecha_creacion: "desc" },
    }),
    prisma.orden_compra.findMany({
      where: { estado: "ENVIADA" },
      include: { proveedor: true },
      orderBy: { fecha_creacion: "desc" },
    }),
    prisma.evento.findMany({
      include: { tipo_evento: true, usuario: true },
      orderBy: { fecha_evento: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Operación</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Comunicaciones</h1>
        <p className="mt-2 text-sm text-slate-500">Alertas y avisos operativos generados por el sistema.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-50 p-2 text-amber-600"><AlertTriangle size={18} /></div><div><p className="text-sm text-slate-500">Alertas de stock</p><p className="text-2xl font-semibold text-slate-900">{lowStock.length}</p></div></div></div>
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-rose-50 p-2 text-rose-600"><Clock3 size={18} /></div><div><p className="text-sm text-slate-500">Aprobaciones pendientes</p><p className="text-2xl font-semibold text-slate-900">{pendientes.length}</p></div></div></div>
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-sky-50 p-2 text-sky-600"><ShoppingCart size={18} /></div><div><p className="text-sm text-slate-500">Órdenes por confirmar</p><p className="text-2xl font-semibold text-slate-900">{porConfirmar.length}</p></div></div></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Alertas de reabastecimiento</h2>
          <p className="mt-1 text-sm text-slate-500">Productos que alcanzaron el punto de reorden.</p>
          <div className="mt-4 space-y-3">
            {lowStock.map((item) => {
              const disponible = Number(item.existencia) + Number(item.cantidad_en_transito);
              return (
                <div key={item.id_producto} className="flex items-center justify-between gap-4 rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{item.producto}</p>
                    <p className="text-xs text-slate-500">Disponible {disponible} / Punto de reorden {Number(item.punto_reorden)}</p>
                  </div>
                  <Link href="/ordenes/nueva" className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Crear orden</Link>
                </div>
              );
            })}
            {lowStock.length === 0 && <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm text-emerald-800">No hay alertas de stock activas.</div>}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Órdenes que requieren acción</h2>
          <p className="mt-1 text-sm text-slate-500">Pendientes de aprobación o confirmación del proveedor.</p>
          <div className="mt-4 space-y-3">
            {pendientes.map((o) => (
              <div key={o.id_orden} className="flex items-center justify-between gap-4 rounded-xl border border-rose-100 bg-rose-50/40 p-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">{o.numero_orden} · Pendiente de aprobación</p>
                  <p className="text-xs text-slate-500">{o.proveedor.razon_social} · {money(Number(o.monto_total))}</p>
                </div>
                <Link href={`/ordenes/${o.id_orden}`} className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Revisar</Link>
              </div>
            ))}
            {porConfirmar.map((o) => (
              <div key={o.id_orden} className="flex items-center justify-between gap-4 rounded-xl border border-sky-100 bg-sky-50/40 p-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">{o.numero_orden} · Pendiente de confirmación</p>
                  <p className="text-xs text-slate-500">{o.proveedor.razon_social} · {money(Number(o.monto_total))}</p>
                </div>
                <Link href={`/ordenes/${o.id_orden}`} className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Gestionar</Link>
              </div>
            ))}
            {pendientes.length === 0 && porConfirmar.length === 0 && <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm text-emerald-800">No hay órdenes pendientes de acción.</div>}
          </div>
        </section>
      </div>

      <section className="card p-6">
        <div className="flex items-center gap-2">
          <PackageCheck size={18} className="text-[#1f6feb]" />
          <h2 className="text-base font-semibold text-slate-900">Actividad reciente</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500">Últimos eventos registrados en el sistema.</p>
        <div className="mt-4 divide-y divide-slate-100">
          {recientes.map((e) => (
            <div key={String(e.id_evento)} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm text-slate-900">{e.descripcion}</p>
                <p className="mt-0.5 text-xs text-slate-500">{e.tipo_evento.codigo} · {e.usuario?.username || "sistema"}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-400">{fmtDate(e.fecha_evento)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
