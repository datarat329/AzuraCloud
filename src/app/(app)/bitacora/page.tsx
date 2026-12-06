import { prisma } from "@/lib/db";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BitacoraPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q || "";
  const eventos = await prisma.evento.findMany({
    where: q ? { OR: [{ descripcion: { contains: q } }, { entidad: { contains: q } }, { accion: { contains: q } }] } : {},
    include: { usuario: true, tipo_evento: true },
    orderBy: { fecha_evento: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Bitácora</h1>
        <p className="mt-2 text-sm text-slate-500">Registro de actividades y cambios realizados en el sistema.</p>
      </div>

      <div className="card p-4">
        <form className="flex gap-3">
          <input name="q" defaultValue={q} className="input max-w-md" placeholder="Buscar por descripción, entidad o acción" />
          <button className="btn btn-secondary" type="submit">Buscar</button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Fecha</th>
                <th className="th">Evento</th>
                <th className="th">Entidad</th>
                <th className="th">Acción</th>
                <th className="th">Usuario</th>
                <th className="th">Severidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {eventos.map((e) => (
                <tr key={String(e.id_evento)} className="hover:bg-slate-50/60">
                  <td className="td text-slate-500">{fmtDate(e.fecha_evento)}</td>
                  <td className="td font-medium text-slate-900">{e.descripcion}</td>
                  <td className="td">{e.entidad}{e.entidad_id ? ` #${e.entidad_id}` : ""}</td>
                  <td className="td">{e.accion}</td>
                  <td className="td">{e.usuario?.username || "sistema"}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${e.severidad === "CRITICO" ? "bg-rose-50 text-rose-700 ring-rose-200" : e.severidad === "AVISO" ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-slate-50 text-slate-700 ring-slate-200"}`}>{e.severidad}</span></td>
                </tr>
              ))}
              {eventos.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={6}>No hay eventos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
