import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export default async function ReporteCompras() {
  const [orders, byStatus, byProvider] = await Promise.all([
    prisma.orden_compra.findMany({ include: { proveedor: true, detalle_orden: true }, orderBy: { fecha_creacion: "desc" } }),
    prisma.orden_compra.groupBy({ by: ["estado"], _count: { _all: true }, _sum: { monto_total: true } }),
    prisma.orden_compra.groupBy({ by: ["id_proveedor"], _count: { _all: true }, _sum: { monto_total: true } }),
  ]);
  const proveedores = await prisma.proveedor.findMany();
  const provMap = new Map(proveedores.map(p => [p.id_proveedor, p.razon_social]));
  const total = orders.reduce((a,o)=>a+Number(o.monto_total),0);
  const recibidas = orders.filter(o=>o.estado==='RECIBIDA').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/reportes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 print:hidden"><ArrowLeft size={16} /> Reportes</Link>
          <p className="mt-4 text-sm font-medium text-[#1f6feb]">Reporte aislado</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reporte de compras</h1>
          <p className="mt-2 text-sm text-slate-500">Resumen de órdenes de compra por estado, proveedor y período.</p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5"><p className="text-sm text-slate-500">Total órdenes</p><p className="mt-2 text-2xl font-semibold text-slate-900">{orders.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Monto total</p><p className="mt-2 text-2xl font-semibold text-slate-900">{money(total)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Recibidas</p><p className="mt-2 text-2xl font-semibold text-emerald-700">{recibidas}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Tasa de cierre</p><p className="mt-2 text-2xl font-semibold text-slate-900">{orders.length ? Math.round((recibidas/orders.length)*100) : 0}%</p></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Por estado</h2>
          <div className="mt-4 space-y-3">
            {byStatus.map((s) => (
              <div key={s.estado} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                <div className="flex items-center gap-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(s.estado)}`}>{s.estado}</span><span className="text-sm text-slate-500">{s._count._all} órdenes</span></div>
                <span className="text-sm font-medium text-slate-900">{money(Number(s._sum.monto_total || 0))}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Por proveedor</h2>
          <div className="mt-4 space-y-3">
            {byProvider.map((p) => (
              <div key={p.id_proveedor} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                <div><p className="text-sm font-medium text-slate-900">{provMap.get(p.id_proveedor) || p.id_proveedor}</p><p className="text-xs text-slate-500">{p._count._all} órdenes</p></div>
                <span className="text-sm font-medium text-slate-900">{money(Number(p._sum.monto_total || 0))}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Detalle de órdenes</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Número</th><th className="th">Fecha</th><th className="th">Proveedor</th><th className="th">Líneas</th><th className="th">Monto</th><th className="th">Estado</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id_orden} className="hover:bg-slate-50/60">
                  <td className="td font-medium text-slate-900">{o.numero_orden}</td>
                  <td className="td text-slate-500">{fmtDate(o.fecha_creacion)}</td>
                  <td className="td">{o.proveedor.razon_social}</td>
                  <td className="td">{o.detalle_orden.length}</td>
                  <td className="td">{money(Number(o.monto_total))}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(o.estado)}`}>{o.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
