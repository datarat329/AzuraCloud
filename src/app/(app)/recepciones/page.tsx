import Link from "next/link";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { PrintReceptionDocButton } from "./print-reception";

export const dynamic = "force-dynamic";

export default async function RecepcionesPage() {
  const [ordenes, empresaNombre] = await Promise.all([
    prisma.orden_compra.findMany({
    where: { estado: { in: ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"] } },
    include: { proveedor: true, detalle_orden: { include: { producto: true } } },
    orderBy: { fecha_creacion: "desc" },
  }),
    getSetting("empresa_nombre", "AzuraCloud"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Almacén</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Recepciones</h1>
        <p className="mt-2 text-sm text-slate-500">Órdenes enviadas/confirmadas pendientes de recepción y recepciones completadas.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Orden</th>
                <th className="th">Proveedor</th>
                <th className="th">Productos</th>
                <th className="th">Monto</th>
                <th className="th">Estado</th>
                <th className="th">Fecha</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordenes.map((o) => (
                <tr key={o.id_orden} className="hover:bg-slate-50/60">
                  <td className="td font-medium text-slate-900">{o.numero_orden}</td>
                  <td className="td">{o.proveedor.razon_social}</td>
                  <td className="td text-slate-500">{o.detalle_orden.map((d) => d.producto.nombre).join(", ")}</td>
                  <td className="td">{money(Number(o.monto_total))}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(o.estado)}`}>{o.estado}</span></td>
                  <td className="td text-slate-500">{fmtDate(o.fecha_creacion)}</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <Link href={`/ordenes/${o.id_orden}`} className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">Gestionar</Link>
                      <PrintReceptionDocButton doc={{
                        numero: o.numero_orden,
                        fecha: o.fecha_creacion.toLocaleString("es-DO"),
                        proveedor: o.proveedor.razon_social,
                        rnc: o.proveedor.rnc,
                        contacto: o.proveedor.contacto,
                        estado: o.estado,
                        empresa: empresaNombre,
                        lineas: o.detalle_orden.map((d) => ({ producto: d.producto.nombre, cantidad: Number(d.cantidad) })),
                      }} />
                    </div>
                  </td>
                </tr>
              ))}
              {ordenes.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={7}>No hay recepciones pendientes o registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
