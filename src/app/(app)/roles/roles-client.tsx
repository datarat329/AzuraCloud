"use client";

import { useState, useTransition } from "react";
import { updateRolePermissions } from "@/lib/actions/core";

type Perm = { id_permiso: number; codigo: string; descripcion: string | null; modulo: string };
type Role = { id_rol: number; nombre: string; descripcion: string | null; permisos: string[]; usersCount: number };

export function RolesClient({ roles, permisos }: { roles: Role[]; permisos: Perm[] }) {
  const [selected, setSelected] = useState<number>(roles[0]?.id_rol || 0);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const role = roles.find((r) => r.id_rol === selected);

  const groups = Array.from(new Set(permisos.map((p) => p.modulo)));

  const onSave = (fd: FormData) => {
    setMsg("");
    start(async () => {
      try { await updateRolePermissions(fd); setMsg("Permisos guardados."); }
      catch (e: unknown) { setMsg(e instanceof Error ? e.message : "Error al guardar"); }
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <section className="card p-4">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Roles</h2>
        <div className="space-y-1">
          {roles.map((r) => (
            <button key={r.id_rol} onClick={() => { setSelected(r.id_rol); setMsg(""); }}
              className={`w-full rounded-xl px-3 py-3 text-left ${selected === r.id_rol ? "bg-[#1f6feb]/10 text-[#1f6feb]" : "hover:bg-slate-50 text-slate-700"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{r.nombre}</span>
                <span className="text-xs text-slate-400">{r.usersCount}</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{r.descripcion || "Sin descripción"}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6">
        {!role ? <p className="text-sm text-slate-500">Selecciona un rol.</p> : (
          <form action={onSave}>
            <input type="hidden" name="id_rol" value={role.id_rol} />
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Permisos: {role.nombre}</h2>
                <p className="mt-1 text-sm text-slate-500">Marca los permisos para este rol. Los cambios se guardan en BD y se aplican en backend.</p>
              </div>
              <button className="btn btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar permisos"}</button>
            </div>
            {msg && <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{msg}</div>}

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {groups.map((mod) => {
                const items = permisos.filter((p) => p.modulo === mod);
                return (
                  <div key={mod} className="rounded-xl border border-slate-100 p-4">
                    <p className="text-sm font-semibold text-slate-900 capitalize mb-3">{mod}</p>
                    <div className="space-y-2">
                      {items.map((p) => (
                        <label key={p.codigo} className="flex items-start gap-2 text-sm text-slate-700">
                          <input type="checkbox" name="perm" value={p.codigo} defaultChecked={role.permisos.includes(p.codigo)} className="mt-1 rounded border-slate-300 text-[#1f6feb] focus:ring-[#1f6feb]" />
                          <span>
                            <span className="font-medium text-slate-800">{p.codigo}</span>
                            <span className="block text-xs text-slate-500">{p.descripcion}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
