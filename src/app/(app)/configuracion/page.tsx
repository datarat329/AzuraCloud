import { prisma } from "@/lib/db";
import { saveConfig } from "@/lib/actions/core";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const params = await prisma.parametro.findMany({ orderBy: { nombre: "asc" } });
  const get = (name: string, def: string) => params.find((p) => p.nombre === name)?.valor ?? def;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Configuración</h1>
        <p className="mt-2 text-sm text-slate-500">Parámetros generales del proceso de reabastecimiento y operación.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Reglas de compra</h2>
          <form action={saveConfig} className="mt-5 space-y-4">
            <div>
              <label className="label">Umbral de aprobación (RD$)</label>
              <input name="umbral_aprobacion_monto" className="input" type="number" step="0.01" defaultValue={get("umbral_aprobacion_monto", "50000")} />
            </div>
            <div>
              <label className="label">Plazo de confirmación (días)</label>
              <input name="dias_alerta_confirmacion" className="input" type="number" defaultValue={get("dias_alerta_confirmacion", "3")} />
            </div>
            <button className="btn btn-primary" type="submit">Guardar cambios</button>
          </form>
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Pesos de evaluación</h2>
          <div className="mt-5 space-y-4">
            {[
              ["Precio", "40%"],
              ["Cumplimiento", "30%"],
              ["Plazo de entrega", "20%"],
              ["Calidad", "10%"],
            ].map(([name, weight]) => (
              <div key={name} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">{name}</span>
                <span className="text-sm font-semibold text-slate-900">{weight}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">Los pesos se usan para calcular el puntaje del proveedor recomendado.</p>
        </section>
      </div>

      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Parámetros registrados</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Nombre</th><th className="th">Valor</th><th className="th">Tipo</th><th className="th">Descripción</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {params.map((p) => (
                <tr key={p.id_parametro}><td className="td font-medium text-slate-900">{p.nombre}</td><td className="td">{p.valor}</td><td className="td">{p.tipo_dato}</td><td className="td text-slate-500">{p.descripcion || "—"}</td></tr>
              ))}
              {params.length === 0 && <tr><td className="td py-8 text-center text-slate-500" colSpan={4}>No hay parámetros registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
