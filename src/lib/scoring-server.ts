import { prisma } from "@/lib/db";
import {
  type CategoryCriterionConfig,
  type CategoryNode,
  type CriterionAutoField,
  type CriterionCatalogItem,
  type CriterionDirection,
  type CriterionLevel,
  type CriterionOriginType,
  type EffectiveCriteriaResult,
  type ProductCriterionConfig,
  type ProductEvaluationSummary,
  type SupplierManualValue,
  type SupplierOfferInput,
  resolveEffectiveCriteria,
  round2,
  scoreProductOffers,
} from "./scoring-engine";

export type ScoringContextData = {
  categoriesMap: Map<number, CategoryNode>;
  criteriaCatalog: Map<number, CriterionCatalogItem>;
  categoryCriteria: CategoryCriterionConfig[];
  productCriteria: ProductCriterionConfig[];
  offersByProduct: Map<number, SupplierOfferInput[]>;
  productsMap: Map<number, { id_producto: number; nombre: string; codigo: string; id_categoria: number }>;
};

export async function loadScoringContext(productIds?: number[]): Promise<ScoringContextData> {
  const prodFilter = productIds && productIds.length > 0 ? { id_producto: { in: productIds } } : {};

  const [categories, criteria, catCriteria, prodCriteria, products, offers, manualVals, orders] = await Promise.all([
    prisma.categoria.findMany({
      select: { id_categoria: true, nombre: true, parent_id: true },
    }),
    prisma.criterio_evaluacion.findMany(),
    prisma.categoria_criterio.findMany(),
    prisma.producto_criterio.findMany({ where: prodFilter }),
    prisma.producto.findMany({
      where: prodFilter,
      select: { id_producto: true, nombre: true, codigo: true, id_categoria: true },
    }),
    prisma.proveedor_producto.findMany({
      where: { ...prodFilter, activo: true, proveedor: { activo: true } },
      include: {
        proveedor: { select: { id_proveedor: true, razon_social: true, rnc: true } },
      },
    }),
    prisma.proveedor_producto_criterio.findMany({ where: prodFilter }),
    prisma.orden_compra.findMany({
      where: { estado: { in: ["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA", "RECIBIDA"] } },
      select: { id_proveedor: true, estado: true },
    }),
  ]);

  const categoriesMap = new Map<number, CategoryNode>(
    categories.map((c) => [c.id_categoria, { id_categoria: c.id_categoria, nombre: c.nombre, parent_id: c.parent_id }])
  );

  const criteriaCatalog = new Map<number, CriterionCatalogItem>(
    criteria.map((c) => [
      c.id_criterio,
      {
        id_criterio: c.id_criterio,
        codigo: c.codigo,
        nombre: c.nombre,
        descripcion: c.descripcion,
        escala_min: Number(c.escala_min),
        escala_max: Number(c.escala_max),
        unidad: c.unidad,
        direccion: (c.direccion as CriterionDirection) || "MAYOR_MEJOR",
        tipo_origen: (c.tipo_origen as CriterionOriginType) || "MANUAL",
        campo_auto: (c.campo_auto as CriterionAutoField | null) || null,
        activo: c.activo,
      },
    ])
  );

  const categoryCriteria: CategoryCriterionConfig[] = catCriteria.map((cc) => ({
    id_categoria: cc.id_categoria,
    id_criterio: cc.id_criterio,
    peso: Number(cc.peso),
    nivel: (cc.nivel as CriterionLevel) || "MEDIO",
    obligatorio: cc.obligatorio,
    valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null,
    activo: cc.activo,
  }));

  const productCriteria: ProductCriterionConfig[] = prodCriteria.map((pc) => ({
    id_producto: pc.id_producto,
    id_criterio: pc.id_criterio,
    peso: Number(pc.peso),
    nivel: (pc.nivel as CriterionLevel) || "MEDIO",
    obligatorio: pc.obligatorio,
    valor_minimo_aceptable: pc.valor_minimo_aceptable != null ? Number(pc.valor_minimo_aceptable) : null,
    excluir: pc.excluir,
    activo: pc.activo,
  }));

  // Build compliance rate from non-cancelled orders per supplier
  const orderStats = new Map<number, { total: number; recibidas: number }>();
  for (const o of orders) {
    const s = orderStats.get(o.id_proveedor) || { total: 0, recibidas: 0 };
    s.total += 1;
    if (o.estado === "RECIBIDA") s.recibidas += 1;
    orderStats.set(o.id_proveedor, s);
  }

  // Group manual criterion values by `${id_proveedor}-${id_producto}`
  const manualMap = new Map<string, Record<number, SupplierManualValue>>();
  for (const mv of manualVals) {
    const key = `${mv.id_proveedor}-${mv.id_producto}`;
    const bucket = manualMap.get(key) || {};
    bucket[mv.id_criterio] = {
      valor: Number(mv.valor),
      fuente: mv.fuente,
      nota: mv.nota,
    };
    manualMap.set(key, bucket);
  }

  const offersByProduct = new Map<number, SupplierOfferInput[]>();
  for (const off of offers) {
    const stat = orderStats.get(off.id_proveedor);
    const cumplimientoHistorico =
      stat && stat.total > 0
        ? {
            valor: round2((stat.recibidas / stat.total) * 100),
            fuente: `Historial órdenes (${stat.recibidas}/${stat.total} recibidas)`,
          }
        : {
            valor: null,
            fuente: "Sin órdenes históricas cerradas",
          };

    const arr = offersByProduct.get(off.id_producto) || [];
    arr.push({
      id_proveedor: off.id_proveedor,
      razon_social: off.proveedor.razon_social,
      rnc: off.proveedor.rnc,
      precio_unitario: Number(off.precio_unitario),
      tiempo_entrega_dias: off.tiempo_entrega_dias,
      cantidad_minima_pedido: Number(off.cantidad_minima_pedido),
      manualValues: manualMap.get(`${off.id_proveedor}-${off.id_producto}`) || {},
      cumplimientoHistorico,
    });
    offersByProduct.set(off.id_producto, arr);
  }

  const productsMap = new Map(products.map((p) => [p.id_producto, p]));

  return {
    categoriesMap,
    criteriaCatalog,
    categoryCriteria,
    productCriteria,
    offersByProduct,
    productsMap,
  };
}

export function evaluateProductWithContext(
  productId: number,
  ctx: ScoringContextData
): { effective: EffectiveCriteriaResult; summary: ProductEvaluationSummary } | null {
  const prod = ctx.productsMap.get(productId);
  if (!prod) return null;
  const effective = resolveEffectiveCriteria({
    productId: prod.id_producto,
    categoryId: prod.id_categoria,
    categoriesMap: ctx.categoriesMap,
    categoryCriteria: ctx.categoryCriteria,
    productCriteria: ctx.productCriteria,
    criteriaCatalog: ctx.criteriaCatalog,
  });
  const offers = ctx.offersByProduct.get(productId) || [];
  const summary = scoreProductOffers({
    product: prod,
    effective,
    offers,
  });
  return { effective, summary };
}

export async function evaluateProductsFromDb(productIds?: number[]): Promise<ProductEvaluationSummary[]> {
  const ctx = await loadScoringContext(productIds);
  const results: ProductEvaluationSummary[] = [];
  for (const prod of Array.from(ctx.productsMap.values())) {
    const evaluated = evaluateProductWithContext(prod.id_producto, ctx);
    if (evaluated) results.push(evaluated.summary);
  }
  return results;
}
