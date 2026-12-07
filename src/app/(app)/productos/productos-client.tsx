"use client";

import { useState } from "react";
import { Plus, Pencil, Search } from "lucide-react";
import { ModalShell } from "@/components/modal-shell";
import { createProduct, updateProduct } from "@/lib/actions/core";

type Categoria = { id_categoria: number; nombre: string };
type Proveedor = { id_proveedor: number; nombre: string };
type Producto = {
  id_producto: number; id_categoria: number; codigo: string; nombre: string; descripcion: string | null; unidad_medida: string;
  costo_estandar: number; precio_venta: number | null; codigo_barra: string | null; foto_url: string | null; impuesto_pct: number;
  ubicacion: string | null; es_perecedero: boolean; vida_util_dias: number | null; activo: boolean; categoria: string;
  id_proveedor_principal: number | null; proveedor_principal: string | null;
  punto_reorden: number; stock_seguridad: number; stock_maximo: number;
};

function ProductForm({ initial, categorias, proveedores, onClose }: { initial?: Partial<Producto>; categorias: Categoria[]; proveedores: Proveedor[]; onClose: () => void }) {
  const isEdit = !!initial?.id_producto;
  const action = async (fd: FormData) => { if (isEdit) await updateProduct(fd); else await createProduct(fd); onClose(); };
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {isEdit && <input type="hidden" name="id_producto" value={initial!.id_producto} />}
      <div><label className="label">Código / SKU</label><input name="codigo" defaultValue={initial?.codigo || ""} className="input" required /></div>
      <div><label className="label">Código de barras</label><input name="codigo_barra" defaultValue={initial?.codigo_barra || ""} className="input" /></div>
      <div className="md:col-span-2"><label className="label">Nombre</label><input name="nombre" defaultValue={initial?.nombre || ""} className="input" required /></div>
      <div><label className="label">Categoría</label><select name="id_categoria" defaultValue={initial?.id_categoria || categorias[0]?.id_categoria} className="input">{categorias.map(c=><option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}</select></div>
      <div><label className="label">Unidad de medida</label><input name="unidad_medida" defaultValue={initial?.unidad_medida || "Unidad"} className="input" /></div>
      <div><label className="label">Costo estándar</label><input name="costo_estandar" type="number" step="0.01" defaultValue={initial?.costo_estandar ?? 0} className="input" /></div>
      <div><label className="label">Precio de venta</label><input name="precio_venta" type="number" step="0.01" defaultValue={initial?.precio_venta ?? ""} className="input" /></div>
      <div><label className="label">ITBIS / Impuesto (%)</label><input name="impuesto_pct" type="number" step="0.01" defaultValue={initial?.impuesto_pct ?? 18} className="input" /></div>
      <div><label className="label">Ubicación en almacén</label><input name="ubicacion" defaultValue={initial?.ubicacion || ""} className="input" /></div>
      <div><label className="label">Vida útil (días)</label><input name="vida_util_dias" type="number" defaultValue={initial?.vida_util_dias ?? ""} className="input" /></div>
      <div><label className="label">Estado</label><select name="activo" defaultValue={initial?.activo === false ? "false" : "true"} className="input"><option value="true">Activo</option><option value="false">Inactivo</option></select></div>
      <div><label className="label">Proveedor principal</label><select name="id_proveedor_principal" defaultValue={initial?.id_proveedor_principal ?? 0} className="input"><option value={0}>Sin proveedor principal</option>{proveedores.map((p)=><option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre}</option>)}</select></div>
      <div><label className="label">URL de foto</label><input name="foto_url" defaultValue={initial?.foto_url || ""} className="input" placeholder="https://..." /></div>
      <div className="md:col-span-2"><label className="label">Descripción</label><textarea name="descripcion" defaultValue={initial?.descripcion || ""} className="input min-h-[80px]" /></div>
      <div className="md:col-span-2 border-t border-slate-100 pt-4">
        <p className="text-sm font-semibold text-slate-900">Parámetros de inventario</p>
        <p className="mt-1 text-xs text-slate-500">Se aplican al almacén principal de Isneli y alimentan las alertas de reabastecimiento.</p>
      </div>
      <div><label className="label">Punto de reorden</label><input name="punto_reorden" type="number" min={0} step="0.01" defaultValue={initial?.punto_reorden ?? 0} className="input" /></div>
      <div><label className="label">Stock de seguridad</label><input name="stock_seguridad" type="number" min={0} step="0.01" defaultValue={initial?.stock_seguridad ?? 0} className="input" /></div>
      <div><label className="label">Stock máximo</label><input name="stock_maximo" type="number" min={0} step="0.01" defaultValue={initial?.stock_maximo ?? 0} className="input" /></div>
      <div className="flex items-center gap-2 self-end pb-2"><label className="inline-flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" name="es_perecedero" defaultChecked={!!initial?.es_perecedero} /> Perecedero</label></div>
      <div className="md:col-span-2 flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn btn-primary">{isEdit ? "Guardar cambios" : "Crear producto"}</button>
      </div>
    </form>
  );
}

export function ProductosClient({ productos, categorias, proveedores }: { productos: Producto[]; categorias: Categoria[]; proveedores: Proveedor[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Producto | null>(null);
  const [q, setQ] = useState("");
  const filtered = productos.filter((p) => { const t=q.toLowerCase(); return !t || p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t) || (p.codigo_barra||"").toLowerCase().includes(t); });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Catálogo</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Productos</h1>
          <p className="mt-2 text-sm text-slate-500">Gestión del catálogo de productos y parámetros de inventario.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus size={16} /> Nuevo producto</button>
      </div>
      <div className="card p-4"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Buscar por nombre, código o código de barras..." value={q} onChange={(e)=>setQ(e.target.value)} /></div></div>
      <div className="card overflow-hidden"><div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-slate-50/70"><tr><th className="th">Producto</th><th className="th">Categoría</th><th className="th">Proveedor principal</th><th className="th">Costo</th><th className="th">Pto. reorden</th><th className="th">Estado</th><th className="th">Acción</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id_producto} className="hover:bg-slate-50/60">
                <td className="td"><p className="font-medium text-slate-900">{p.nombre}</p><p className="text-xs text-slate-500">{p.codigo}{p.codigo_barra ? ` · ${p.codigo_barra}` : ""}</p></td>
                <td className="td">{p.categoria}</td>
                <td className="td">{p.proveedor_principal || <span className="text-slate-400">Sin asignar</span>}</td>
                <td className="td">RD$ {p.costo_estandar.toLocaleString("es-DO")}</td>
                <td className="td">{p.punto_reorden}</td>
                <td className="td"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                <td className="td"><button className="inline-flex items-center gap-1 text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]" onClick={() => { setEditing(p); setOpen(true); }}><Pencil size={14}/> Editar</button></td>
              </tr>
            ))}
            {filtered.length===0 && <tr><td className="td py-10 text-center text-slate-500" colSpan={7}>No hay productos.</td></tr>}
          </tbody>
        </table>
      </div></div>
      <ModalShell open={open} title={editing ? "Editar producto" : "Nuevo producto"} subtitle="Datos del producto. Usa el modal para crear o editar sin salir de la lista." onClose={()=>setOpen(false)} maxWidth="max-w-4xl">
        <ProductForm initial={editing || undefined} categorias={categorias} proveedores={proveedores} onClose={()=>setOpen(false)} />
      </ModalShell>
    </div>
  );
}
