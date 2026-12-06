import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock3, PackageCheck, ShoppingCart, DollarSign } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";

export const dynamic = "force-dynamic";

type LowStockRow = { id_producto: number; id_almacen: number; producto: string; existencia: number | string; cantidad_en_transito: number | string; punto_reorden: number | string; stock_maximo: number | string };

export default async function Dashboard() {
  const [lowStock, lowStockCount, pending, inTransit, received, recentOrders, salesTotal] = await Promise.all([
    prisma.$queryRaw<LowStockRow[]>`SELECT i.id_producto, i.id_almacen, p.nombre as producto, i.existencia, i.cantidad_en_transito, i.punto_reorden, i.stock_maximo
      FROM inventario i JOIN producto p ON p.id_producto=i.id_producto
      WHERE (i.existencia + i.cantidad_en_transito) <= i.punto_reorden
      ORDER BY (i.existencia + i.cantidad_en_transito) ASC
      LIMIT 8`,
    prisma.$queryRaw<{ total: bigint }[]>`SELECT COUNT(*) as total FROM inventario WHERE (existencia + cantidad_en_transito) <= punto_reorden`,
    prisma.orden_compra.count({ where: { estado: "PENDIENTE" } }),
    prisma.orden_compra.count({ where: { estado: { in: ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA"] } } }),
    prisma.orden_compra.count({ where: { estado: "RECIBIDA" } }),
    prisma.orden_compra.findMany({
      include: { proveedor: true, detalle_orden: { include: { producto: true } } },
      orderBy: { fecha_creacion: "desc" },
      take: 6,
    }),
    prisma.factura.aggregate({ _sum: { total: true }, where: { estado: "PAGADA" } }),
  ]);
  const lowCount = Number(lowStockCount[0]?.total || 0);

  const cards = [
    { label: "Alertas de reorden", value: String(lowCount), note: "Productos bajo punto de reorden", icon: AlertTriangle, tone: "text-amber-600 bg-amber-50" },
    { label: "Pendientes de aprobación", value: String(pending), note: "Órdenes por revisar", icon: Clock3, tone: "text-rose-600 bg-rose-50" },
    { label: "Órdenes en curso", value: String(inTransit), note: "Emitidas o en recepción", icon: ShoppingCart, tone: "text-sky-600 bg-sky-50" },
    { label: "Ventas cobradas", value: money(Number(salesTotal._sum.total || 0)), note: `${received} órdenes recibidas`, icon: DollarSign, tone: "text-emerald-600 bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Resumen operativo</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Panel de control</h1>
          <p className="mt-2 text-sm text-slate-500">Estado general del negocio y reabastecimiento de Isneli.</p>
        </div>
        <Link href="/ordenes/nueva" className="btn btn-primary">
          <ShoppingCart size={16} />
          Nueva orden
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">{card.value}</p>
                  <p className="mt-2 text-xs text-slate-500">{card.note}</p>
                </div>
                <div className={`rounded-xl p-3 ${card.tone}`}>
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Órdenes recientes</h2>
              <p className="mt-1 text-sm text-slate-500">Seguimiento de las últimas órdenes de compra.</p>
            </div>
            <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">
              Ver todas <ArrowRight size={15} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="th">Orden</th>
                  <th className="th">Proveedor</th>
                  <th className="th">Monto</th>
                  <th className="th">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order.id_orden} className="hover:bg-slate-50/60">
                    <td className="td">
                      <Link href={`/ordenes/${order.id_orden}`} className="font-semibold text-slate-900 hover:text-[#1f6feb]">
                        {order.numero_orden}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">{fmtDate(order.fecha_creacion)}</p>
                    </td>
                    <td className="td">{order.proveedor.razon_social}</td>
                    <td className="td font-medium text-slate-900">{money(Number(order.monto_total))}</td>
                    <td className="td">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(order.estado)}`}>
                        {order.estado}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td className="td py-8 text-center text-slate-500" colSpan={4}>No hay órdenes registradas.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="text-base font-semibold text-slate-900">Alertas de inventario</h2>
            <p className="mt-1 text-sm text-slate-500">Productos que requieren atención.</p>
          </div>
          <div className="space-y-4 p-5">
            {lowStock.map((item) => {
              const available = Number(item.existencia) + Number(item.cantidad_en_transito);
              const suggested = Math.max(Number(item.stock_maximo) - available, 0);
              return (
                <div key={`${item.id_producto}-${item.id_almacen}`} className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.producto}</p>
                      <p className="mt-1 text-xs text-slate-600">Disponible {available} / Reorden {Number(item.punto_reorden)}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-700">Reabastecer</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-slate-500">Sugerido: {suggested} unidades</p>
                    <Link href={`/ordenes/nueva?producto=${item.id_producto}`} className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Generar orden sugerida</Link>
                  </div>
                </div>
              );
            })}
            {lowStock.length === 0 && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm text-emerald-800">
                No hay productos bajo punto de reorden.
              </div>
            )}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                <PackageCheck size={16} className="text-emerald-600" />
                Operación del día
              </div>
              <p className="mt-2 text-sm text-slate-500">Monitorea órdenes pendientes, recepciones y ventas desde un solo panel.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
