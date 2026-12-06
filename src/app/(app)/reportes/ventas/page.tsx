import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { money, fmtDate, statusTone } from "@/lib/format";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export default async function ReporteVentas() {
  const [facturas, porCliente, porProducto] = await Promise.all([
    prisma.factura.findMany({
      include: { cliente: true, detalle_factura: { include: { producto: true } } },
      orderBy: { fecha_emision: "desc" },
    }),
    prisma.factura.groupBy({
      by: ["id_cliente"],
      _count: { _all: true },
      _sum: { total: true },
      where: { estado: "PAGADA" },
    }),
    prisma.detalle_factura.groupBy({
      by: ["id_producto"],
      _count: { _all: true },
      _sum: { cantidad: true, subtotal: true },
    }),
  ]);

  const clientes = await prisma.cliente.findMany();
  const productos = await prisma.producto.findMany();
  const cliMap = new Map(clientes.map((c) => [c.id_cliente, c.razon_social]));
  const prodMap = new Map(productos.map((p) => [p.id_producto, p.nombre]));

  const pagadas = facturas.filter((f) => f.estado === "PAGADA");
  const anuladas = facturas.filter((f) => f.estado === "ANULADA");
  const totalVendido = pagadas.reduce((a, f) => a + Number(f.total), 0);
  const totalImpuesto = pagadas.reduce((a, f) => a + Number(f.impuesto), 0);
  const ticketPromedio = pagadas.length ? totalVendido / pagadas.length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/reportes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 print:hidden"><ArrowLeft size={16} /> Reportes</Link>
          <p className="mt-4 text-sm font-medium text-[#1f6feb]">Reporte aislado</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reporte de ventas</h1>
          <p className="mt-2 text-sm text-slate-500">Facturación, ingresos, clientes y productos vendidos.</p>
        </div>
        <PrintButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="card p-5"><p className="text-sm text-slate-500">Facturas emitidas</p><p className="mt-2 text-2xl font-semibold text-slate-900">{facturas.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Ventas cobradas</p><p className="mt-2 text-2xl font-semibold text-emerald-700">{pagadas.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Anuladas</p><p className="mt-2 text-2xl font-semibold text-rose-600">{anuladas.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Total vendido</p><p className="mt-2 text-2xl font-semibold text-slate-900">{money(totalVendido)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Ticket promedio</p><p className="mt-2 text-2xl font-semibold text-slate-900">{money(ticketPromedio)}</p></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Ventas por cliente</h2>
          <p className="mt-1 text-sm text-slate-500">Clientes con facturas pagadas.</p>
          <div className="mt-4 space-y-3">
            {porCliente
              .sort((a, b) => Number(b._sum.total || 0) - Number(a._sum.total || 0))
              .map((c) => (
                <div key={c.id_cliente} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                  <div><p className="text-sm font-medium text-slate-900">{cliMap.get(c.id_cliente) || `Cliente ${c.id_cliente}`}</p><p className="text-xs text-slate-500">{c._count._all} facturas</p></div>
                  <span className="text-sm font-medium text-slate-900">{money(Number(c._sum.total || 0))}</span>
                </div>
              ))}
            {porCliente.length === 0 && <p className="text-sm text-slate-500">No hay ventas pagadas.</p>}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Productos vendidos</h2>
          <p className="mt-1 text-sm text-slate-500">Cantidad y monto por producto.</p>
          <div className="mt-4 space-y-3">
            {porProducto
              .sort((a, b) => Number(b._sum.subtotal || 0) - Number(a._sum.subtotal || 0))
              .map((p) => (
                <div key={p.id_producto} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0">
                  <div><p className="text-sm font-medium text-slate-900">{prodMap.get(p.id_producto) || `Producto ${p.id_producto}`}</p><p className="text-xs text-slate-500">{Number(p._sum.cantidad || 0).toLocaleString("es-DO")} unidades</p></div>
                  <span className="text-sm font-medium text-slate-900">{money(Number(p._sum.subtotal || 0))}</span>
                </div>
              ))}
            {porProducto.length === 0 && <p className="text-sm text-slate-500">No hay productos vendidos.</p>}
          </div>
        </section>
      </div>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Resumen fiscal</h2>
            <p className="mt-1 text-sm text-slate-500">Totales de facturas pagadas.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Subtotal</p><p className="mt-2 text-lg font-semibold text-slate-900">{money(pagadas.reduce((a, f) => a + Number(f.subtotal), 0))}</p></div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ITBIS (18%)</p><p className="mt-2 text-lg font-semibold text-slate-900">{money(totalImpuesto)}</p></div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total</p><p className="mt-2 text-lg font-semibold text-slate-900">{money(totalVendido)}</p></div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4"><h2 className="text-base font-semibold text-slate-900">Detalle de facturas</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Número</th>
                <th className="th">Fecha</th>
                <th className="th">Cliente</th>
                <th className="th">Productos</th>
                <th className="th">Total</th>
                <th className="th">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {facturas.map((f) => (
                <tr key={f.id_factura} className="hover:bg-slate-50/60">
                  <td className="td font-medium text-slate-900">{f.numero_factura}</td>
                  <td className="td text-slate-500">{fmtDate(f.fecha_emision)}</td>
                  <td className="td">{f.cliente.razon_social}</td>
                  <td className="td text-slate-500">{f.detalle_factura.map((d) => d.producto.nombre).join(", ")}</td>
                  <td className="td">{money(Number(f.total))}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone(f.estado)}`}>{f.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
