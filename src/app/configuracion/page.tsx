"use client";

import { useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";

export default function ConfigPage() {
  const [saved, setSaved] = useState(false);
  const [threshold, setThreshold] = useState(50000);
  const [days, setDays] = useState(3);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Configuración</h1>
        <p className="mt-2 text-sm text-slate-500">Parámetros generales del proceso de reabastecimiento.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Reglas de compra</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Umbral de aprobación (RD$)</label>
              <input className="input" type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Plazo de confirmación (días)</label>
              <input className="input" type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} />
            </div>
          </div>
          <div className="mt-6">
            <button className="btn btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}>
              <Save size={16} /> Guardar cambios
            </button>
          </div>
          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 size={16} /> Parámetros guardados.
            </div>
          )}
        </section>

        <section className="card p-6">
          <h2 className="text-base font-semibold text-slate-900">Pesos de evaluación</h2>
          <div className="mt-5 space-y-4">
            {[
              ["Precio", "40%"],
              ["Cumplimiento", "30%"],
              ["Plazo de entrega", "20%"],
              ["Calidad", "10%"],
            ].map(([name, weight]) => (
              <div key={name} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">{name}</span>
                <span className="text-sm font-semibold text-slate-900">{weight}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">Los pesos se usan para calcular el puntaje del proveedor recomendado.</p>
        </section>
      </div>
    </div>
  );
}
