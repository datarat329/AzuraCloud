import { prisma } from "@/lib/db";
import { ProveedoresClient } from "./proveedores-client";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const proveedores = await prisma.proveedor.findMany({
    include: { evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1 }, proveedor_producto: true },
    orderBy: { razon_social: "asc" },
  });

  return (
    <ProveedoresClient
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
        productos: p.proveedor_producto.length,
        score: p.evaluacion[0] ? Number(p.evaluacion[0].puntaje_total) : null,
      }))}
    />
  );
}
