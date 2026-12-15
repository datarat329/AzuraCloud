import { prisma } from "@/lib/db";
import { ProductosClient } from "./productos-client";
import {
  resolveEffectiveCriteria,
  type CategoryCriterionConfig,
  type CategoryNode,
  type CriterionAutoField,
  type CriterionCatalogItem,
  type CriterionDirection,
  type CriterionLevel,
  type CriterionOriginType,
  type ProductCriterionConfig,
} from "@/lib/scoring-engine";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const [productos, categorias, inventarios, proveedores, criterios, catCriterios, prodCriterios] =
    await Promise.all([
      prisma.producto.findMany({ include: { categoria: true }, orderBy: { nombre: "asc" } }),
      prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
      prisma.inventario.findMany(),
      prisma.proveedor.findMany({
        where: { activo: true },
        orderBy: { razon_social: "asc" },
        select: { id_proveedor: true, razon_social: true },
      }),
      prisma.criterio_evaluacion.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
      prisma.categoria_criterio.findMany(),
      prisma.producto_criterio.findMany(),
    ]);

  const catMap = new Map<number, CategoryNode>(
    categorias.map((c) => [c.id_categoria, { id_categoria: c.id_categoria, nombre: c.nombre, parent_id: c.parent_id }])
  );
  const critCatalog = new Map<number, CriterionCatalogItem>(
    criterios.map((c) => [
      c.id_criterio,
      {
        id_criterio: c.id_criterio,
        codigo: c.codigo,
        nombre: c.nombre,
        descripcion: c.descripcion,
        escala_min: Number(c.escala_min),
        escala_max: Number(c.escala_max),
        unidad: c.unidad,
        direccion: c.direccion as CriterionDirection,
        tipo_origen: c.tipo_origen as CriterionOriginType,
        campo_auto: (c.campo_auto as CriterionAutoField | null) || null,
        activo: c.activo,
      },
    ])
  );
  const catCritList: CategoryCriterionConfig[] = catCriterios.map((cc) => ({
    id_categoria: cc.id_categoria,
    id_criterio: cc.id_criterio,
    peso: Number(cc.peso),
    nivel: cc.nivel as CriterionLevel,
    obligatorio: cc.obligatorio,
    valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null,
    activo: cc.activo,
  }));
  const prodCritList: ProductCriterionConfig[] = prodCriterios.map((pc) => ({
    id_producto: pc.id_producto,
    id_criterio: pc.id_criterio,
    peso: Number(pc.peso),
    nivel: pc.nivel as CriterionLevel,
    obligatorio: pc.obligatorio,
    valor_minimo_aceptable: pc.valor_minimo_aceptable != null ? Number(pc.valor_minimo_aceptable) : null,
    excluir: pc.excluir,
    activo: pc.activo,
  }));

  return (
    <ProductosClient
      categorias={categorias.map((c) => {
        const parent = c.parent_id ? catMap.get(c.parent_id) : null;
        return {
          id_categoria: c.id_categoria,
          nombre: parent ? `${parent.nombre} > ${c.nombre}` : c.nombre,
        };
      })}
      proveedores={proveedores.map((p) => ({ id_proveedor: p.id_proveedor, nombre: p.razon_social }))}
      catalogoCriterios={Array.from(critCatalog.values())}
      productos={productos.map((p) => {
        const inv = inventarios.find((i) => i.id_producto === p.id_producto);
        const eff = resolveEffectiveCriteria({
          productId: p.id_producto,
          categoryId: p.id_categoria,
          categoriesMap: catMap,
          categoryCriteria: catCritList,
          productCriteria: prodCritList,
          criteriaCatalog: critCatalog,
        });
        const heredadosBase = resolveEffectiveCriteria({
          productId: -1,
          categoryId: p.id_categoria,
          categoriesMap: catMap,
          categoryCriteria: catCritList,
          productCriteria: [],
          criteriaCatalog: critCatalog,
        }).criterios;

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
          categoria: eff.cadenaCategorias.join(" > ") || p.categoria.nombre,
          id_proveedor_principal: p.id_proveedor_principal,
          proveedor_principal: proveedores.find((pr) => pr.id_proveedor === p.id_proveedor_principal)?.razon_social || null,
          punto_reorden: inv ? Number(inv.punto_reorden) : 0,
          stock_seguridad: inv ? Number(inv.stock_seguridad) : 0,
          stock_maximo: inv ? Number(inv.stock_maximo) : 0,
          criteriosEfectivos: eff.criterios,
          criteriosExcluidos: eff.excluidos,
          criteriosHeredadosBase: heredadosBase,
          criteriosPropiosRaw: prodCritList.filter((pc) => pc.id_producto === p.id_producto),
          sumaPesos: eff.sumaPesosConfigurada,
        };
      })}
    />
  );
}
