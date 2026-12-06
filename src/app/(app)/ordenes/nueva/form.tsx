"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Calculator, CheckCircle2, ShieldCheck, Search } from "lucide-react";
import { createOrder } from "@/lib/actions/core";
import { EntityPickerModal } from "@/components/entity-picker-modal";

type Prod = { id: number; nombre: string; codigo: string; existencia: number; transito: number; reorden: number; maximo: number; costo: number };
type Prov = { id: number; nombre: string; rnc: string; puntaje: number; productos: { id_producto: number; precio: number; plazo: number; min: number }[] };

export function NewOrderForm({ productos, proveedores, initialProductId }: { productos: Prod[]; proveedores: Prov[]; initialProductId?: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [productId, setProductId] = useState<number>(initialProductId && productos.some(p=>p.id===initialProductId) ? initialProductId : (productos[0]?.id || 0));
  const [providerId, setProviderId] = useState<number>(0);
  const [openProd, setOpenProd] = useState(false);
  const [openProv, setOpenProv] = useState(false);
  const [msg, setMsg] = useState<string>("");

  const product = productos.find((p) => p.id === productId) || null;
  const available = product ? product.existencia + product.transito : 0;
  const suggested = product ? Math.max(product.maximo - available, 0) : 0;

  const proveedorOptions = useMemo(() => {
    return proveedores
      .map((p) => {
        const pp = p.productos.find((x) => x.id_producto === productId);
        return { ...p, precio: pp?.precio ?? product?.costo ?? 0, min: pp?.min ?? 1, plazo: pp?.plazo ?? 0, offers: !!pp };
      })
      .sort((a, b) => (b.offers === a.offers ? b.puntaje - a.puntaje : b.offers ? 1 : -1));
  }, [proveedores, productId, product]);

  const selectedProvider = proveedorOptions.find((p) => p.id === providerId) || null;
  const adjusted = Math.max(suggested, selectedProvider?.min || 0);
  const [cantidad, setCantidad] = useState<number>(1);
  const [precio, setPrecio] = useState<number>(0);

  // when selections change, sync defaults
  const syncDefaults = (pid: number, provId: number) => {
    const prod = productos.find((p) => p.id === pid);
    const avail = prod ? prod.existencia + prod.transito : 0;
    const sug = prod ? Math.max(prod.maximo - avail, 0) : 0;
    const prov = proveedores.map((p) => {
      const pp = p.productos.find((x) => x.id_producto === pid);
      return { ...p, precio: pp?.precio ?? prod?.costo ?? 0, min: pp?.min ?? 1, offers: !!pp };
    }).sort((a,b)=>(b.offers===a.offers? b.puntaje-a.puntaje : b.offers?1:-1)).find(p=>p.id===provId) || null;
    setCantidad(Math.max(sug, prov?.min || 0) || 1);
    setPrecio(prov?.precio || prod?.costo || 0);
  };

  const total = cantidad * precio;
  const estado = total > 50000 ? "PENDIENTE" : "ENVIADA";

  function submit() {
    setMsg("");
    const fd = new FormData();
    fd.set("id_producto", String(productId));
    fd.set("id_proveedor", String(providerId));
    fd.set("cantidad", String(cantidad));
    fd.set("precio_unitario", String(precio));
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
    <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <section className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Datos de la orden</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Producto</label>
            <div className="flex gap-2">
              <input className="input flex-1" readOnly value={product ? `${product.codigo} - ${product.nombre}` : ""} placeholder="Seleccionar producto" />
              <button type="button" className="btn btn-secondary" onClick={() => setOpenProd(true)}><Search size={16} /> Seleccionar</button>
            </div>
          </div>
          <div>
            <label className="label">Proveedor</label>
            <div className="flex gap-2">
              <input className="input flex-1" readOnly value={selectedProvider ? selectedProvider.nombre : ""} placeholder="Seleccionar proveedor" />
              <button type="button" className="btn btn-secondary" onClick={() => setOpenProv(true)}><Search size={16} /> Seleccionar</button>
            </div>
          </div>
          <div>
            <label className="label">Cantidad</label>
            <input className="input" type="number" min={1} value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Precio unitario (RD$)</label>
            <input className="input" type="number" min={0} step="0.01" value={precio} onChange={(e) => setPrecio(Number(e.target.value))} />
          </div>
          <div>
            <label className="label">Monto total</label>
            <input className="input bg-slate-50 font-semibold" value={`RD$ ${total.toLocaleString("es-DO", { minimumFractionDigits: 2 })}`} readOnly />
          </div>
          <div>
            <label className="label">Estado inicial (regla)</label>
            <input className="input bg-slate-50" value={total > 50000 ? "PENDIENTE (supera umbral)" : "ENVIADA (dentro de umbral)"} readOnly />
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#1f6feb]/15 bg-[#1f6feb]/5 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1f6feb]"><ShieldCheck size={18} /> Estado inicial calculado</div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">{estado}</p>
          <p className="mt-2 text-sm text-slate-600">{estado === "PENDIENTE" ? "El monto supera el umbral configurado. La orden quedará pendiente de aprobación por gerencia." : "El monto no supera el umbral. La orden puede emitirse directamente."}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={submit} disabled={pending || !productId || !providerId || cantidad <= 0}>{pending ? "Guardando..." : "Guardar orden"}</button>
          <button className="btn btn-secondary" onClick={() => router.push("/ordenes")}>Cancelar</button>
        </div>
        {msg && <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"><CheckCircle2 size={16} className="text-emerald-600" />{msg}</div>}
      </section>

      <div className="space-y-6">
        <section className="card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Calculator size={18} className="text-[#1f6feb]" /> Cálculo de reabastecimiento</div>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              ["Producto", product?.nombre || "—"],
              ["Existencia actual", `${product?.existencia ?? 0} unds`],
              ["En tránsito", `${product?.transito ?? 0} unds`],
              ["Disponible", `${available} unds`],
              ["Punto de reorden", `${product?.reorden ?? 0} unds`],
              ["Stock máximo", `${product?.maximo ?? 0} unds`],
              ["Cantidad sugerida", `${suggested} unds`],
              ["Mínimo proveedor", `${selectedProvider?.min ?? 0} unds`],
              ["Cantidad ajustada", `${adjusted} unds`],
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
          <p className="mt-1 text-sm text-slate-500">Puntaje evaluación: {selectedProvider?.puntaje?.toFixed(2) || "Sin evaluación"}</p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>Precio oferta: RD$ {(selectedProvider?.precio || 0).toLocaleString("es-DO")}</p>
            <p>Plazo: {selectedProvider?.plazo || 0} días</p>
            <p>Mínimo: {selectedProvider?.min || 0} unidades</p>
          </div>
        </section>
      </div>

      <EntityPickerModal
        open={openProd}
        title="Seleccionar producto"
        rows={productos.map((p) => ({ ...p, existenciaLabel: String(p.existencia) }))}
        columns={[
          { key: "codigo", label: "Código" },
          { key: "nombre", label: "Nombre" },
          { key: "existenciaLabel", label: "Existencia" },
          { key: "reorden", label: "P. reorden" },
        ]}
        searchKeys={["codigo", "nombre"]}
        onClose={() => setOpenProd(false)}
        onSelect={(row) => { setProductId(row.id); setProviderId(0); setCantidad(1); setPrecio(0); syncDefaults(row.id, 0); }}
      />

      <EntityPickerModal
        open={openProv}
        title="Seleccionar proveedor"
        rows={proveedorOptions.map((p) => ({ ...p, precioLabel: `RD$ ${p.precio.toLocaleString("es-DO")}`, puntajeLabel: p.puntaje ? p.puntaje.toFixed(2) : "—", oferta: p.offers ? "Sí" : "No" }))}
        columns={[
          { key: "nombre", label: "Proveedor" },
          { key: "rnc", label: "RNC" },
          { key: "precioLabel", label: "Precio" },
          { key: "puntajeLabel", label: "Puntaje" },
          { key: "oferta", label: "Oferta prod." },
        ]}
        searchKeys={["nombre", "rnc"]}
        onClose={() => setOpenProv(false)}
        onSelect={(row) => { setProviderId(row.id); syncDefaults(productId, row.id); }}
      />
    </div>
  );
}
