import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { cancelSale } from "@/lib/actions/core";
import { VentaPos } from "./pos";
import { getSetting } from "@/lib/settings";
import { PrintInvoiceButton } from "./print-invoice";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const [facturas, clientes, productos, almacenes, inventario, itbisSetting, empresaNombre] = await Promise.all([
    prisma.factura.findMany({ include: { cliente: true, detalle_factura: { include: { producto: true } } }, orderBy: { fecha_emision: "desc" }, take: 20 }),
    prisma.cliente.findMany({ where: { activo: true }, orderBy: { razon_social: "asc" } }),
    prisma.producto.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.almacen.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.inventario.findMany(),
    getSetting("factura_itbis_default", "18"),
    getSetting("empresa_nombre", "AzuraCloud"),
  ]);

  const invMap = new Map<number, number>();
  for (const i of inventario) invMap.set(i.id_producto, (invMap.get(i.id_producto) || 0) + Number(i.existencia));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Ventas</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Ventas y facturación</h1>
        <p className="mt-2 text-sm text-slate-500">Punto de venta con selección de cliente/producto por modal, carrito y facturación.</p>
      </div>

      <VentaPos
        clientes={clientes.map((c) => ({ id: c.id_cliente, nombre: c.razon_social, rnc: c.rnc || "", telefono: c.telefono || "" }))}
        productos={productos.map((p) => ({ id: p.id_producto, codigo: p.codigo, nombre: p.nombre, precio: p.precio_venta != null ? Number(p.precio_venta) : Math.round(Number(p.costo_estandar) * 1.35 * 100) / 100, existencia: invMap.get(p.id_producto) || 0, impuesto: Number(p.impuesto_pct ?? 18) }))}
        almacenes={almacenes.map((a) => ({ id: a.id_almacen, nombre: a.nombre }))}
        itbisDefault={Number(itbisSetting || 18)}
      />

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Facturas recientes</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Factura</th><th className="th">Cliente</th><th className="th">Total</th><th className="th">Estado</th><th className="th">Fecha</th><th className="th">Acción</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {facturas.map((f) => (
                <tr key={f.id_factura} className="hover:bg-slate-50/60">
                  <td className="td"><p className="font-medium text-slate-900">{f.numero_factura}</p><p className="text-xs text-slate-500">{f.ncf || "Sin NCF"} · {f.detalle_factura.map((d) => d.producto.nombre).join(", ")}</p></td>
                  <td className="td">{f.cliente.razon_social}</td>
                  <td className="td font-medium text-slate-900">{money(Number(f.total))}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(f.estado)}`}>{f.estado}</span></td>
                  <td className="td text-slate-500">{fmtDate(f.fecha_emision)}</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <PrintInvoiceButton invoice={{
                        numero: f.numero_factura,
                        ncf: f.ncf,
                        cliente: f.cliente.razon_social,
                        fecha: f.fecha_emision.toLocaleString("es-DO"),
                        estado: f.estado,
                        metodo: f.metodo_pago || "-",
                        subtotal: Number(f.subtotal),
                        itbis: Number(f.impuesto),
                        total: Number(f.total),
                        empresa: empresaNombre,
                        items: f.detalle_factura.map((d) => ({ nombre: d.producto.nombre, cantidad: Number(d.cantidad), precio: Number(d.precio_unitario), subtotal: Number(d.subtotal) })),
                      }} />
                      {f.estado !== "ANULADA" ? (
                        <form action={cancelSale}>
                          <input type="hidden" name="id_factura" value={f.id_factura} />
                          <input type="hidden" name="motivo" value="Anulada por el usuario" />
                          <button className="text-sm font-medium text-rose-600 hover:text-rose-700" type="submit">Anular</button>
                        </form>
                      ) : <span className="text-sm text-slate-400">-</span>}
                    </div>
                  </td>
                  <td className="td">{f.cliente.razon_social}</td>
                  <td className="td font-medium text-slate-900">{money(Number(f.total))}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(f.estado)}`}>{f.estado}</span></td>
                  <td className="td text-slate-500">{fmtDate(f.fecha_emision)}</td>
                  <td className="td">
                    {f.estado !== "ANULADA" ? (
                      <form action={cancelSale}>
                        <input type="hidden" name="id_factura" value={f.id_factura} />
                        <input type="hidden" name="motivo" value="Anulada por el usuario" />
                        <button className="text-sm font-medium text-rose-600 hover:text-rose-700" type="submit">Anular</button>
                      </form>
                    ) : <span className="text-sm text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
              {facturas.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={6}>No hay facturas registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
