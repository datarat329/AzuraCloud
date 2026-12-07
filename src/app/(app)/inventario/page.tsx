import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { InventarioClient } from "./inventario-client";

export const dynamic = "force-dynamic";

function estadoInv(existencia: number, disponible: number, reorden: number) {
  if (existencia <= 0) return { label: "Agotado", tone: "bg-rose-50 text-rose-700 ring-rose-200", key: "agotado" as const };
  if (disponible <= reorden) return { label: "Por reordenar", tone: "bg-amber-50 text-amber-700 ring-amber-200", key: "reorden" as const };
  if (disponible <= reorden * 1.25) return { label: "Alerta", tone: "bg-yellow-50 text-yellow-700 ring-yellow-200", key: "alerta" as const };
  return { label: "OK", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200", key: "ok" as const };
}

export default async function InventoryPage() {
  const [items, lastMovs, offers] = await Promise.all([
    prisma.inventario.findMany({
      include: { producto: { include: { categoria: true } }, almacen: true },
      orderBy: [{ producto: { nombre: "asc" } }],
    }),
    prisma.movimiento.findMany({ orderBy: { fecha: "desc" }, take: 500 }),
    prisma.proveedor_producto.findMany({
      where: { activo: true, proveedor: { activo: true } },
      include: { proveedor: { select: { razon_social: true, evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1, select: { puntaje_total: true } } } } },
    }),
  ]);

  const lastMovMap = new Map<number, Date>();
  for (const m of lastMovs) { if (!lastMovMap.has(m.id_producto)) lastMovMap.set(m.id_producto, m.fecha); }

  const rows = items.map((item) => {
    const existencia = Number(item.existencia);
    const transito = Number(item.cantidad_en_transito);
    const disponible = existencia + transito;
    const reorden = Number(item.punto_reorden);
    const est = estadoInv(existencia, disponible, reorden);
    const valor = existencia * Number(item.producto.costo_estandar);
    const lastMov = lastMovMap.get(item.id_producto) || null;
    const proveedores = offers
      .filter((o) => o.id_producto === item.id_producto)
      .map((o) => ({
        id_proveedor: o.id_proveedor,
        proveedor: o.proveedor.razon_social,
        puntaje: o.proveedor.evaluacion[0] ? Number(o.proveedor.evaluacion[0].puntaje_total) : 0,
      }))
      .sort((a, b) => b.puntaje - a.puntaje || a.proveedor.localeCompare(b.proveedor));
    return {
      key: `${item.id_producto}-${item.id_almacen}`,
      id_producto: item.id_producto,
      nombre: item.producto.nombre,
      codigo: item.producto.codigo,
      categoria: item.producto.categoria.nombre,
      almacen: item.almacen.nombre,
      existencia,
      transito,
      disponible,
      reorden,
      estado: est.label,
      estadoTone: est.tone,
      estadoKey: est.key,
      ultimoMovimiento: lastMov ? lastMov.toLocaleDateString("es-DO") : "",
      valor,
      proveedores,
    };
  });

  const total = rows.length;
  const enReorden = rows.filter((r) => r.estadoKey === "reorden" || r.estadoKey === "alerta").length;
  const agotados = rows.filter((r) => r.estadoKey === "agotado").length;
  const valorTotal = rows.reduce((a, r) => a + r.valor, 0);

  return (
    <InventarioClient
      rows={rows.map((r) => ({
        key: r.key,
        id_producto: r.id_producto,
        nombre: r.nombre,
        codigo: r.codigo,
        categoria: r.categoria,
        almacen: r.almacen,
        existencia: r.existencia,
        transito: r.transito,
        disponible: r.disponible,
        reorden: r.reorden,
        estado: r.estado,
        estadoTone: r.estadoTone,
        estadoKey: r.estadoKey,
        ultimoMovimiento: r.ultimoMovimiento,
        proveedores: r.proveedores,
      }))}
      total={total}
      enReorden={enReorden}
      agotados={agotados}
      valorTotal={money(valorTotal)}
    />
  );
}
