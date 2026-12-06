import Link from "next/link";
import { AlertTriangle, Package } from "lucide-react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const items = await prisma.inventario.findMany({
    include: { producto: true, almacen: true },
    orderBy: [{ producto: { nombre: "asc" } }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Almacén</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Inventario</h1>
        <p className="mt-2 text-sm text-slate-500">Existencias, tránsito y puntos de reorden por producto y almacén.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Almacén</th>
                <th className="th">Existencia</th>
                <th className="th">En tránsito</th>
                <th className="th">Disponible</th>
                <th className="th">Punto reorden</th>
                <th className="th">Máximo</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const available = Number(item.existencia) + Number(item.cantidad_en_transito);
                const low = available <= Number(item.punto_reorden);
                return (
                  <tr key={`${item.id_producto}-${item.id_almacen}`} className="hover:bg-slate-50/60">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className={`rounded-lg p-2 ${low ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-500"}`}>
                          {low ? <AlertTriangle size={16} /> : <Package size={16} />}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{item.producto.nombre}</p>
                          <p className="text-xs text-slate-500">{item.producto.codigo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">{item.almacen.nombre}</td>
                    <td className="td">{Number(item.existencia)}</td>
                    <td className="td">{Number(item.cantidad_en_transito)}</td>
                    <td className="td font-medium text-slate-900">{available}</td>
                    <td className="td">{Number(item.punto_reorden)}</td>
                    <td className="td">{Number(item.stock_maximo)}</td>
                    <td className="td">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${low ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}`}>
                        {low ? "Bajo reorden" : "Normal"}
                      </span>
                    </td>
                    <td className="td">{low ? <Link href="/ordenes/nueva" className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">Crear orden</Link> : <span className="text-sm text-slate-400">—</span>}</td>
                  </tr>
                );
              })}
              {items.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={9}>No hay registros de inventario.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
