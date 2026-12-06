"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, ShoppingCart, CheckCircle2 } from "lucide-react";
import { createSale } from "@/lib/actions/core";
import { EntityPickerModal } from "@/components/entity-picker-modal";

type Cliente = { id: number; nombre: string; rnc: string; telefono: string };
type Producto = { id: number; codigo: string; nombre: string; precio: number; existencia: number };

type Line = { id_producto: number; codigo: string; nombre: string; cantidad: number; precio: number; descuento: number };

export function VentaPos({ clientes, productos, almacenes }: { clientes: Cliente[]; productos: Producto[]; almacenes: { id: number; nombre: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [openCliente, setOpenCliente] = useState(false);
  const [openProd, setOpenProd] = useState(false);
  const [almacenId, setAlmacenId] = useState<number>(almacenes[0]?.id || 1);
  const [lines, setLines] = useState<Line[]>([]);
  const [metodo, setMetodo] = useState("Efectivo");
  const [comprobante, setComprobante] = useState("Consumidor Final");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return productos.slice(0, 12);
    return productos.filter((p) => p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t)).slice(0, 12);
  }, [q, productos]);

  const addProduct = (p: Producto) => {
    setLines((prev) => {
      const ex = prev.find((l) => l.id_producto === p.id);
      if (ex) return prev.map((l) => l.id_producto === p.id ? { ...l, cantidad: l.cantidad + 1 } : l);
      return [...prev, { id_producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: 1, precio: p.precio, descuento: 0 }];
    });
  };

  const update = (id: number, patch: Partial<Line>) => setLines((prev) => prev.map((l) => l.id_producto === id ? { ...l, ...patch } : l));
  const remove = (id: number) => setLines((prev) => prev.filter((l) => l.id_producto !== id));

  const subtotal = lines.reduce((a, l) => a + l.cantidad * l.precio - l.descuento, 0);
  const itbis = subtotal * 0.18;
  const total = subtotal + itbis;

  const submit = () => {
    setMsg(null);
    if (!cliente) { setMsg({ type: "err", text: "Selecciona un cliente." }); return; }
    if (lines.length === 0) { setMsg({ type: "err", text: "Agrega al menos un producto." }); return; }
    start(async () => {
      try {
        // create one sale per line (current backend supports single-line sale) - sequential
        for (const l of lines) {
          const fd = new FormData();
          fd.set("id_cliente", String(cliente.id));
          fd.set("id_producto", String(l.id_producto));
          fd.set("cantidad", String(l.cantidad));
          fd.set("precio_unitario", String(l.precio));
          fd.set("id_almacen", String(almacenId));
          fd.set("observaciones", `POS ${comprobante} · Pago: ${metodo} · Desc: RD$ ${l.descuento.toFixed(2)}`);
          await createSale(fd);
        }
        setMsg({ type: "ok", text: `Venta registrada correctamente. Total: RD$ ${total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}` });
        setLines([]);
        router.refresh();
      } catch (e: unknown) {
        setMsg({ type: "err", text: e instanceof Error ? e.message : "Error al registrar la venta" });
      }
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">Productos</h2>
          <button className="btn btn-secondary" onClick={() => setOpenProd(true)}><Search size={16} /> Buscar en catálogo</button>
        </div>
        <div className="mt-4 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Buscar por nombre o código..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => addProduct(p)} className="rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-[#1f6feb]/40 hover:bg-[#1f6feb]/[0.02]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-slate-900">{p.nombre}</p>
                  <p className="text-xs text-slate-500">{p.codigo} · Stock: {p.existencia}</p>
                </div>
                <span className="text-sm font-semibold text-[#1f6feb]">RD$ {p.precio.toLocaleString("es-DO")}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} className="text-[#1f6feb]" />
          <h2 className="text-base font-semibold text-slate-900">Carrito / Facturación</h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Cliente</label>
            <div className="flex gap-2">
              <input className="input flex-1" readOnly value={cliente ? cliente.nombre : ""} placeholder="Seleccionar cliente" />
              <button type="button" className="btn btn-secondary" onClick={() => setOpenCliente(true)}>Seleccionar</button>
            </div>
          </div>
          <div>
            <label className="label">Almacén</label>
            <select className="input" value={almacenId} onChange={(e) => setAlmacenId(Number(e.target.value))}>
              {almacenes.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tipo de comprobante</label>
            <select className="input" value={comprobante} onChange={(e) => setComprobante(e.target.value)}>
              <option>Consumidor Final</option>
              <option>Factura con Valor Fiscal</option>
              <option>Cotización</option>
            </select>
          </div>
          <div>
            <label className="label">Método de pago</label>
            <select className="input" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              <option>Efectivo</option>
              <option>Tarjeta</option>
              <option>Transferencia</option>
              <option>Mixto</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Cant.</th>
                <th className="th">Precio</th>
                <th className="th">Desc.</th>
                <th className="th">Subtotal</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((l) => (
                <tr key={l.id_producto}>
                  <td className="td"><p className="font-medium text-slate-900">{l.nombre}</p><p className="text-xs text-slate-500">{l.codigo}</p></td>
                  <td className="td"><input type="number" min={1} className="input w-20 py-1.5" value={l.cantidad} onChange={(e) => update(l.id_producto, { cantidad: Number(e.target.value) })} /></td>
                  <td className="td"><input type="number" min={0} step="0.01" className="input w-28 py-1.5" value={l.precio} onChange={(e) => update(l.id_producto, { precio: Number(e.target.value) })} /></td>
                  <td className="td"><input type="number" min={0} step="0.01" className="input w-24 py-1.5" value={l.descuento} onChange={(e) => update(l.id_producto, { descuento: Number(e.target.value) })} /></td>
                  <td className="td font-medium text-slate-900">RD$ {(l.cantidad * l.precio - l.descuento).toLocaleString("es-DO", { minimumFractionDigits: 2 })}</td>
                  <td className="td"><button onClick={() => remove(l.id_producto)} className="text-rose-600 hover:text-rose-700 p-1"><Trash2 size={16} /></button></td>
                </tr>
              ))}
              {lines.length === 0 && <tr><td className="td py-8 text-center text-slate-500" colSpan={6}>Agrega productos al carrito.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium text-slate-900">RD$ {subtotal.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">ITBIS (18%)</span><span className="font-medium text-slate-900">RD$ {itbis.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</span></div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base"><span className="font-semibold text-slate-900">Total</span><span className="font-semibold text-slate-900">RD$ {total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</span></div>
        </div>

        {msg && (
          <div className={`mt-4 rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${msg.type === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
            {msg.type === "ok" && <CheckCircle2 size={16} />} {msg.text}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={submit} disabled={pending || lines.length === 0}>{pending ? "Procesando..." : "Cobrar / Facturar"}</button>
          <button className="btn btn-secondary" onClick={() => { setLines([]); setMsg(null); }}>Limpiar venta</button>
        </div>
        <p className="mt-3 text-xs text-slate-500">Al facturar se descuenta inventario, se registra movimiento de salida y se calcula ITBIS.</p>
      </section>

      <EntityPickerModal
        open={openCliente}
        title="Seleccionar cliente"
        rows={clientes.map((c) => ({ ...c, id: c.id }))}
        columns={[
          { key: "nombre", label: "Cliente" },
          { key: "rnc", label: "RNC" },
          { key: "telefono", label: "Teléfono" },
        ]}
        searchKeys={["nombre", "rnc", "telefono"]}
        onClose={() => setOpenCliente(false)}
        onSelect={(row) => setCliente({ id: row.id as number, nombre: String(row.nombre), rnc: String(row.rnc), telefono: String(row.telefono) })}
        createHref="/clientes"
        createLabel="Crear cliente"
      />

      <EntityPickerModal
        open={openProd}
        title="Seleccionar producto"
        rows={productos.map((p) => ({ ...p, precioLabel: `RD$ ${p.precio.toLocaleString("es-DO")}`, existenciaLabel: String(p.existencia) }))}
        columns={[
          { key: "codigo", label: "Código" },
          { key: "nombre", label: "Nombre" },
          { key: "precioLabel", label: "Precio" },
          { key: "existenciaLabel", label: "Stock" },
        ]}
        searchKeys={["codigo", "nombre"]}
        onClose={() => setOpenProd(false)}
        onSelect={(row) => addProduct({ id: row.id as number, codigo: String(row.codigo), nombre: String(row.nombre), precio: Number(row.precio), existencia: Number(row.existencia) })}
        createHref="/productos"
        createLabel="Crear producto"
      />
    </div>
  );
}
