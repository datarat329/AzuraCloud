import { prisma } from "@/lib/db";
import { createProduct } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const [productos, categorias] = await Promise.all([
    prisma.producto.findMany({ include: { categoria: true }, orderBy: { nombre: "asc" } }),
    prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Catálogo</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Productos</h1>
        <p className="mt-2 text-sm text-slate-500">Gestión de productos del catálogo de Isneli.</p>
      </div>

      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Nuevo producto</h2>
        <form action={createProduct} className="mt-4 grid gap-4 md:grid-cols-3">
          <div><label className="label">Código</label><input name="codigo" className="input" required /></div>
          <div><label className="label">Nombre</label><input name="nombre" className="input" required /></div>
          <div>
            <label className="label">Categoría</label>
            <select name="id_categoria" className="input" required>
              {categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
            </select>
          </div>
          <div><label className="label">Unidad de medida</label><input name="unidad_medida" className="input" defaultValue="Unidad" /></div>
          <div><label className="label">Costo estándar</label><input name="costo_estandar" type="number" step="0.01" className="input" defaultValue="0" /></div>
          <div><label className="label">Vida útil (días)</label><input name="vida_util_dias" type="number" className="input" /></div>
          <div className="md:col-span-2"><label className="label">Descripción</label><input name="descripcion" className="input" /></div>
          <div className="flex items-end gap-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" name="es_perecedero" /> Perecedero</label>
            <button className="btn btn-primary ml-auto" type="submit">Guardar producto</button>
          </div>
        </form>
      </section>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Código</th><th className="th">Nombre</th><th className="th">Categoría</th><th className="th">Unidad</th><th className="th">Costo</th><th className="th">Estado</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {productos.map((p) => (
                <tr key={p.id_producto} className="hover:bg-slate-50/60">
                  <td className="td font-medium text-slate-900">{p.codigo}</td>
                  <td className="td">{p.nombre}</td>
                  <td className="td">{p.categoria.nombre}</td>
                  <td className="td">{p.unidad_medida}</td>
                  <td className="td">RD$ {Number(p.costo_estandar).toLocaleString("es-DO")}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
