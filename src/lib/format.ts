export function money(n: number | string | null | undefined) {
  const v = typeof n === "number" ? n : parseFloat(String(n ?? 0));
  return "RD$ " + v.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtDate(d: Date | string | null | undefined) {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleString("es-DO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function statusTone(status: string) {
  const map: Record<string, string> = {
    PENDIENTE: "bg-amber-50 text-amber-700 ring-amber-200",
    ENVIADA: "bg-sky-50 text-sky-700 ring-sky-200",
    CONFIRMADA: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    PARCIALMENTE_RECIBIDA: "bg-orange-50 text-orange-700 ring-orange-200",
    RECIBIDA: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    CANCELADA: "bg-rose-50 text-rose-700 ring-rose-200",
    PAGADA: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    ANULADA: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return map[status] || "bg-slate-50 text-slate-700 ring-slate-200";
}
