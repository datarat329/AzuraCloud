import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/auth";
import { CreateUserModal, ToggleUserButton } from "./users-client";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const session = await getSession();
  const [usuarios, roles] = await Promise.all([
    prisma.usuario.findMany({ include: { rol: true }, orderBy: { nombre: "asc" } }),
    prisma.rol.findMany({ orderBy: { nombre: "asc" } }),
  ]);
  const allowed = session ? can(session, "usuarios.ver") : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Usuarios</h1>
          <p className="mt-2 text-sm text-slate-500">Gestión de usuarios, roles y acceso al sistema.</p>
        </div>
        {allowed && <CreateUserModal roles={roles.map((r) => ({ id_rol: r.id_rol, nombre: r.nombre }))} />}
      </div>

      {!allowed && <div className="card p-5 text-sm text-amber-800 bg-amber-50 border-amber-100">Tu rol no tiene permiso para administrar usuarios. Solo puedes ver la información.</div>}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Usuario</th>
                <th className="th">Nombre</th>
                <th className="th">Correo</th>
                <th className="th">Rol</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.map((u) => {
                const initials = (u.nombre[0] || "") + (u.apellido[0] || "");
                return (
                  <tr key={u.id_usuario} className="hover:bg-slate-50/60">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{initials.toUpperCase()}</div>
                        <span className="font-medium text-slate-900">{u.username}</span>
                      </div>
                    </td>
                    <td className="td">{u.nombre} {u.apellido}</td>
                    <td className="td text-slate-500">{u.email || "—"}</td>
                    <td className="td">{u.rol.nombre}</td>
                    <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${u.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{u.activo ? "Activo" : "Inactivo"}</span></td>
                    <td className="td">{allowed ? <ToggleUserButton id={u.id_usuario} activo={u.activo} /> : <span className="text-slate-400 text-sm">—</span>}</td>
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
