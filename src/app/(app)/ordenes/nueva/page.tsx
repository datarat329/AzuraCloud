import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { NewOrderForm } from "./form";

export const dynamic = "force-dynamic";

export default async function NewOrderPage({ searchParams }: { searchParams: { producto?: string; productos?: string; proveedor?: string } }) {
  const [productos, proveedores, inventario, umbralParam] = await Promise.all([
    prisma.producto.findMany({ where: { activo: true }, include: { categoria: true }, orderBy: { nombre: "asc" } }),
    prisma.proveedor.findMany({ where: { activo: true }, include: { proveedor_producto: { where: { activo: true } }, evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1 } }, orderBy: { razon_social: "asc" } }),
    prisma.inventario.findMany({ include: { producto: true } }),
    prisma.parametro.findUnique({ where: { nombre: "umbral_aprobacion_monto" } }).catch(() => null),
  ]);
  const umbralAprobacion = umbralParam ? parseFloat(String(umbralParam.valor)) : 50000;

  const provData = proveedores.map((p) => ({
    id: p.id_proveedor,
    nombre: p.razon_social,
    rnc: p.rnc || "",
    puntaje: p.evaluacion[0] ? Number(p.evaluacion[0].puntaje_total) : 0,
    productos: p.proveedor_producto.map((pp) => ({
      id_producto: pp.id_producto,
      precio: Number(pp.precio_unitario),
      plazo: pp.tiempo_entrega_dias,
      min: Number(pp.cantidad_minima_pedido),
    })),
  }));

  const prodData = productos.map((p) => {
    const inv = inventario.find((i) => i.id_producto === p.id_producto);
    const existencia = inv ? Number(inv.existencia) : 0;
    const transito = inv ? Number(inv.cantidad_en_transito) : 0;
    const reorden = inv ? Number(inv.punto_reorden) : 0;
    const maximo = inv ? Number(inv.stock_maximo) : 0;
    return { id: p.id_producto, nombre: p.nombre, codigo: p.codigo, existencia, transito, reorden, maximo, costo: Number(p.costo_estandar) };
  });

  const initialIds = searchParams.productos
    ? searchParams.productos.split(",").map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0)
    : (searchParams.producto ? [Number(searchParams.producto)].filter((n) => Number.isFinite(n) && n > 0) : []);
  const initialProviderId = searchParams.proveedor ? Number(searchParams.proveedor) : undefined;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ordenes" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"><ArrowLeft size={16} /> Volver a órdenes</Link>
        <p className="mt-4 text-sm font-medium text-[#1f6feb]">Compras</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Nueva orden de compra</h1>
        <p className="mt-2 text-sm text-slate-500">Genera una orden a partir de necesidad de reabastecimiento.</p>
      </div>
      <NewOrderForm productos={prodData} proveedores={provData} umbralAprobacion={umbralAprobacion} initialProductIds={initialIds} initialProviderId={initialProviderId} />
    </div>
  );
}
