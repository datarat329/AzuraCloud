import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate } from "@/lib/format";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export default async function ReporteProveedores() {
  const [proveedores, ordenes, evaluaciones] = await Promise.all([
    prisma.proveedor.findMany({
      include: {
        proveedor_producto: { include: { producto: true } },
        evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1 },
      },
      orderBy: { razon_social: "asc" },
    }),
    prisma.orden_compra.groupBy({
      by: ["id_proveedor"],
      _count: { _all: true },
      _sum: { monto_total: true },
    }),
    prisma.evaluacion.findMany({
      include: { proveedor: true, orden_compra: true },
      orderBy: { fecha_evaluacion: "desc" },
      take: 20,
    }),
  ]);

  const compraMap = new Map(ordenes.map((o) => [o.id_proveedor, o]));
  const totalComprado = ordenes.reduce((a, o) => a + Number(o._sum.monto_total || 0), 0);
  const activos = proveedores.filter((p) => p.activo).length;
  const conEvaluacion = proveedores.filter((p) => p.evaluacion.length > 0).length;
  const promedioPuntaje = evaluaciones.length
    ? evaluaciones.reduce((a, e) => a + Number(e.puntaje_total), 0) / evaluaciones.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/reportes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 print:hidden"><ArrowLeft size={16} /> Reportes</Link>
          <p className="mt-4 text-sm font-medium text-[#1f6feb]">Reporte aislado</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reporte de proveedores</h1>
          <p className="mt-2 text-sm text-slate-500">Desempeño, evaluaciones y volumen de compra por proveedor.</p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5"><p className="text-sm text-slate-500">Proveedores activos</p><p className="mt-2 text-2xl font-semibold text-slate-900">{activos}<span className="text-sm font-normal text-slate-400"> / {proveedores.length}</span></p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Total comprado</p><p className="mt-2 text-2xl font-semibold text-slate-900">{money(totalComprado)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Con evaluación</p><p className="mt-2 text-2xl font-semibold text-slate-900">{conEvaluacion}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Puntaje promedio</p><p className="mt-2 text-2xl font-semibold text-emerald-700">{promedioPuntaje ? promedioPuntaje.toFixed(2) : "—"}</p></div>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Desempeño por proveedor</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Proveedor</th>
                <th className="th">Contacto</th>
                <th className="th">Productos ofertados</th>
                <th className="th">Órdenes</th>
                <th className="th">Monto comprado</th>
                <th className="th">Último puntaje</th>
                <th className="th">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {proveedores.map((p) => {
                const compra = compraMap.get(p.id_proveedor);
                const score = p.evaluacion[0] ? Number(p.evaluacion[0].puntaje_total) : null;
                return (
                  <tr key={p.id_proveedor} className="hover:bg-slate-50/60">
                    <td className="td"><p className="font-medium text-slate-900">{p.razon_social}</p><p className="text-xs text-slate-500">{p.rnc || "Sin RNC"}</p></td>
                    <td className="td"><p>{p.contacto || "—"}</p><p className="text-xs text-slate-500">{p.telefono || p.email || ""}</p></td>
                    <td className="td">{p.proveedor_producto.length}</td>
                    <td className="td">{compra?._count._all || 0}</td>
                    <td className="td">{money(Number(compra?._sum.monto_total || 0))}</td>
                    <td className="td">
                      {score !== null ? (
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${score >= 0.85 ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : score >= 0.7 ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>
                          {score.toFixed(2)}
                        </span>
                      ) : <span className="text-slate-400">Sin evaluación</span>}
                    </td>
                    <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Ofertas por proveedor</h2>
          <p className="mt-1 text-sm text-slate-500">Productos ofertados, precio y plazo.</p>
          <div className="mt-4 space-y-4">
            {proveedores.map((p) => (
              <div key={p.id_proveedor} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-slate-900">{p.razon_social}</p>
                {p.proveedor_producto.length === 0 ? (
                  <p className="mt-1 text-xs text-slate-500">Sin productos registrados.</p>
                ) : (
                  <div className="mt-2 space-y-1">
                    {p.proveedor_producto.map((pp) => (
                      <div key={`${pp.id_proveedor}-${pp.id_producto}`} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{pp.producto.nombre}</span>
                        <span className="text-slate-900">{money(Number(pp.precio_unitario))} · {pp.tiempo_entrega_dias} días</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Evaluaciones recientes</h2>
          <p className="mt-1 text-sm text-slate-500">Últimas evaluaciones registradas por recepción.</p>
          <div className="mt-4 space-y-3">
            {evaluaciones.map((e) => (
              <div key={e.id_evaluacion} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-900">{e.proveedor.razon_social}</p>
                  <p className="text-xs text-slate-500">Orden {e.orden_compra.numero_orden} · {fmtDate(e.fecha_evaluacion)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{Number(e.puntaje_total).toFixed(2)}</p>
                  <p className="text-xs text-slate-500">Precio {Number(e.puntaje_precio).toFixed(2)} · Cumpl. {Number(e.puntaje_cumplimiento).toFixed(2)}</p>
                </div>
              </div>
            ))}
            {evaluaciones.length === 0 && <p className="text-sm text-slate-500">No hay evaluaciones registradas.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
