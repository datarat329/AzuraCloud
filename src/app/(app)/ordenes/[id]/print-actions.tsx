"use client";

import { Printer } from "lucide-react";

type Line = { producto: string; cantidad: number; precio: number; subtotal: number };
type OrderDoc = {
  numero: string;
  fecha: string;
  proveedor: string;
  rnc: string | null;
  contacto: string | null;
  estado: string;
  total: number;
  creadoPor: string;
  aprobadoPor: string | null;
  lineas: Line[];
  empresa?: string;
};

function openPrint(html: string) {
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) return;
  w.document.write(html);
  w.document.close();
}

function baseStyles() {
  return `body{font-family:Arial,sans-serif;padding:28px;color:#111;max-width:900px;margin:0 auto}
  h1{font-size:20px;margin:0} h2{font-size:14px;margin:0 0 8px 0}
  .muted{color:#555;font-size:12px} .row{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .box{border:1px solid #ddd;border-radius:8px;padding:12px;margin-top:14px}
  table{width:100%;border-collapse:collapse;margin-top:12px} td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left;font-size:12px;vertical-align:top}
  th{background:#f7f7f7} .totals{margin-top:14px;width:280px;margin-left:auto}
  .totals div{display:flex;justify-content:space-between;padding:4px 0;font-size:13px} .total{font-weight:700;font-size:16px;border-top:1px solid #333;padding-top:6px}
  .signs{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:50px}
  .sign{border-top:1px solid #333;padding-top:6px;font-size:12px;color:#444;text-align:center}
  @media print{body{padding:0}}`;
}

export function PrintOrderButton({ order }: { order: OrderDoc }) {
  const print = () => {
    const rows = order.lineas.map(l => `<tr><td>${l.producto}</td><td>${l.cantidad}</td><td>RD$ ${l.precio.toFixed(2)}</td><td>RD$ ${l.subtotal.toFixed(2)}</td></tr>`).join("");
    openPrint(`<!doctype html><html><head><meta charset="utf-8"/><title>Orden ${order.numero}</title><style>${baseStyles()}</style></head><body>
      <div class="row"><div><h1>${order.empresa || "AzuraCloud"}</h1><div class="muted">Orden de compra</div></div>
      <div style="text-align:right"><div><strong>${order.numero}</strong></div><div class="muted">Fecha: ${order.fecha}</div><div class="muted">Estado: ${order.estado}</div></div></div>
      <div class="box"><h2>Proveedor</h2><div><strong>${order.proveedor}</strong></div><div class="muted">RNC: ${order.rnc || "—"} · Contacto: ${order.contacto || "—"}</div></div>
      <div class="box"><h2>Detalle de productos</h2>
      <table><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unit.</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="totals"><div class="total"><span>Total</span><span>RD$ ${order.total.toFixed(2)}</span></div></div></div>
      <div class="box muted">Creada por: ${order.creadoPor}${order.aprobadoPor ? ` · Aprobada por: ${order.aprobadoPor}` : ""}</div>
      <div class="signs"><div class="sign">Firma autorizado (empresa)</div><div class="sign">Firma / sello proveedor</div></div>
      <script>window.print();</script></body></html>`);
  };
  return <button type="button" className="btn btn-secondary" onClick={print}><Printer size={16} /> Imprimir orden</button>;
}

export function PrintReceptionButton({ order }: { order: OrderDoc }) {
  const print = () => {
    const rows = order.lineas.map(l => `<tr><td>${l.producto}</td><td>${l.cantidad}</td><td></td><td></td></tr>`).join("");
    openPrint(`<!doctype html><html><head><meta charset="utf-8"/><title>Recepción ${order.numero}</title><style>${baseStyles()}</style></head><body>
      <div class="row"><div><h1>${order.empresa || "AzuraCloud"}</h1><div class="muted">Comprobante de recepción de mercancía</div></div>
      <div style="text-align:right"><div><strong>${order.numero}</strong></div><div class="muted">Fecha emisión: ${order.fecha}</div><div class="muted">Estado orden: ${order.estado}</div></div></div>
      <div class="box"><h2>Proveedor</h2><div><strong>${order.proveedor}</strong></div><div class="muted">RNC: ${order.rnc || "—"} · Contacto: ${order.contacto || "—"}</div></div>
      <div class="box"><h2>Mercancía recibida</h2>
      <table><thead><tr><th>Producto</th><th>Cantidad pedida</th><th>Cantidad recibida</th><th>Lote / observación</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="box muted">Este comprobante certifica la recepción de mercancía asociada a la orden indicada. Verificar cantidades y condición antes de firmar.</div>
      <div class="signs"><div class="sign">Recibido por (almacén)</div><div class="sign">Entregado por (proveedor)</div></div>
      <script>window.print();</script></body></html>`);
  };
  return <button type="button" className="btn btn-secondary" onClick={print}><Printer size={16} /> Comprobante recepción</button>;
}
