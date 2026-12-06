import { prisma } from "@/lib/db";
import { createSupplier } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const proveedores = await prisma.proveedor.findMany({
    include: { evaluacion: { orderBy: { fecha_evaluacion: "desc" }, take: 1 }, proveedor_producto: true },
    orderBy: { razon_social: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Proveedores</h1>
        <p className="mt-2 text-sm text-slate-500">Registro y evaluación de proveedores para selección de compra.</p>
      </div>

      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Nuevo proveedor</h2>
        <form action={createSupplier} className="mt-4 grid gap-4 md:grid-cols-3">
          <div><label className="label">Razón social</label><input name="razon_social" className="input" required /></div>
          <div><label className="label">RNC</label><input name="rnc" className="input" /></div>
          <div><label className="label">Contacto</label><input name="contacto" className="input" /></div>
          <div><label className="label">Teléfono</label><input name="telefono" className="input" /></div>
          <div><label className="label">Correo</label><input name="email" type="email" className="input" /></div>
          <div><label className="label">Términos de pago</label><input name="terminos_pago" className="input" /></div>
          <div className="md:col-span-2"><label className="label">Dirección</label><input name="direccion" className="input" /></div>
          <div className="flex items-end"><button className="btn btn-primary ml-auto" type="submit">Guardar proveedor</button></div>
        </form>
      </section>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Proveedor</th><th className="th">Contacto</th><th className="th">Productos</th><th className="th">Último puntaje</th><th className="th">Estado</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {proveedores.map((p) => {
                const score = p.evaluacion[0] ? Number(p.evaluacion[0].puntaje_total) : null;
                return (
                  <tr key={p.id_proveedor} className="hover:bg-slate-50/60">
                    <td className="td"><p className="font-medium text-slate-900">{p.razon_social}</p><p className="text-xs text-slate-500">{p.rnc || "Sin RNC"}</p></td>
                    <td className="td"><p>{p.contacto || "—"}</p><p className="text-xs text-slate-500">{p.telefono || p.email || ""}</p></td>
                    <td className="td">{p.proveedor_producto.length}</td>
                    <td className="td">{score !== null ? <span className="font-semibold text-slate-900">{score.toFixed(2)}</span> : <span className="text-slate-400">Sin evaluación</span>}</td>
                    <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
