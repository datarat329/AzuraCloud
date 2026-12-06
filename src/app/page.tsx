import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  PackageCheck,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { initialOrders, inventory, statusTone, formatRD } from "@/lib/data";

export default function Dashboard() {
  const alerts = inventory.filter((i) => i.existence + i.inTransit <= i.reorderPoint);
  const pending = initialOrders.filter((o) => o.status === "PENDIENTE");
  const inTransit = initialOrders.filter((o) => ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA"].includes(o.status));
  const received = initialOrders.filter((o) => o.status === "RECIBIDA");

  const cards = [
    { label: "Alertas de reorden", value: String(alerts.length), note: "Productos bajo punto de reorden", icon: AlertTriangle, tone: "text-amber-600 bg-amber-50" },
    { label: "Pendientes de aprobación", value: String(pending.length), note: "Órdenes por revisar", icon: Clock3, tone: "text-rose-600 bg-rose-50" },
    { label: "Órdenes en curso", value: String(inTransit.length), note: "Emitidas o en recepción", icon: ShoppingCart, tone: "text-sky-600 bg-sky-50" },
    { label: "Recibidas este mes", value: String(received.length), note: "Cerradas correctamente", icon: PackageCheck, tone: "text-emerald-600 bg-emerald-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Resumen operativo</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Panel de control</h1>
          <p className="mt-2 text-sm text-slate-500">Estado general del reabastecimiento y las operaciones de Isneli.</p>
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
                  <th className="th">Producto</th>
                  <th className="th">Proveedor</th>
                  <th className="th">Monto</th>
                  <th className="th">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initialOrders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60">
                    <td className="td">
                      <Link href={`/ordenes/${order.id}`} className="font-semibold text-slate-900 hover:text-[#1f6feb]">
                        {order.id}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">{order.createdAt}</p>
                    </td>
                    <td className="td">{order.product}</td>
                    <td className="td">{order.provider}</td>
                    <td className="td font-medium text-slate-900">{formatRD(order.total)}</td>
                    <td className="td">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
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
            {alerts.map((item) => {
              const available = item.existence + item.inTransit;
              const suggested = Math.max(item.maxStock - available, 0);
              return (
                <div key={item.id} className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.product}</p>
                      <p className="mt-1 text-xs text-slate-600">Disponible {available} / Reorden {item.reorderPoint}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-700">Reabastecer</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-slate-500">Sugerido: {suggested} unidades</p>
                    <Link href="/ordenes/nueva" className="text-xs font-semibold text-[#1f6feb] hover:text-[#1559c7]">Crear orden</Link>
                  </div>
                </div>
              );
            })}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                <TrendingUp size={16} className="text-emerald-600" />
                Rendimiento del mes
              </div>
              <p className="mt-2 text-sm text-slate-500">94% de cumplimiento de proveedores y 3.4 días de plazo promedio de entrega.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
