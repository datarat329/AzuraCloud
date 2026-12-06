"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { initialEvents } from "@/lib/data";

export default function BitacoraPage() {
  const [q, setQ] = useState("");
  const rows = initialEvents.filter((e) => `${e.event} ${e.order} ${e.user} ${e.to}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Administración</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Bitácora</h1>
        <p className="mt-2 text-sm text-slate-500">Registro de actividades y cambios realizados en el sistema.</p>
      </div>

      <div className="card p-4">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Buscar evento, orden o usuario" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Fecha</th>
                <th className="th">Evento</th>
                <th className="th">Orden</th>
                <th className="th">Estado anterior</th>
                <th className="th">Estado nuevo</th>
                <th className="th">Usuario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/60">
                  <td className="td text-slate-500">{e.date}</td>
                  <td className="td font-medium text-slate-900">{e.event}</td>
                  <td className="td">{e.order}</td>
                  <td className="td">{e.from}</td>
                  <td className="td">{e.to}</td>
                  <td className="td">{e.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
