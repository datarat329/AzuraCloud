import { prisma } from "@/lib/db";
import { loadScoringContext, evaluateProductWithContext } from "@/lib/scoring-server";
import { round2, type EffectiveCriterion, type ProductEvaluationSummary } from "@/lib/scoring-engine";
import { ProveedoresClient } from "./proveedores-client";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const [proveedores, productos, manualVals, ctx] = await Promise.all([
    prisma.proveedor.findMany({
      include: {
        proveedor_producto: {
          include: { producto: { select: { nombre: true, codigo: true, id_categoria: true } } },
          orderBy: { id_producto: "asc" },
        },
      },
      orderBy: { razon_social: "asc" },
    }),
    prisma.producto.findMany({
      where: { activo: true },
      orderBy: { nombre: "asc" },
      select: { id_producto: true, nombre: true, codigo: true, costo_estandar: true },
    }),
    prisma.proveedor_producto_criterio.findMany(),
    loadScoringContext(),
  ]);

  const productEvaluations: Record<number, { effective: EffectiveCriterion[]; summary: ProductEvaluationSummary }> = {};
  for (const prod of Array.from(ctx.productsMap.values())) {
    const res = evaluateProductWithContext(prod.id_producto, ctx);
    if (res) {
      productEvaluations[prod.id_producto] = {
        effective: res.effective.criterios,
        summary: res.summary,
      };
    }
  }

  const manualMap = new Map<string, { valor: number; fuente: string; nota: string | null }>();
  for (const mv of manualVals) {
    manualMap.set(`${mv.id_proveedor}-${mv.id_producto}-${mv.id_criterio}`, {
      valor: Number(mv.valor),
      fuente: mv.fuente,
      nota: mv.nota,
    });
  }

  return (
    <ProveedoresClient
        productos={
          productos.map((p) => ({
            id_producto: p.id_producto,
            nombre: p.nombre,
            codigo: p.codigo,
            costo: Number(p.costo_estandar),
          }))
        }
      productEvaluations={ productEvaluations }
      proveedores={
          proveedores.map((p) => {
            const ofertas = p.proveedor_producto.map((pp) => {
              const evalData = productEvaluations[pp.id_producto];
              const scoreRow = evalData?.summary.ofertas.find((o) => o.id_proveedor === p.id_proveedor) || null;
              const criteriosManuales = (evalData?.effective || []).map((c) => {
                const mv = manualMap.get(`${p.id_proveedor}-${pp.id_producto}-${c.id_criterio}`);
                return {
                  id_criterio: c.id_criterio,
                  valor: mv ? mv.valor : null,
                  fuente: mv ? mv.fuente : "MANUAL",
                  nota: mv?.nota || "",
                };
              });
              return {
                id_producto: pp.id_producto,
                nombre: pp.producto.nombre,
                codigo: pp.producto.codigo,
                precio_unitario: Number(pp.precio_unitario),
                tiempo_entrega_dias: pp.tiempo_entrega_dias,
                cantidad_minima_pedido: Number(pp.cantidad_minima_pedido),
                activo: pp.activo,
                puntaje: scoreRow?.puntajeTotal ?? null,
                estadoEval: scoreRow?.estado ?? "SIN_CRITERIOS",
                apto: scoreRow?.apto ?? false,
                valoresGuardados: criteriosManuales,
              };
            });

            const scoredOffers = ofertas.filter((o) => o.activo && o.puntaje !== null && o.apto);
            const avgScore =
              scoredOffers.length > 0
                ? round2(scoredOffers.reduce((a, b) => a + (b.puntaje ?? 0), 0) / scoredOffers.length)
                : null;

            return {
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
              score: avgScore,
              evaluatedCount: scoredOffers.length,
              ofertas,
            };
          })
        }
        />
  );
}
