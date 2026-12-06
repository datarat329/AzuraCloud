"use client";

import { Printer } from "lucide-react";

type Props = {
  numero: string;
  fecha: string;
  proveedor: string;
  rnc: string | null;
  contacto: string | null;
  estado: string;
  empresa: string;
  lineas: { producto: string; cantidad: number }[];
};

export function PrintReceptionDocButton({ doc }: { doc: Props }) {
  const print = () => {
    const rows = doc.lineas.map(l => `<tr><td>${l.producto}</td><td>${l.cantidad}</td><td></td><td></td></tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Recepción ${doc.numero}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#111;max-width:900px;margin:0 auto}
      h1{font-size:20px;margin:0}.muted{color:#555;font-size:12px}.row{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
      .box{border:1px solid #ddd;border-radius:8px;padding:12px;margin-top:14px}
      table{width:100%;border-collapse:collapse;margin-top:12px}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left;font-size:12px}th{background:#f7f7f7}
      .signs{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:50px}.sign{border-top:1px solid #333;padding-top:6px;font-size:12px;color:#444;text-align:center}</style></head><body>
      <div class="row"><div><h1>${doc.empresa}</h1><div class="muted">Comprobante de recepción de mercancía</div></div>
      <div style="text-align:right"><div><strong>${doc.numero}</strong></div><div class="muted">Fecha: ${doc.fecha}</div><div class="muted">Estado: ${doc.estado}</div></div></div>
      <div class="box"><strong>Proveedor:</strong> ${doc.proveedor}<br/><span class="muted">RNC: ${doc.rnc || "—"} · Contacto: ${doc.contacto || "—"}</span></div>
      <div class="box"><table><thead><tr><th>Producto</th><th>Cantidad pedida</th><th>Cantidad recibida</th><th>Lote / observación</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="box muted">Comprobante para el proveedor. Verificar cantidades y condición de la mercancía al momento de la entrega.</div>
      <div class="signs"><div class="sign">Recibido por (almacén)</div><div class="sign">Entregado por (proveedor)</div></div>
      <script>window.print();</script></body></html>`;
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) return; w.document.write(html); w.document.close();
  };
  return <button type="button" onClick={print} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"><Printer size={14}/> Imprimir</button>;
}
