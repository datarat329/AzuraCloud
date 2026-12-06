import { prisma } from "@/lib/db";
import { createClient } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clientes = await prisma.cliente.findMany({ orderBy: { razon_social: "asc" } });
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Ventas</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Clientes</h1>
        <p className="mt-2 text-sm text-slate-500">Registro de clientes para facturación y despacho.</p>
      </div>

      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Nuevo cliente</h2>
        <form action={createClient} className="mt-4 grid gap-4 md:grid-cols-3">
          <div><label className="label">Razón social / nombre</label><input name="razon_social" className="input" required /></div>
          <div><label className="label">RNC</label><input name="rnc" className="input" /></div>
          <div><label className="label">Teléfono</label><input name="telefono" className="input" /></div>
          <div><label className="label">Correo</label><input name="email" type="email" className="input" /></div>
          <div className="md:col-span-2"><label className="label">Dirección</label><input name="direccion" className="input" /></div>
          <div className="md:col-span-3 flex justify-end"><button className="btn btn-primary" type="submit">Guardar cliente</button></div>
        </form>
      </section>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Cliente</th><th className="th">RNC</th><th className="th">Teléfono</th><th className="th">Correo</th><th className="th">Estado</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {clientes.map((c) => (
                <tr key={c.id_cliente} className="hover:bg-slate-50/60">
                  <td className="td font-medium text-slate-900">{c.razon_social}</td>
                  <td className="td">{c.rnc || "—"}</td>
                  <td className="td">{c.telefono || "—"}</td>
                  <td className="td">{c.email || "—"}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${c.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{c.activo ? "Activo" : "Inactivo"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
