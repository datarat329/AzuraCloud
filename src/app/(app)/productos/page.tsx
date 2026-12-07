import { prisma } from "@/lib/db";
import { ProductosClient } from "./productos-client";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const [productos, categorias, inventarios] = await Promise.all([
    prisma.producto.findMany({ include: { categoria: true }, orderBy: { nombre: "asc" } }),
    prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
    prisma.inventario.findMany(),
  ]);

  return (
    <ProductosClient
      categorias={categorias.map((c) => ({ id_categoria: c.id_categoria, nombre: c.nombre }))}
      productos={productos.map((p) => {
        const inv = inventarios.find((i) => i.id_producto === p.id_producto);
        return {
          id_producto: p.id_producto,
          id_categoria: p.id_categoria,
          codigo: p.codigo,
          nombre: p.nombre,
          descripcion: p.descripcion,
          unidad_medida: p.unidad_medida,
          costo_estandar: Number(p.costo_estandar),
          precio_venta: p.precio_venta == null ? null : Number(p.precio_venta),
          codigo_barra: p.codigo_barra,
          foto_url: p.foto_url,
          impuesto_pct: Number(p.impuesto_pct),
          ubicacion: p.ubicacion,
          es_perecedero: p.es_perecedero,
          vida_util_dias: p.vida_util_dias,
          activo: p.activo,
          categoria: p.categoria.nombre,
          punto_reorden: inv ? Number(inv.punto_reorden) : 0,
          stock_seguridad: inv ? Number(inv.stock_seguridad) : 0,
          stock_maximo: inv ? Number(inv.stock_maximo) : 0,
        };
      })}
    />
  );
}
