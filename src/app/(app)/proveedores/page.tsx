import { prisma } from "@/lib/db";
import { ProveedoresClient } from "./proveedores-client";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const [proveedores, productos] = await Promise.all([
    prisma.proveedor.findMany({
      include: {
        evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1 },
        proveedor_producto: { include: { producto: { select: { nombre: true, codigo: true } } }, orderBy: { id_producto: "asc" } },
      },
      orderBy: { razon_social: "asc" },
    }),
    prisma.producto.findMany({ where: { activo: true }, orderBy: { nombre: "asc" }, select: { id_producto: true, nombre: true, codigo: true, costo_estandar: true } }),
  ]);

  return (
    <ProveedoresClient
      productos={productos.map((p) => ({ id_producto: p.id_producto, nombre: p.nombre, codigo: p.codigo, costo: Number(p.costo_estandar) }))}
      proveedores={proveedores.map((p) => ({
        id_proveedor: p.id_proveedor,
        razon_social: p.razon_social,
        rnc: p.rnc,
        contacto: p.contacto,
        telefono: p.telefono,
        email: p.email,
        direccion: p.direccion,
        terminos_pago: p.terminos_pago,
        condicion_pago: p.condicion_pago,
        tiempo_entrega_dias: p.tiempo_entrega_dias,
        notas: p.notas,
        activo: p.activo,
        productos: p.proveedor_producto.filter((x) => x.activo).length,
        score: p.evaluacion[0] ? Number(p.evaluacion[0].puntaje_total) : null,
        ofertas: p.proveedor_producto.map((pp) => ({
          id_producto: pp.id_producto,
          nombre: pp.producto.nombre,
          codigo: pp.producto.codigo,
          precio_unitario: Number(pp.precio_unitario),
          tiempo_entrega_dias: pp.tiempo_entrega_dias,
          cantidad_minima_pedido: Number(pp.cantidad_minima_pedido),
          activo: pp.activo,
        })),
      }))}
    />
  );
}
