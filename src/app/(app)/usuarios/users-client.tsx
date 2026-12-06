"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { createUser, toggleUser } from "@/lib/actions/core";

type Rol = { id_rol: number; nombre: string };

export function CreateUserModal({ roles }: { roles: Rol[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Nuevo usuario</button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/45" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="text-lg font-semibold text-slate-900">Nuevo usuario</h3>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form action={async (fd) => { await createUser(fd); setOpen(false); }} className="p-5 grid gap-4 md:grid-cols-2">
              <div><label className="label">Nombre</label><input name="nombre" className="input" required /></div>
              <div><label className="label">Apellido</label><input name="apellido" className="input" required /></div>
              <div><label className="label">Usuario</label><input name="username" className="input" required /></div>
              <div><label className="label">Correo</label><input name="email" type="email" className="input" /></div>
              <div><label className="label">Contraseña</label><input name="password" type="password" className="input" defaultValue="Azura123!" required /></div>
              <div>
                <label className="label">Rol</label>
                <select name="id_rol" className="input" required>
                  {roles.map((r) => <option key={r.id_rol} value={r.id_rol}>{r.nombre}</option>)}
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar usuario</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function ToggleUserButton({ id, activo }: { id: number; activo: boolean }) {
  return (
    <form action={toggleUser}>
      <input type="hidden" name="id_usuario" value={id} />
      <button className={`text-sm font-medium ${activo ? "text-rose-600 hover:text-rose-700" : "text-emerald-600 hover:text-emerald-700"}`} type="submit">
        {activo ? "Desactivar" : "Activar"}
      </button>
    </form>
  );
}
