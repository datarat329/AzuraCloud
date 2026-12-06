import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const matrix: { modulo: string; permisos: string[] }[] = [
  { modulo: "Órdenes de compra", permisos: ["Ver", "Crear", "Aprobar/Rechazar", "Confirmar proveedor", "Recibir mercancía", "Cancelar"] },
  { modulo: "Ventas / Facturas", permisos: ["Ver", "Crear/Facturar", "Anular"] },
  { modulo: "Inventario", permisos: ["Ver", "Ajustar (config)"] },
  { modulo: "Productos / Catálogo", permisos: ["Ver", "Crear/Editar"] },
  { modulo: "Usuarios / Roles", permisos: ["Ver", "Administrar"] },
  { modulo: "Configuración", permisos: ["Ver", "Editar"] },
];

const roleAccess: Record<string, Record<string, string[]>> = {
  "ADMINISTRADOR": { "*": ["Todos los permisos"] },
  "GERENTE GENERAL": { "*": ["Todos los permisos"] },
  "JEFE DE COMPRAS": {
    "Órdenes de compra": ["Ver", "Crear", "Confirmar proveedor", "Recibir mercancía"],
    "Ventas / Facturas": ["Ver"],
    "Inventario": ["Ver"],
    "Productos / Catálogo": ["Ver"],
  },
  "ALMACENISTA": {
    "Órdenes de compra": ["Ver", "Recibir mercancía"],
    "Ventas / Facturas": ["Ver"],
    "Inventario": ["Ver"],
    "Productos / Catálogo": ["Ver"],
  },
  "CAJERO": { "Ventas / Facturas": ["Ver", "Crear/Facturar"], "Productos / Catálogo": ["Ver"] },
  "MESERO": { "Ventas / Facturas": ["Ver", "Crear/Facturar"], "Productos / Catálogo": ["Ver"] },
  "COCINA": { "Productos / Catálogo": ["Ver"] },
};

export default async function RolesPage() {
  const roles = await prisma.rol.findMany({ include: { _count: { select: { usuario: true } } }, orderBy: { nombre: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Roles y permisos</h1>
        <p className="mt-2 text-sm text-slate-500">Roles del sistema y matriz de permisos aplicada por rol.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roles.map((r) => {
          const access = roleAccess[r.nombre];
          const isAll = !!access?.["*"];
          return (
            <section key={r.id_rol} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{r.nombre}</h2>
                  <p className="mt-1 text-sm text-slate-500">{r.descripcion || "Sin descripción"}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{r._count.usuario} usuarios</span>
              </div>
              <div className="mt-4">
                {isAll ? (
                  <p className="text-sm text-emerald-700 font-medium">Acceso total a todos los módulos.</p>
                ) : access ? (
                  <div className="space-y-2">
                    {Object.entries(access).map(([mod, perms]) => (
                      <div key={mod} className="text-sm">
                        <span className="font-medium text-slate-800">{mod}:</span>{" "}
                        <span className="text-slate-500">{perms.join(", ")}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">Sin permisos configurados en la matriz actual.</p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Matriz de permisos (referencia)</h2>
          <p className="mt-1 text-sm text-slate-500">Permisos disponibles por módulo. La validación se aplica en frontend y backend.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Módulo</th>
                <th className="th">Permisos disponibles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrix.map((m) => (
                <tr key={m.modulo}>
                  <td className="td font-medium text-slate-900">{m.modulo}</td>
                  <td className="td text-slate-600">{m.permisos.join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
