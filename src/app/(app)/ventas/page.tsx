import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { createSale, cancelSale } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const [facturas, clientes, productos, almacenes] = await Promise.all([
    prisma.factura.findMany({ include: { cliente: true, detalle_factura: { include: { producto: true } } }, orderBy: { fecha_emision: "desc" }, take: 50 }),
    prisma.cliente.findMany({ where: { activo: true }, orderBy: { razon_social: "asc" } }),
    prisma.producto.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.almacen.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Ventas</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Ventas y facturación</h1>
        <p className="mt-2 text-sm text-slate-500">Registra ventas, descuenta inventario y gestiona anulaciones.</p>
      </div>

      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Nueva venta</h2>
        <form action={createSale} className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Cliente</label>
            <select name="id_cliente" className="input" required>
              <option value="">Seleccionar cliente</option>
              {clientes.map((c) => <option key={c.id_cliente} value={c.id_cliente}>{c.razon_social}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Producto</label>
            <select name="id_producto" className="input" required>
              <option value="">Seleccionar producto</option>
              {productos.map((p) => <option key={p.id_producto} value={p.id_producto}>{p.codigo} - {p.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Almacén</label>
            <select name="id_almacen" className="input">
              {almacenes.map((a) => <option key={a.id_almacen} value={a.id_almacen}>{a.nombre}</option>)}
            </select>
          </div>
          <div><label className="label">Cantidad</label><input name="cantidad" type="number" min="1" step="0.001" className="input" required /></div>
          <div><label className="label">Precio unitario (RD$)</label><input name="precio_unitario" type="number" min="0" step="0.01" className="input" required /></div>
          <div><label className="label">Observaciones</label><input name="observaciones" className="input" /></div>
          <div className="md:col-span-3 flex justify-end"><button className="btn btn-primary" type="submit">Registrar venta</button></div>
        </form>
        <p className="mt-3 text-xs text-slate-500">La venta descuenta existencia automáticamente, genera movimiento de salida y calcula ITBIS (18%).</p>
      </section>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Factura</th><th className="th">Cliente</th><th className="th">Total</th><th className="th">Estado</th><th className="th">Fecha</th><th className="th">Acción</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {facturas.map((f) => (
                <tr key={f.id_factura} className="hover:bg-slate-50/60">
                  <td className="td"><p className="font-medium text-slate-900">{f.numero_factura}</p><p className="text-xs text-slate-500">{f.detalle_factura.map((d) => d.producto.nombre).join(", ")}</p></td>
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
      </div>
    </div>
  );
}
