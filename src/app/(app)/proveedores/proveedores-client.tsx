"use client";

import { useState } from "react";
import { Plus, Pencil, Search } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createSupplier, updateSupplier } from "@/lib/actions/core";

type Prov = {
  id_proveedor: number; razon_social: string; rnc: string | null; contacto: string | null; telefono: string | null; email: string | null;
  direccion: string | null; terminos_pago: string | null; condicion_pago: string | null; tiempo_entrega_dias: number | null; notas: string | null; activo: boolean;
  productos: number; score: number | null;
};

function ProvForm({ initial, onClose }: { initial?: Partial<Prov>; onClose: () => void }) {
  const isEdit = !!initial?.id_proveedor;
  const action = async (fd: FormData) => { if (isEdit) await updateSupplier(fd); else await createSupplier(fd); onClose(); };
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_proveedor" value={initial!.id_proveedor} />}
      <div><label className="label">Razón social / Empresa</label><input name="razon_social" defaultValue={initial?.razon_social || ""} className="input" required /></div>
      <div><label className="label">RNC</label><input name="rnc" defaultValue={initial?.rnc || ""} className="input" /></div>
      <div><label className="label">Contacto</label><input name="contacto" defaultValue={initial?.contacto || ""} className="input" /></div>
      <div><label className="label">Teléfono</label><input name="telefono" defaultValue={initial?.telefono || ""} className="input" /></div>
      <div><label className="label">Correo</label><input name="email" type="email" defaultValue={initial?.email || ""} className="input" /></div>
      <div><label className="label">Tiempo de entrega (días)</label><input name="tiempo_entrega_dias" type="number" defaultValue={initial?.tiempo_entrega_dias ?? ""} className="input" /></div>
      <div><label className="label">Condición de pago</label><input name="condicion_pago" defaultValue={initial?.condicion_pago || ""} className="input" placeholder="Contado / 30 días" /></div>
      <div><label className="label">Términos de pago</label><input name="terminos_pago" defaultValue={initial?.terminos_pago || ""} className="input" /></div>
      <div className="md:col-span-2"><label className="label">Dirección</label><input name="direccion" defaultValue={initial?.direccion || ""} className="input" /></div>
      <div><label className="label">Estado</label><select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input"><option value="true">Activo</option><option value="false">Inactivo</option></select></div>
      <div className="md:col-span-2"><label className="label">Notas</label><textarea name="notas" defaultValue={initial?.notas || ""} className="input min-h-[80px]" /></div>
      <div className="md:col-span-2 flex justify-end gap-3"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button><button type="submit" className="btn btn-primary">{isEdit ? "Guardar cambios" : "Crear proveedor"}</button></div>
    </form>
  );
}

export function ProveedoresClient({ proveedores }: { proveedores: Prov[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Prov | null>(null);
  const [q, setQ] = useState("");
  const filtered = proveedores.filter((p) => { const t=q.toLowerCase(); return !t || p.razon_social.toLowerCase().includes(t) || (p.rnc||"").toLowerCase().includes(t) || (p.contacto||"").toLowerCase().includes(t); });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Proveedores</h1>
          <p className="mt-2 text-sm text-slate-500">Registro y evaluación de proveedores.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus size={16} /> Nuevo proveedor</button>
      </div>
      <div className="card p-4"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Buscar proveedor, RNC o contacto..." value={q} onChange={(e)=>setQ(e.target.value)} /></div></div>
      <div className="card overflow-hidden"><div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-slate-50/70"><tr><th className="th">Proveedor</th><th className="th">Contacto</th><th className="th">Condición</th><th className="th">Productos</th><th className="th">Puntaje</th><th className="th">Estado</th><th className="th">Acción</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id_proveedor} className="hover:bg-slate-50/60">
                <td className="td"><p className="font-medium text-slate-900">{p.razon_social}</p><p className="text-xs text-slate-500">{p.rnc || "Sin RNC"}</p></td>
                <td className="td"><p>{p.contacto || "—"}</p><p className="text-xs text-slate-500">{p.telefono || p.email || ""}</p></td>
                <td className="td">{p.condicion_pago || p.terminos_pago || "—"}</td>
                <td className="td">{p.productos}</td>
                <td className="td">{p.score != null ? <span className="font-semibold text-slate-900">{p.score.toFixed(2)}</span> : <span className="text-slate-400">—</span>}</td>
                <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                <td className="td"><button className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]" onClick={() => { setEditing(p); setOpen(true); }}><Pencil size={14}/> Editar</button></td>
              </tr>
            ))}
            {filtered.length===0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={7}>No hay proveedores.</td></tr>}
          </tbody>
        </table>
      </div></div>
      <ModalShell open={open} title={editing ? "Editar proveedor" : "Nuevo proveedor"} subtitle="Datos del proveedor." onClose={()=>setOpen(false)} maxWidth="max-w-4xl">
        <ProvForm initial={editing || undefined} onClose={()=>setOpen(false)} />
      </ModalShell>
    </div>
  );
}
