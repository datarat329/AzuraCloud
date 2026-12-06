import { Star, Clock, BadgeCheck, DollarSign } from "lucide-react";
import { providers } from "@/lib/data";

export default function ProvidersPage() {
  const sorted = [...providers].sort((a, b) => b.totalScore - a.totalScore);
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Proveedores</h1>
        <p className="mt-2 text-sm text-slate-500">Evaluación y ranking de proveedores para la selección de compra.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Precio", weight: "40%", icon: DollarSign },
          { label: "Cumplimiento", weight: "30%", icon: BadgeCheck },
          { label: "Plazo", weight: "20%", icon: Clock },
          { label: "Calidad", weight: "10%", icon: Star },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#1f6feb]/10 p-2.5 text-[#1f6feb]"><Icon size={18} /></div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">Peso {item.weight}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Proveedor</th>
                <th className="th">Estado</th>
                <th className="th">Cumplimiento</th>
                <th className="th">Plazo</th>
                <th className="th">Calidad</th>
                <th className="th">Puntaje</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((p, index) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{index + 1}</span>
                      <div>
                        <p className="font-medium text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${p.active ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-rose-50 text-rose-700 ring-rose-200"}`}>
                      {p.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="td">{p.fulfillment}%</td>
                  <td className="td">{p.leadTimeDays} días</td>
                  <td className="td">{p.quality}%</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-24 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-[#1f6feb]" style={{ width: `${p.totalScore * 100}%` }} />
                      </div>
                      <span className="font-semibold text-slate-900">{p.totalScore.toFixed(2)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
