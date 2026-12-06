import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: { q?: string; estado?: string } }) {
  const q = searchParams.q || "";
  const estado = searchParams.estado || "TODAS";
  const orders = await prisma.orden_compra.findMany({
    where: {
      AND: [
        estado !== "TODAS" ? { estado } : {},
        q ? { OR: [{ numero_orden: { contains: q } }, { proveedor: { razon_social: { contains: q } } }] } : {},
      ],
    },
    include: { proveedor: true, usuario_orden_compra_id_usuario_creaTousuario: true },
    orderBy: { fecha_creacion: "desc" },
    take: 100,
  });
  const statuses = ["TODAS", "PENDIENTE", "ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA", "CANCELADA"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Órdenes de compra</h1>
          <p className="mt-2 text-sm text-slate-500">Crea, aprueba y da seguimiento a las órdenes de reabastecimiento.</p>
        </div>
        <Link href="/ordenes/nueva" className="btn btn-primary"><Plus size={16} /> Nueva orden</Link>
      </div>

      <div className="card p-4">
        <form className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <input name="q" defaultValue={q} className="input flex-1" placeholder="Buscar por número o proveedor" />
          <select name="estado" defaultValue={estado} className="input w-full lg:w-56">
            {statuses.map((s) => <option key={s} value={s}>{s === "TODAS" ? "Todos los estados" : s}</option>)}
          </select>
          <button className="btn btn-secondary" type="submit">Filtrar</button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Orden</th>
                <th className="th">Proveedor</th>
                <th className="th">Monto</th>
                <th className="th">Creada por</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id_orden} className="hover:bg-slate-50/60">
                  <td className="td">
                    <p className="font-semibold text-slate-900">{order.numero_orden}</p>
                    <p className="text-xs text-slate-500">{fmtDate(order.fecha_creacion)}</p>
                  </td>
                  <td className="td">{order.proveedor.razon_social}</td>
                  <td className="td font-medium text-slate-900">{money(Number(order.monto_total))}</td>
                  <td className="td">{order.usuario_orden_compra_id_usuario_creaTousuario.username}</td>
                  <td className="td">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(order.estado)}`}>{order.estado}</span>
                  </td>
                  <td className="td"><Link href={`/ordenes/${order.id_orden}`} className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">Abrir</Link></td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={6}>No hay órdenes para mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
