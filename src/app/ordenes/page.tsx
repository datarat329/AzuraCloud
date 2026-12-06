"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { initialOrders, statusTone, formatRD, type OrderStatus } from "@/lib/data";

const statuses: Array<"TODAS" | OrderStatus> = [
  "TODAS",
  "PENDIENTE",
  "ENVIADA",
  "CONFIRMADA",
  "PARCIALMENTE_RECIBIDA",
  "RECIBIDA",
  "CANCELADA",
];

export default function OrdersPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"TODAS" | OrderStatus>("TODAS");

  const filtered = useMemo(() => {
    return initialOrders.filter((o) => {
      const matchQuery = `${o.id} ${o.product} ${o.provider}`.toLowerCase().includes(query.toLowerCase());
      const matchStatus = status === "TODAS" || o.status === status;
      return matchQuery && matchStatus;
    });
  }, [query, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#1f6feb]">Compras</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Órdenes de compra</h1>
          <p className="mt-2 text-sm text-slate-500">Crea, aprueba y da seguimiento a las órdenes de reabastecimiento.</p>
        </div>
        <Link href="/ordenes/nueva" className="btn btn-primary">
          <Plus size={16} />
          Nueva orden
        </Link>
      </div>

      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Buscar por orden, producto o proveedor"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select className="input w-full lg:w-56" value={status} onChange={(e) => setStatus(e.target.value as "TODAS" | OrderStatus)}>
              {statuses.map((s) => (
                <option key={s} value={s}>{s === "TODAS" ? "Todos los estados" : s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/70">
              <tr>
                <th className="th">Orden</th>
                <th className="th">Producto</th>
                <th className="th">Proveedor</th>
                <th className="th">Monto</th>
                <th className="th">Creada por</th>
                <th className="th">Estado</th>
                <th className="th">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/60">
                  <td className="td font-semibold text-slate-900">{order.id}</td>
                  <td className="td">{order.product}</td>
                  <td className="td">{order.provider}</td>
                  <td className="td font-medium text-slate-900">{formatRD(order.total)}</td>
                  <td className="td">{order.createdBy}</td>
                  <td className="td">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusTone[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="td">
                    <Link href={`/ordenes/${order.id}`} className="text-sm font-medium text-[#1f6feb] hover:text-[#1559c7]">
                      Abrir
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="td py-10 text-center text-slate-500" colSpan={7}>No hay órdenes que coincidan con el filtro.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
