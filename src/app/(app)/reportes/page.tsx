import Link from "next/link";
import { ShoppingCart, Package, ReceiptText, Users, ArrowRight } from "lucide-react";

const reports = [
  { href: "/reportes/compras", title: "Reporte de compras", desc: "Órdenes por estado, monto, proveedor y período.", icon: ShoppingCart },
  { href: "/reportes/inventario", title: "Reporte de inventario", desc: "Existencias, valoración, rotación y alertas de reorden.", icon: Package },
  { href: "/reportes/ventas", title: "Reporte de ventas", desc: "Facturación, clientes, productos vendidos y anulaciones.", icon: ReceiptText },
  { href: "/reportes/proveedores", title: "Reporte de proveedores", desc: "Desempeño, evaluaciones y compras por proveedor.", icon: Users },
];

export default function ReportesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Análisis</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reportes</h1>
        <p className="mt-2 text-sm text-slate-500">Reportes operativos y de gestión. Cada reporte está aislado para consulta y exportación.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => {
          const Icon = r.icon;
          return (
            <Link key={r.href} href={r.href} className="card p-6 hover:border-[#1f6feb]/30 hover:shadow-sm transition group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-[#1f6feb]/10 p-3 text-[#1f6feb]"><Icon size={20} /></div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">{r.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{r.desc}</p>
                  </div>
                </div>
                <ArrowRight size={18} className="text-slate-300 group-hover:text-[#1f6feb] mt-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
