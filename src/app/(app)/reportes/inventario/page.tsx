import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export default async function ReporteInventario() {
  const [items, movimientos] = await Promise.all([
    prisma.inventario.findMany({
      include: { producto: { include: { categoria: true } }, almacen: true },
      orderBy: [{ producto: { nombre: "asc" } }],
    }),
    prisma.movimiento.groupBy({
      by: ["tipo"],
      _count: { _all: true },
      _sum: { cantidad: true },
    }),
  ]);

  const rows = items.map((i) => {
    const existencia = Number(i.existencia);
    const transito = Number(i.cantidad_en_transito);
    const disponible = existencia + transito;
    const reorden = Number(i.punto_reorden);
    const costo = Number(i.producto.costo_estandar);
    const valor = existencia * costo;
    return { ...i, existencia, transito, disponible, reorden, costo, valor, bajo: disponible <= reorden };
  });

  const totalValor = rows.reduce((a, r) => a + r.valor, 0);
  const totalUnidades = rows.reduce((a, r) => a + r.existencia, 0);
  const alertas = rows.filter((r) => r.bajo).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/reportes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 print:hidden"><ArrowLeft size={16} /> Reportes</Link>
          <p className="mt-4 text-sm font-medium text-[#1f6feb]">Reporte aislado</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reporte de inventario</h1>
          <p className="mt-2 text-sm text-slate-500">Existencias, valoración y alertas de reabastecimiento por producto y almacén.</p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5"><p className="text-sm text-slate-500">Productos en inventario</p><p className="mt-2 text-2xl font-semibold text-slate-900">{rows.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Unidades en existencia</p><p className="mt-2 text-2xl font-semibold text-slate-900">{totalUnidades.toLocaleString("es-DO")}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Valor estimado</p><p className="mt-2 text-2xl font-semibold text-slate-900">{money(totalValor)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Alertas de reorden</p><p className={`mt-2 text-2xl font-semibold ${alertas > 0 ? "text-amber-600" : "text-emerald-700"}`}>{alertas}</p></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Movimientos por tipo</h2>
          <p className="mt-1 text-sm text-slate-500">Resumen histórico de movimientos registrados.</p>
          <div className="mt-4 space-y-3">
            {movimientos.map((m) => (
              <div key={m.tipo} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                <div><p className="text-sm font-medium text-slate-900">{m.tipo}</p><p className="text-xs text-slate-500">{m._count._all} movimientos</p></div>
                <span className="text-sm font-medium text-slate-900">{Number(m._sum.cantidad || 0).toLocaleString("es-DO")} uds</span>
              </div>
            ))}
            {movimientos.length === 0 && <p className="text-sm text-slate-500">No hay movimientos registrados.</p>}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Productos en alerta</h2>
          <p className="mt-1 text-sm text-slate-500">Productos cuyo disponible está en o por debajo del punto de reorden.</p>
          <div className="mt-4 space-y-3">
            {rows.filter((r) => r.bajo).map((r) => (
              <div key={`${r.id_producto}-${r.id_almacen}`} className="flex items-center justify-between gap-4 rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{r.producto.nombre}</p>
                  <p className="text-xs text-slate-500">Disponible {r.disponible} / Reorden {r.reorden} · {r.almacen.nombre}</p>
                </div>
                <span className="text-xs font-semibold text-amber-700">Sugerido: {Math.max(Number(r.stock_maximo) - r.disponible, 0)}</span>
              </div>
            ))}
            {rows.filter((r) => r.bajo).length === 0 && <p className="text-sm text-emerald-700">No hay productos en alerta.</p>}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Detalle de inventario</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Categoría</th>
                <th className="th">Almacén</th>
                <th className="th">Existencia</th>
                <th className="th">Tránsito</th>
                <th className="th">Disponible</th>
                <th className="th">P. reorden</th>
                <th className="th">Valor</th>
                <th className="th">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={`${r.id_producto}-${r.id_almacen}`} className="hover:bg-slate-50/60">
                  <td className="td"><p className="font-medium text-slate-900">{r.producto.nombre}</p><p className="text-xs text-slate-500">{r.producto.codigo}</p></td>
                  <td className="td">{r.producto.categoria.nombre}</td>
                  <td className="td">{r.almacen.nombre}</td>
                  <td className="td">{r.existencia}</td>
                  <td className="td">{r.transito}</td>
                  <td className="td font-medium text-slate-900">{r.disponible}</td>
                  <td className="td">{r.reorden}</td>
                  <td className="td">{money(r.valor)}</td>
                  <td className="td">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${r.bajo ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}`}>
                      {r.bajo ? "Bajo reorden" : "Normal"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
