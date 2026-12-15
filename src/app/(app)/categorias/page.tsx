import { prisma } from "@/lib/db";
import { CategoriasClient } from "./categorias-client";
import {
  resolveEffectiveCriteria,
  type CategoryCriterionConfig,
  type CategoryNode,
  type CriterionAutoField,
  type CriterionCatalogItem,
  type CriterionDirection,
  type CriterionLevel,
  type CriterionOriginType,
} from "@/lib/scoring-engine";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const [categorias, criterios, catCriterios] = await Promise.all([
    prisma.categoria.findMany({
      include: {
        parent: { select: { nombre: true } },
        _count: { select: { producto: true, subcategorias: true } },
      },
      orderBy: [{ parent_id: "asc" }, { nombre: "asc" }],
    }),
    prisma.criterio_evaluacion.findMany({ where: { activo: true }, orderBy: { nombre: "asc" } }),
    prisma.categoria_criterio.findMany(),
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
  const allCatCrits: CategoryCriterionConfig[] = catCriterios.map((cc) => ({
    id_categoria: cc.id_categoria,
    id_criterio: cc.id_criterio,
    peso: Number(cc.peso),
    nivel: cc.nivel as CriterionLevel,
    obligatorio: cc.obligatorio,
    valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null,
    activo: cc.activo,
  }));

  const rows = categorias.map((c) => {
    const direct = allCatCrits.filter((cc) => cc.id_categoria === c.id_categoria);
    const parentEffective = c.parent_id
      ? resolveEffectiveCriteria({
          productId: -1,
          categoryId: c.parent_id,
          categoriesMap: catMap,
          categoryCriteria: allCatCrits,
          productCriteria: [],
          criteriaCatalog: critCatalog,
        }).criterios
      : [];
    const ownEffective = resolveEffectiveCriteria({
      productId: -1,
      categoryId: c.id_categoria,
      categoriesMap: catMap,
      categoryCriteria: allCatCrits,
      productCriteria: [],
      criteriaCatalog: critCatalog,
    });

    return {
      id_categoria: c.id_categoria,
      nombre: c.nombre,
      descripcion: c.descripcion,
      activo: c.activo,
      parent_id: c.parent_id,
      parentNombre: c.parent?.nombre || null,
      productosCount: c._count.producto,
      subcategoriasCount: c._count.subcategorias,
      criteriosDirectos: direct,
      criteriosHeredadosPadre: parentEffective,
      criteriosEfectivos: ownEffective.criterios,
      sumaPesos: ownEffective.sumaPesosConfigurada,
    };
  });

  return (
    <CategoriasClient
      categorias={rows}
      catalogo={Array.from(critCatalog.values())}
    />
  );
}
