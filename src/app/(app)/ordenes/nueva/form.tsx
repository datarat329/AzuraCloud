"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Calculator, CheckCircle2, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { createOrder } from "@/lib/actions/core";
import { EntityPickerModal } from "@/components/entity-picker-modal";

type Prod = { id: number; nombre: string; codigo: string; existencia: number; transito: number; reorden: number; maximo: number; costo: number };
type Prov = { id: number; nombre: string; rnc: string; puntaje: number; productos: { id_producto: number; precio: number; plazo: number; min: number }[] };
type Line = { id_producto: number; nombre: string; codigo: string; cantidad: number; precio_unitario: number; min: number; sugerida: number; existencia: number; transito: number; reorden: number; maximo: number };

export function NewOrderForm({ productos, proveedores, initialProductId }: { productos: Prod[]; proveedores: Prov[]; initialProductId?: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [providerId, setProviderId] = useState<number>(0);
  const [openProd, setOpenProd] = useState(false);
  const [openProv, setOpenProv] = useState(false);
  const [msg, setMsg] = useState<string>("");
  const [lines, setLines] = useState<Line[]>(() => {
    if (!initialProductId) return [];
    const p = productos.find((x) => x.id === initialProductId);
    if (!p) return [];
    const available = p.existencia + p.transito;
    const sugerida = Math.max(p.maximo - available, 0) || 1;
    return [{ id_producto: p.id, nombre: p.nombre, codigo: p.codigo, cantidad: sugerida, precio_unitario: p.costo, min: 1, sugerida, existencia: p.existencia, transito: p.transito, reorden: p.reorden, maximo: p.maximo }];
  });
  const [activeLine, setActiveLine] = useState<number>(initialProductId || 0);

  const proveedorOptions = useMemo(() => {
    // rank providers by how many of the selected products they offer + puntaje
    return proveedores
      .map((p) => {
        const offered = lines.filter((l) => p.productos.some((pp) => pp.id_producto === l.id_producto)).length;
        return { ...p, offered };
      })
      .sort((a, b) => (b.offered === a.offered ? b.puntaje - a.puntaje : b.offered - a.offered));
  }, [proveedores, lines]);

  const selectedProvider = proveedores.find((p) => p.id === providerId) || null;

  function priceFor(productId: number, provId: number) {
    const prod = productos.find((p) => p.id === productId);
    const prov = proveedores.find((p) => p.id === provId);
    const pp = prov?.productos.find((x) => x.id_producto === productId);
    return { precio: pp?.precio ?? prod?.costo ?? 0, min: pp?.min ?? 1 };
  }

  function syncLinesToProvider(provId: number) {
    setLines((prev) => prev.map((l) => {
      const { precio, min } = priceFor(l.id_producto, provId);
      const cantidad = Math.max(l.cantidad, min, l.sugerida || 0) || min || 1;
      return { ...l, precio_unitario: precio, min, cantidad };
    }));
  }

  function addProduct(prod: Prod) {
    if (lines.some((l) => l.id_producto === prod.id)) {
      setActiveLine(prod.id);
      setOpenProd(false);
      return;
    }
    const available = prod.existencia + prod.transito;
    const sugerida = Math.max(prod.maximo - available, 0);
    const { precio, min } = priceFor(prod.id, providerId);
    const cantidad = Math.max(sugerida, min, 1);
    const line: Line = { id_producto: prod.id, nombre: prod.nombre, codigo: prod.codigo, cantidad, precio_unitario: precio, min, sugerida, existencia: prod.existencia, transito: prod.transito, reorden: prod.reorden, maximo: prod.maximo };
    setLines((prev) => [...prev, line]);
    setActiveLine(prod.id);
    setOpenProd(false);
  }

  function updateLine(id: number, patch: Partial<Pick<Line, "cantidad" | "precio_unitario">>) {
    setLines((prev) => prev.map((l) => l.id_producto === id ? { ...l, ...patch } : l));
  }
  function removeLine(id: number) {
    setLines((prev) => prev.filter((l) => l.id_producto !== id));
    if (activeLine === id) setActiveLine(0);
  }

  const total = lines.reduce((a, l) => a + (Number(l.cantidad) || 0) * (Number(l.precio_unitario) || 0), 0);
  const estado = total > 50000 ? "PENDIENTE" : "ENVIADA";
  const active = lines.find((l) => l.id_producto === activeLine) || lines[0] || null;
  const activeAvailable = active ? active.existencia + active.transito : 0;

  function submit() {
    setMsg("");
    if (!providerId) { setMsg("Selecciona un proveedor."); return; }
    if (lines.length === 0) { setMsg("Agrega al menos un producto."); return; }
    if (lines.some((l) => l.cantidad <= 0)) { setMsg("Todas las cantidades deben ser mayores a 0."); return; }
    const fd = new FormData();
    fd.set("id_proveedor", String(providerId));
    fd.set("items", JSON.stringify(lines.map((l) => ({ id_producto: l.id_producto, cantidad: Number(l.cantidad), precio_unitario: Number(l.precio_unitario) }))));
    start(async () => {
      try {
        const res = await createOrder(fd);
        setMsg(`Orden ${res.numero} creada con estado ${res.estado}.`);
        router.push(`/ordenes/${res.id}`);
        router.refresh();
      } catch (e: unknown) {
        setMsg(e instanceof Error ? e.message : "Error al crear la orden");
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
      <section className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Datos de la orden</h2>
            <p className="mt-1 text-sm text-slate-500">Un proveedor, multiples productos en una sola orden.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label">Proveedor</label>
            <div className="flex gap-2">
              <input className="input flex-1" readOnly value={selectedProvider ? selectedProvider.nombre : ""} placeholder="Seleccionar proveedor" />
              <button type="button" className="btn btn-secondary" onClick={() => setOpenProv(true)}><Search size={16} /> Seleccionar</button>
            </div>
            {selectedProvider && <p className="mt-1 text-xs text-slate-500">RNC: {selectedProvider.rnc || "-"} · Puntaje: {selectedProvider.puntaje ? selectedProvider.puntaje.toFixed(2) : "Sin evaluacion"}</p>}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Productos de la orden</h3>
            <p className="text-xs text-slate-500">Agrega uno o varios productos para el mismo proveedor.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => setOpenProd(true)}><Plus size={16} /> Agregar producto</button>
        </div>

        <div className="mt-3 overflow-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="th">Producto</th>
                <th className="th">Sugerida</th>
                <th className="th">Cantidad</th>
                <th className="th">Precio (RD$)</th>
                <th className="th">Subtotal</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((l) => (
                <tr key={l.id_producto} className={`hover:bg-slate-50/60 ${activeLine === l.id_producto ? "bg-[#1f6feb]/5" : ""}`} onClick={() => setActiveLine(l.id_producto)}>
                  <td className="td">
                    <div className="font-medium text-slate-900">{l.nombre}</div>
                    <div className="text-xs text-slate-500">{l.codigo}{l.min > 1 ? ` · Min. proveedor: ${l.min}` : ""}</div>
                  </td>
                  <td className="td text-slate-600">{l.sugerida}</td>
                  <td className="td">
                    <input type="number" min={1} className="input h-9 w-24" value={l.cantidad} onChange={(e) => updateLine(l.id_producto, { cantidad: Number(e.target.value) })} />
                  </td>
                  <td className="td">
                    <input type="number" min={0} step="0.01" className="input h-9 w-28" value={l.precio_unitario} onChange={(e) => updateLine(l.id_producto, { precio_unitario: Number(e.target.value) })} />
                  </td>
                  <td className="td font-medium text-slate-900">RD$ {(l.cantidad * l.precio_unitario).toLocaleString("es-DO", { minimumFractionDigits: 2 })}</td>
                  <td className="td">
                    <button type="button" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={(e) => { e.stopPropagation(); removeLine(l.id_producto); }} aria-label="Quitar">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {lines.length === 0 && (
                <tr><td className="td py-10 text-center text-slate-500" colSpan={6}>No hay productos agregados. Usa &quot;Agregar producto&quot; para construir la orden.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Monto total</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">RD$ {total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}</p>
            <p className="mt-1 text-xs text-slate-500">{lines.length} producto(s)</p>
          </div>
          <div className="rounded-2xl border border-[#1f6feb]/15 bg-[#1f6feb]/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1f6feb]"><ShieldCheck size={18} /> Estado inicial calculado</div>
            <p className="mt-2 text-xl font-semibold text-slate-900">{estado}</p>
            <p className="mt-1 text-xs text-slate-600">{estado === "PENDIENTE" ? "Supera el umbral: quedara pendiente de aprobacion por gerencia." : "No supera el umbral: se emitira directamente."}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={submit} disabled={pending || !providerId || lines.length === 0}>{pending ? "Guardando..." : "Guardar orden"}</button>
          <button className="btn btn-secondary" onClick={() => router.push("/ordenes")}>Cancelar</button>
        </div>
        {msg && <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"><CheckCircle2 size={16} className="text-emerald-600" />{msg}</div>}
      </section>

      <div className="space-y-6">
        <section className="card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Calculator size={18} className="text-[#1f6feb]" /> Calculo de reabastecimiento</div>
          <p className="mt-1 text-xs text-slate-500">{active ? `Producto: ${active.nombre}` : "Selecciona una linea para ver el calculo."}</p>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              ["Producto", active?.nombre || "-"],
              ["Existencia actual", `${active?.existencia ?? 0} unds`],
              ["En transito", `${active?.transito ?? 0} unds`],
              ["Disponible", `${activeAvailable} unds`],
              ["Punto de reorden", `${active?.reorden ?? 0} unds`],
              ["Stock maximo", `${active?.maximo ?? 0} unds`],
              ["Cantidad sugerida", `${active?.sugerida ?? 0} unds`],
              ["Minimo proveedor", `${active?.min ?? 0} unds`],
              ["Cantidad en orden", `${active?.cantidad ?? 0} unds`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                <dt className="text-slate-500">{k}</dt><dd className="font-medium text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="card p-6">
          <h2 className="text-sm font-semibold text-slate-900">Proveedor seleccionado</h2>
          <p className="mt-3 text-lg font-semibold text-slate-900">{selectedProvider?.nombre || "Sin seleccionar"}</p>
          <p className="mt-1 text-sm text-slate-500">Puntaje evaluacion: {selectedProvider?.puntaje?.toFixed(2) || "Sin evaluacion"}</p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>Productos en la orden: {lines.length}</p>
            <p>Ofrece {lines.filter((l) => selectedProvider?.productos.some((pp) => pp.id_producto === l.id_producto)).length} de {lines.length} producto(s) seleccionados</p>
          </div>
        </section>
      </div>

      <EntityPickerModal
        open={openProd}
        title="Seleccionar producto"
        rows={productos.map((p) => ({ ...p, existenciaLabel: String(p.existencia) }))}
        columns={[
          { key: "codigo", label: "Codigo" },
          { key: "nombre", label: "Nombre" },
          { key: "existenciaLabel", label: "Existencia" },
          { key: "reorden", label: "P. reorden" },
        ]}
        searchKeys={["codigo", "nombre"]}
        onClose={() => setOpenProd(false)}
        onSelect={(row) => addProduct(row as Prod)}
      />

      <EntityPickerModal
        open={openProv}
        title="Seleccionar proveedor"
        rows={proveedorOptions.map((p) => ({ ...p, precioLabel: "-", puntajeLabel: p.puntaje ? p.puntaje.toFixed(2) : "-", oferta: `${p.offered}/${lines.length || 0}` }))}
        columns={[
          { key: "nombre", label: "Proveedor" },
          { key: "rnc", label: "RNC" },
          { key: "puntajeLabel", label: "Puntaje" },
          { key: "oferta", label: "Cubre productos" },
        ]}
        searchKeys={["nombre", "rnc"]}
        onClose={() => setOpenProv(false)}
        onSelect={(row) => { setProviderId(row.id); syncLinesToProvider(row.id); }}
      />
    </div>
  );
}


