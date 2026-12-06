"use client";

import { useState } from "react";
import { Plus, Pencil, Search } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createClient, updateClient } from "@/lib/actions/core";

type Cliente = {
  id_cliente: number; rnc: string | null; razon_social: string; telefono: string | null; email: string | null; direccion: string | null; activo: boolean;
  tipo: string; cedula: string | null; whatsapp: string | null; ciudad: string | null; sector: string | null; fecha_nacimiento: string | null;
  limite_credito: number; balance: number; tipo_cliente: string; notas: string | null;
};

const empty: Partial<Cliente> = { tipo: "Persona", tipo_cliente: "Regular", activo: true, limite_credito: 0 };

function ClientForm({ initial, onClose }: { initial?: Partial<Cliente>; onClose: () => void }) {
  const isEdit = !!initial?.id_cliente;
  const action = async (fd: FormData) => { if (isEdit) await updateClient(fd); else await createClient(fd); onClose(); };
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_cliente" value={initial!.id_cliente} />}
      <div><label className="label">Nombre / Razón social</label><input name="razon_social" defaultValue={initial?.razon_social || ""} className="input" required /></div>
      <div><label className="label">Tipo</label><select name="tipo" defaultValue={initial?.tipo || "Persona"} className="input"><option>Persona</option><option>Empresa</option></select></div>
      <div><label className="label">RNC</label><input name="rnc" defaultValue={initial?.rnc || ""} className="input" /></div>
      <div><label className="label">Cédula</label><input name="cedula" defaultValue={initial?.cedula || ""} className="input" /></div>
      <div><label className="label">Teléfono</label><input name="telefono" defaultValue={initial?.telefono || ""} className="input" /></div>
      <div><label className="label">WhatsApp</label><input name="whatsapp" defaultValue={initial?.whatsapp || ""} className="input" /></div>
      <div><label className="label">Correo</label><input name="email" type="email" defaultValue={initial?.email || ""} className="input" /></div>
      <div><label className="label">Ciudad</label><input name="ciudad" defaultValue={initial?.ciudad || ""} className="input" /></div>
      <div><label className="label">Sector</label><input name="sector" defaultValue={initial?.sector || ""} className="input" /></div>
      <div><label className="label">Dirección</label><input name="direccion" defaultValue={initial?.direccion || ""} className="input" /></div>
      <div><label className="label">Fecha de nacimiento</label><input name="fecha_nacimiento" type="date" defaultValue={initial?.fecha_nacimiento || ""} className="input" /></div>
      <div><label className="label">Tipo de cliente</label><select name="tipo_cliente" defaultValue={initial?.tipo_cliente || "Regular"} className="input"><option>Regular</option><option>VIP</option><option>Mayorista</option></select></div>
      <div><label className="label">Límite de crédito</label><input name="limite_credito" type="number" step="0.01" defaultValue={initial?.limite_credito ?? 0} className="input" /></div>
      <div><label className="label">Estado</label><select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input"><option value="true">Activo</option><option value="false">Inactivo</option></select></div>
      <div className="md:col-span-2"><label className="label">Notas</label><textarea name="notas" defaultValue={initial?.notas || ""} className="input min-h-[80px]" /></div>
      <div className="md:col-span-2 flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn btn-primary">{isEdit ? "Guardar cambios" : "Crear cliente"}</button>
      </div>
    </form>
  );
}

export function ClientesClient({ clientes }: { clientes: Cliente[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Cliente | null>(null);
  const [q, setQ] = useState("");
  const filtered = clientes.filter((c) => {
    const t = q.toLowerCase();
    return !t || c.razon_social.toLowerCase().includes(t) || (c.rnc||"").toLowerCase().includes(t) || (c.telefono||"").toLowerCase().includes(t) || (c.cedula||"").toLowerCase().includes(t);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Ventas</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Clientes</h1>
          <p className="mt-2 text-sm text-slate-500">Registro de clientes para facturación y despacho.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus size={16} /> Nuevo cliente</button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Buscar por nombre, RNC, cédula o teléfono..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70"><tr><th className="th">Cliente</th><th className="th">Tipo</th><th className="th">RNC/Cédula</th><th className="th">Teléfono</th><th className="th">Ciudad</th><th className="th">Estado</th><th className="th">Acción</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id_cliente} className="hover:bg-slate-50/60">
                  <td className="td"><p className="font-medium text-slate-900">{c.razon_social}</p><p className="text-xs text-slate-500">{c.email || "—"}</p></td>
                  <td className="td">{c.tipo_cliente}</td>
                  <td className="td">{c.rnc || c.cedula || "—"}</td>
                  <td className="td">{c.telefono || c.whatsapp || "—"}</td>
                  <td className="td">{c.ciudad || "—"}</td>
                  <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${c.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{c.activo ? "Activo" : "Inactivo"}</span></td>
                  <td className="td"><button className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]" onClick={() => { setEditing(c); setOpen(true); }}><Pencil size={14} /> Editar</button></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={7}>No hay clientes.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <ModalShell open={open} title={editing ? "Editar cliente" : "Nuevo cliente"} subtitle="Completa los datos del cliente." onClose={() => setOpen(false)} maxWidth="max-w-4xl">
        <ClientForm initial={editing || empty} onClose={() => setOpen(false)} />
      </ModalShell>
    </div>
  );
}
