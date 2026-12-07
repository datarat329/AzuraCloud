import { prisma } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { VentaPos } from "./pos";
import { FacturasRecientes } from "./facturas-recientes";

export const dynamic = "force-dynamic";

export default async function VentasPage() {
  const [facturas, clientes, productos, almacenes, inventario, itbisSetting, empresaNombre] = await Promise.all([
    prisma.factura.findMany({
      include: { cliente: true, detalle_factura: { include: { producto: true } } },
      orderBy: { fecha_emision: "desc" },
      take: 20,
    }),
    prisma.cliente.findMany({ where: { activo: true }, orderBy: { razon_social: "asc" } }),
    prisma.producto.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.almacen.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.inventario.findMany(),
    getSetting("factura_itbis_default", "18"),
    getSetting("empresa_nombre", "AzuraCloud"),
  ]);

  const invMap = new Map<number, number>();
  for (const i of inventario) invMap.set(i.id_producto, (invMap.get(i.id_producto) || 0) + Number(i.existencia));

  const facturaRows = facturas.map((f) => ({
    id_factura: f.id_factura,
    numero: f.numero_factura,
    ncf: f.ncf,
    cliente: f.cliente.razon_social,
    total: Number(f.total),
    estado: f.estado,
    fecha: f.fecha_emision.toLocaleDateString("es-DO"),
    fechaLarga: f.fecha_emision.toLocaleString("es-DO"),
    metodo: f.metodo_pago || "-",
    subtotal: Number(f.subtotal),
    itbis: Number(f.impuesto),
    empresa: empresaNombre,
    productos: f.detalle_factura.map((d) => d.producto.nombre).join(", "),
    items: f.detalle_factura.map((d) => ({
      nombre: d.producto.nombre,
      cantidad: Number(d.cantidad),
      precio: Number(d.precio_unitario),
      subtotal: Number(d.subtotal),
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Ventas</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Ventas y facturación</h1>
          <p className="mt-2 text-sm text-slate-500">
            Punto de venta con selección de cliente/producto por modal, carrito y facturación.
          </p>
        </div>
        <FacturasRecientes facturas={facturaRows} />
      </div>

      <VentaPos
        clientes={clientes.map((c) => ({ id: c.id_cliente, nombre: c.razon_social, rnc: c.rnc || "", telefono: c.telefono || "" }))}
        productos={productos.map((p) => ({
          id: p.id_producto,
          codigo: p.codigo,
          nombre: p.nombre,
          precio: p.precio_venta != null ? Number(p.precio_venta) : Math.round(Number(p.costo_estandar) * 1.35 * 100) / 100,
          existencia: invMap.get(p.id_producto) || 0,
          impuesto: Number(p.impuesto_pct ?? 18),
        }))}
        almacenes={almacenes.map((a) => ({ id: a.id_almacen, nombre: a.nombre }))}
        itbisDefault={Number(itbisSetting || 18)}
      />
    </div>
  );
}
