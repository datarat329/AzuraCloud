import { prisma } from "@/lib/db";
import { RolesClient } from "./roles-client";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  const [roles, permisos, rolPermisos] = await Promise.all([
    prisma.rol.findMany({ include: { _count: { select: { usuario: true } } }, orderBy: { nombre: "asc" } }),
    prisma.permiso.findMany({ orderBy: [{ modulo: "asc" }, { codigo: "asc" }] }),
    prisma.rol_permiso.findMany({ include: { permiso: true } }),
  ]);

  const map = new Map<number, string[]>();
  for (const rp of rolPermisos) {
    const arr = map.get(rp.id_rol) || [];
    arr.push(rp.permiso.codigo);
    map.set(rp.id_rol, arr);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Roles y permisos</h1>
        <p className="mt-2 text-sm text-slate-500">Matriz de permisos por rol. Los cambios se guardan en base de datos y se aplican en el backend.</p>
      </div>

      <RolesClient
        roles={roles.map((r) => ({ id_rol: r.id_rol, nombre: r.nombre, descripcion: r.descripcion, permisos: map.get(r.id_rol) || [], usersCount: r._count.usuario }))}
        permisos={permisos.map((p) => ({ id_permiso: p.id_permiso, codigo: p.codigo, descripcion: p.descripcion, modulo: p.modulo }))}
      />
    </div>
  );
}
