"use client";

import { Printer } from "lucide-react";

type Invoice = {
  numero: string;
  ncf: string | null;
  cliente: string;
  fecha: string;
  estado: string;
  metodo: string;
  subtotal: number;
  itbis: number;
  total: number;
  items: { nombre: string; cantidad: number; precio: number; subtotal: number }[];
  empresa: string;
};

export function PrintInvoiceButton({ invoice }: { invoice: Invoice }) {
  const print = () => {
    const rows = invoice.items.map(i => `<tr><td>${i.nombre}</td><td>${i.cantidad}</td><td>RD$ ${i.precio.toFixed(2)}</td><td>RD$ ${i.subtotal.toFixed(2)}</td></tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${invoice.numero}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#111;max-width:900px;margin:0 auto}
      h1{font-size:20px;margin:0}.muted{color:#555;font-size:12px}.row{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
      .box{border:1px solid #ddd;border-radius:8px;padding:12px;margin-top:14px}
      table{width:100%;border-collapse:collapse;margin-top:12px}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left;font-size:12px}th{background:#f7f7f7}
      .totals{margin-top:14px;width:280px;margin-left:auto}.totals div{display:flex;justify-content:space-between;padding:4px 0;font-size:13px}.total{font-weight:700;font-size:16px;border-top:1px solid #333;padding-top:6px}
      .signs{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:50px}.sign{border-top:1px solid #333;padding-top:6px;font-size:12px;color:#444;text-align:center}</style></head><body>
      <div class="row"><div><h1>${invoice.empresa}</h1><div class="muted">Comprobante de factura / venta</div></div>
      <div style="text-align:right"><div><strong>${invoice.numero}</strong></div>${invoice.ncf ? `<div class="muted">NCF: ${invoice.ncf}</div>` : ""}<div class="muted">Fecha: ${invoice.fecha}</div><div class="muted">Estado: ${invoice.estado}</div></div></div>
      <div class="box"><strong>Cliente:</strong> ${invoice.cliente}<br/><span class="muted">Método de pago: ${invoice.metodo}</span></div>
      <div class="box"><table><thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="totals"><div><span>Subtotal</span><span>RD$ ${invoice.subtotal.toFixed(2)}</span></div><div><span>ITBIS</span><span>RD$ ${invoice.itbis.toFixed(2)}</span></div><div class="total"><span>Total</span><span>RD$ ${invoice.total.toFixed(2)}</span></div></div></div>
      <div class="signs"><div class="sign">Despachado por</div><div class="sign">Recibido por cliente</div></div>
      <script>window.print();</script></body></html>`;
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) return;
    w.document.write(html); w.document.close();
  };
  return <button type="button" onClick={print} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"><Printer size={14}/> Imprimir</button>;
}
