import Link from "next/link";
import { AlertTriangle, Package, PackageX, CheckCircle2, ShoppingCart } from "lucide-react";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

function estadoInv(existencia: number, disponible: number, reorden: number) {
  if (existencia <= 0) return { label: "Agotado", tone: "bg-rose-50 text-rose-700 ring-rose-200", key: "agotado" };
  if (disponible <= reorden) return { label: "Por reordenar", tone: "bg-amber-50 text-amber-700 ring-amber-200", key: "reorden" };
  if (disponible <= reorden * 1.25) return { label: "Alerta", tone: "bg-yellow-50 text-yellow-700 ring-yellow-200", key: "alerta" };
  return { label: "OK", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200", key: "ok" };
}

export default async function InventoryPage({ searchParams }: { searchParams: { q?: string; filtro?: string } }) {
  const q = (searchParams.q || "").toLowerCase();
  const filtro = searchParams.filtro || "todos";

  const [items, lastMovs] = await Promise.all([
    prisma.inventario.findMany({
      include: { producto: { include: { categoria: true } }, almacen: true },
      orderBy: [{ producto: { nombre: "asc" } }],
    }),
    prisma.movimiento.findMany({ orderBy: { fecha: "desc" }, take: 500 }),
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
    return { item, existencia, transito, disponible, reorden, est, valor, lastMov: lastMovMap.get(item.id_producto) || null };
  });

  const filtered = rows.filter((r) => {
    const matchQ = !q || r.item.producto.nombre.toLowerCase().includes(q) || r.item.producto.codigo.toLowerCase().includes(q) || r.item.producto.categoria.nombre.toLowerCase().includes(q);
    const matchF = filtro === "todos" || (filtro === "reorden" && (r.est.key === "reorden" || r.est.key === "alerta")) || (filtro === "agotado" && r.est.key === "agotado") || (filtro === "ok" && r.est.key === "ok") || (filtro === "alerta" && r.est.key === "alerta");
    return matchQ && matchF;
  });

  const total = rows.length;
  const enReorden = rows.filter((r) => r.est.key === "reorden" || r.est.key === "alerta").length;
  const agotados = rows.filter((r) => r.est.key === "agotado").length;
  const valorTotal = rows.reduce((a, r) => a + r.valor, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Almacén</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Inventario</h1>
          <p className="mt-2 text-sm text-slate-500">Control de stock y decisiones de reabastecimiento.</p>
        </div>
        <Link href="/ordenes/nueva" className="btn btn-primary"><ShoppingCart size={16} /> Crear orden de compra</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-slate-100 p-2 text-slate-600"><Package size={18} /></div><div><p className="text-sm text-slate-500">Total artículos</p><p className="text-2xl font-semibold text-slate-900">{total}</p></div></div></div>
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-50 p-2 text-amber-600"><AlertTriangle size={18} /></div><div><p className="text-sm text-slate-500">Por reordenar / alerta</p><p className="text-2xl font-semibold text-amber-700">{enReorden}</p></div></div></div>
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-rose-50 p-2 text-rose-600"><PackageX size={18} /></div><div><p className="text-sm text-slate-500">Agotados</p><p className="text-2xl font-semibold text-rose-700">{agotados}</p></div></div></div>
        <div className="card p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-50 p-2 text-emerald-600"><CheckCircle2 size={18} /></div><div><p className="text-sm text-slate-500">Valor inventario</p><p className="text-2xl font-semibold text-slate-900">{money(valorTotal)}</p></div></div></div>
      </div>

      <div className="card p-4">
        <form className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <input name="q" defaultValue={searchParams.q || ""} className="input flex-1" placeholder="Buscar por nombre, código o categoría" />
          <select name="filtro" defaultValue={filtro} className="input w-full lg:w-56">
            <option value="todos">Todos</option>
            <option value="reorden">Por reordenar / crítico</option>
            <option value="alerta">Solo alerta amarilla</option>
            <option value="agotado">Agotados</option>
            <option value="ok">En estado OK</option>
          </select>
          <button className="btn btn-secondary" type="submit">Filtrar</button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Almacén</th>
                <th className="th">Stock actual</th>
                <th className="th">En tránsito</th>
                <th className="th">Disponible</th>
                <th className="th">Punto reorden</th>
                <th className="th">Estado</th>
                <th className="th">Último movimiento</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={`${r.item.id_producto}-${r.item.id_almacen}`} className="hover:bg-slate-50/60">
                  <td className="td">
                    <p className="font-medium text-slate-900">{r.item.producto.nombre}</p>
                    <p className="text-xs text-slate-500">{r.item.producto.codigo} · {r.item.producto.categoria.nombre}</p>
                  </td>
                  <td className="td">{r.item.almacen.nombre}</td>
                  <td className="td">{r.existencia}</td>
                  <td className="td">{r.transito}</td>
                  <td className="td font-medium text-slate-900">{r.disponible}</td>
                  <td className="td">{r.reorden}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${r.est.tone}`}>{r.est.label}</span></td>
                  <td className="td text-slate-500">{r.lastMov ? r.lastMov.toLocaleDateString("es-DO") : "—"}</td>
                  <td className="td">
                    {(r.est.key === "reorden" || r.est.key === "agotado" || r.est.key === "alerta") ? (
                      <Link href={`/ordenes/nueva?producto=${r.item.id_producto}`} className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">Generar orden</Link>
                    ) : <span className="text-sm text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={9}>No hay registros para el filtro seleccionado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
