"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, ShoppingCart, CheckCircle2, Printer, X } from "lucide-react";
import { createSale } from "@/lib/actions/core";
import { EntityPickerModal } from "@/components/entity-picker-modal";

type Cliente = { id: number; nombre: string; rnc: string; telefono: string };
type Producto = { id: number; codigo: string; nombre: string; precio: number; existencia: number; impuesto: number };

type Line = { id_producto: number; codigo: string; nombre: string; cantidad: number; precio: number; precioOriginal: number; descuento: number };

type SaleResult = { numero: string; ncf: string | null; total: number; estado: string; cambio: number; metodo: string; comprobante: string; cliente: string; items: { nombre: string; cantidad: number; precio: number; descuento: number }[]; subtotal: number; itbis: number };

export function VentaPos({ clientes, productos, almacenes, itbisDefault = 18 }: { clientes: Cliente[]; productos: Producto[]; almacenes: { id: number; nombre: string }[]; itbisDefault?: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [openCliente, setOpenCliente] = useState(false);
  const [openProd, setOpenProd] = useState(false);
  const [almacenId, setAlmacenId] = useState<number>(almacenes[0]?.id || 1);
  const [lines, setLines] = useState<Line[]>([]);
  const [metodo, setMetodo] = useState("EFECTIVO");
  const [comprobante, setComprobante] = useState("CONSUMIDOR_FINAL");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [q, setQ] = useState("");
  const [montoRecibido, setMontoRecibido] = useState<number>(0);
  const [split, setSplit] = useState({ efectivo: 0, tarjeta: 0, transferencia: 0 });
  const [receipt, setReceipt] = useState<SaleResult | null>(null);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return productos.slice(0, 12);
    return productos.filter((p) => p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t)).slice(0, 12);
  }, [q, productos]);

  const addProduct = (p: Producto) => {
    setLines((prev) => {
      const ex = prev.find((l) => l.id_producto === p.id);
      if (ex) return prev.map((l) => l.id_producto === p.id ? { ...l, cantidad: l.cantidad + 1 } : l);
      return [...prev, { id_producto: p.id, codigo: p.codigo, nombre: p.nombre, cantidad: 1, precio: p.precio, precioOriginal: p.precio, descuento: 0 }];
    });
  };

  const update = (id: number, patch: Partial<Line>) => setLines((prev) => prev.map((l) => l.id_producto === id ? { ...l, ...patch } : l));
  const remove = (id: number) => setLines((prev) => prev.filter((l) => l.id_producto !== id));

  const subtotal = lines.reduce((a, l) => a + l.cantidad * l.precio - l.descuento, 0);
  const itbis = subtotal * (itbisDefault / 100);
  const total = subtotal + itbis;
  const cambio = metodo === "EFECTIVO" ? Math.max(montoRecibido - total, 0) : 0;
  const splitTotal = split.efectivo + split.tarjeta + split.transferencia;

  const doSubmit = (asQuote: boolean) => {
    setMsg(null);
    if (!cliente) { setMsg({ type: "err", text: "Selecciona un cliente." }); return; }
    if (lines.length === 0) { setMsg({ type: "err", text: "Agrega al menos un producto." }); return; }
    if (!asQuote && metodo === "MIXTO" && Math.abs(splitTotal - total) > 0.5) { setMsg({ type: "err", text: `El pago mixto (RD$ ${splitTotal.toFixed(2)}) debe igualar el total (RD$ ${total.toFixed(2)}).` }); return; }

    start(async () => {
      try {
        let last: { numero?: string; ncf?: string | null } | null = null;
        for (const l of lines) {
          const fd = new FormData();
          fd.set("id_cliente", String(cliente.id));
          fd.set("id_producto", String(l.id_producto));
          fd.set("cantidad", String(l.cantidad));
          fd.set("precio_unitario", String(l.precio));
          fd.set("precio_original", String(l.precioOriginal));
          fd.set("descuento", String(l.descuento));
          fd.set("id_almacen", String(almacenId));
          fd.set("tipo_comprobante", asQuote ? "COTIZACION" : comprobante);
          fd.set("metodo_pago", metodo);
          fd.set("monto_recibido", String(metodo === "EFECTIVO" ? montoRecibido : total));
          if (metodo === "MIXTO") fd.set("pago_detalle", JSON.stringify(split));
          fd.set("observaciones", `POS ${asQuote ? "COTIZACION" : comprobante} · Pago: ${metodo}${Math.abs(l.precio - l.precioOriginal) > 0.001 ? " · Precio modificado" : ""}`);
          if (Math.abs(l.precio - l.precioOriginal) > 0.001) fd.set("motivo_cambio_precio", "Ajuste manual en POS");
          last = await createSale(fd);
        }
        setReceipt({
          numero: last?.numero || "—",
          ncf: last?.ncf || null,
          total,
          estado: asQuote ? "COTIZACION" : "PAGADA",
          cambio,
          metodo,
          comprobante: asQuote ? "COTIZACION" : comprobante,
          cliente: cliente.nombre,
          items: lines.map(l => ({ nombre: l.nombre, cantidad: l.cantidad, precio: l.precio, descuento: l.descuento })),
          subtotal,
          itbis,
        });
        setMsg({ type: "ok", text: asQuote ? "Cotización guardada correctamente." : "Venta facturada correctamente." });
        setLines([]);
        setMontoRecibido(0);
        setSplit({ efectivo: 0, tarjeta: 0, transferencia: 0 });
        router.refresh();
      } catch (e: unknown) {
        setMsg({ type: "err", text: e instanceof Error ? e.message : "Error al registrar la venta" });
      }
    });
  };

  const printReceipt = () => {
    if (!receipt) return;
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${receipt.numero}</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;color:#111}h1{font-size:20px;margin:0} .muted{color:#555;font-size:12px} table{width:100%;border-collapse:collapse;margin-top:16px} td,th{padding:6px;border-bottom:1px solid #ddd;text-align:left;font-size:12px} .totals{margin-top:16px;width:260px;margin-left:auto} .totals div{display:flex;justify-content:space-between;padding:4px 0;font-size:13px} .total{font-weight:700;font-size:16px;border-top:1px solid #333;padding-top:6px}</style>
      </head><body>
      <h1>AzuraCloud</h1><div class="muted">Comprobante de venta</div>
      <p><strong>${receipt.comprobante}</strong><br/>No: ${receipt.numero}${receipt.ncf ? `<br/>NCF: ${receipt.ncf}` : ""}<br/>Cliente: ${receipt.cliente}<br/>Fecha: ${new Date().toLocaleString("es-DO")}</p>
      <table><thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Desc.</th><th>Importe</th></tr></thead><tbody>
      ${receipt.items.map(i=>`<tr><td>${i.nombre}</td><td>${i.cantidad}</td><td>RD$ ${i.precio.toFixed(2)}</td><td>RD$ ${i.descuento.toFixed(2)}</td><td>RD$ ${(i.cantidad*i.precio-i.descuento).toFixed(2)}</td></tr>`).join("")}
      </tbody></table>
      <div class="totals"><div><span>Subtotal</span><span>RD$ ${receipt.subtotal.toFixed(2)}</span></div><div><span>ITBIS</span><span>RD$ ${receipt.itbis.toFixed(2)}</span></div><div class="total"><span>Total</span><span>RD$ ${receipt.total.toFixed(2)}</span></div><div><span>Método</span><span>${receipt.metodo}</span></div>${receipt.cambio>0?`<div><span>Cambio</span><span>RD$ ${receipt.cambio.toFixed(2)}</span></div>`:""}</div>
      <p class="muted" style="margin-top:24px">Gracias por su compra.</p>
      <script>window.print();</script></body></html>`;
    const w = window.open("", "_blank", "width=800,height=700");
    if (w) { w.document.write(html); w.document.close(); }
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
              <option value="CONSUMIDOR_FINAL">Consumidor Final</option>
              <option value="VALOR_FISCAL">Factura con Valor Fiscal (NCF)</option>
            </select>
          </div>
          <div>
            <label className="label">Método de pago</label>
            <select className="input" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="MIXTO">Mixto</option>
            </select>
          </div>
        </div>

        {metodo === "MIXTO" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div><label className="label">Efectivo</label><input type="number" min={0} className="input" value={split.efectivo} onChange={(e)=>setSplit(s=>({...s,efectivo:Number(e.target.value)}))} /></div>
            <div><label className="label">Tarjeta</label><input type="number" min={0} className="input" value={split.tarjeta} onChange={(e)=>setSplit(s=>({...s,tarjeta:Number(e.target.value)}))} /></div>
            <div><label className="label">Transferencia</label><input type="number" min={0} className="input" value={split.transferencia} onChange={(e)=>setSplit(s=>({...s,transferencia:Number(e.target.value)}))} /></div>
            <p className="sm:col-span-3 text-xs text-slate-500">Suma: RD$ {splitTotal.toFixed(2)} / Total: RD$ {total.toFixed(2)}</p>
          </div>
        )}
        {metodo === "EFECTIVO" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><label className="label">Monto recibido</label><input type="number" min={0} className="input" value={montoRecibido} onChange={(e)=>setMontoRecibido(Number(e.target.value))} /></div>
            <div className="flex items-end"><p className="text-sm text-slate-600">Cambio: <span className="font-semibold text-slate-900">RD$ {cambio.toFixed(2)}</span></p></div>
          </div>
        )}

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
                  <td className="td"><p className="font-medium text-slate-900">{l.nombre}</p><p className="text-xs text-slate-500">{l.codigo}{l.precio !== l.precioOriginal ? " · precio modificado" : ""}</p></td>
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
          <div className="flex justify-between"><span className="text-slate-500">ITBIS ({itbisDefault}%)</span><span className="font-medium text-slate-900">RD$ {itbis.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</span></div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base"><span className="font-semibold text-slate-900">Total</span><span className="font-semibold text-slate-900">RD$ {total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</span></div>
        </div>

        {msg && (
          <div className={`mt-4 rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${msg.type === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
            {msg.type === "ok" && <CheckCircle2 size={16} />} {msg.text}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={() => doSubmit(false)} disabled={pending || lines.length === 0}>{pending ? "Procesando..." : "Cobrar / Facturar"}</button>
          <button className="btn btn-secondary" onClick={() => doSubmit(true)} disabled={pending || lines.length === 0}>Guardar como cotización</button>
          <button className="btn btn-secondary" onClick={() => { setLines([]); setMsg(null); }}>Limpiar</button>
        </div>
        {/* <p className="mt-3 text-xs text-slate-500">Al facturar se descuenta inventario, se genera NCF/secuencia y se registra la venta. Las cotizaciones no afectan inventario.</p> */}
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
        onSelect={(row) => addProduct({ id: row.id as number, codigo: String(row.codigo), nombre: String(row.nombre), precio: Number(row.precio), existencia: Number(row.existencia), impuesto: 18 })}
        createHref="/productos"
        createLabel="Crear producto"
      />

      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/45" onClick={() => setReceipt(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-700"><CheckCircle2 size={20} /><h3 className="text-lg font-semibold">Venta registrada</h3></div>
                <p className="mt-1 text-sm text-slate-500">{receipt.numero}{receipt.ncf ? ` · NCF: ${receipt.ncf}` : ""}</p>
              </div>
              <button onClick={() => setReceipt(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Cliente</span><span className="font-medium text-slate-900">{receipt.cliente}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Estado</span><span className="font-medium text-slate-900">{receipt.estado}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Método</span><span className="font-medium text-slate-900">{receipt.metodo}</span></div>
              <div className="flex justify-between text-base border-t border-slate-100 pt-2"><span className="font-semibold">Total</span><span className="font-semibold">RD$ {receipt.total.toFixed(2)}</span></div>
              {receipt.cambio > 0 && <div className="flex justify-between"><span className="text-slate-500">Cambio</span><span className="font-medium text-slate-900">RD$ {receipt.cambio.toFixed(2)}</span></div>}
            </div>
            <div className="mt-5 flex gap-3 justify-end">
              <button className="btn btn-secondary" onClick={() => setReceipt(null)}>Cerrar</button>
              <button className="btn btn-primary" onClick={printReceipt}><Printer size={16} /> Imprimir / PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
