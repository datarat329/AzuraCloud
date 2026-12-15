import { prisma } from "@/lib/db";
import { CriteriosClient } from "./criterios-client";

export const dynamic = "force-dynamic";

export default async function CriteriosPage() {
  const criterios = await prisma.criterio_evaluacion.findMany({
    include: {
      _count: {
        select: {
          categoria_criterio: true,
          producto_criterio: true,
          proveedor_producto_criterio: true,
        },
      },
    },
    orderBy: [{ activo: "desc" }, { tipo_origen: "asc" }, { nombre: "asc" }],
  });

  return (
    <CriteriosClient
      criterios={criterios.map((c) => ({
        id_criterio: c.id_criterio,
        codigo: c.codigo,
        nombre: c.nombre,
        descripcion: c.descripcion,
        escala_min: Number(c.escala_min),
        escala_max: Number(c.escala_max),
        unidad: c.unidad,
        direccion: c.direccion as "MAYOR_MEJOR" | "MENOR_MEJOR",
        tipo_origen: c.tipo_origen as "MANUAL" | "AUTOMATICO",
        campo_auto: c.campo_auto,
        activo: c.activo,
        usoCategorias: c._count.categoria_criterio,
        usoProductos: c._count.producto_criterio,
        usoValores: c._count.proveedor_producto_criterio,
      }))}
    />
  );
}
