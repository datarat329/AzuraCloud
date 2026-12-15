"use client";

import { useState, useTransition } from "react";
import { saveSettingsAction } from "@/lib/actions/core";

type Settings = Record<string, string>;

const tabs = [
  { id: "empresa", label: "Datos de empresa" },
  { id: "facturacion", label: "Facturación" },
  { id: "reorden", label: "Reorden / evaluación" },
  { id: "ventas", label: "Ventas / caja" },
  { id: "sistema", label: "Usuarios y sistema" },
] as const;

type TabId = typeof tabs[number]["id"];

function Field({ label, name, defaultValue, type = "text", placeholder, hint }: { label: string; name: string; defaultValue?: string; type?: string; placeholder?: string; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input name={name} type={type} defaultValue={defaultValue || ""} placeholder={placeholder} className="input" />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function ConfigClient({ settings }: { settings: Settings }) {
  const [tab, setTab] = useState<TabId>("empresa");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  const onSave = (fd: FormData) => {
    setMsg("");
    start(async () => {
      try { await saveSettingsAction(fd); setMsg("Configuración guardada correctamente."); }
      catch (e: unknown) { setMsg(e instanceof Error ? e.message : "Error al guardar"); }
    });
  };

  const s = settings;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#1f6feb]">Sistema</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Configuración</h1>
        <p className="mt-2 text-sm text-slate-500">Parámetros del sistema. Los cambios se guardan en la base de datos y se aplican al sistema.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-4 pt-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === t.id ? "bg-[#1f6feb]/10 text-[#1f6feb]" : "text-slate-600 hover:bg-slate-50"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {msg && <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{msg}</div>}

          {tab === "empresa" && (
            <form action={onSave} className="grid gap-4 md:grid-cols-2">
              <Field label="Nombre de empresa" name="empresa_nombre" defaultValue={s.empresa_nombre} />
              <Field label="RNC" name="empresa_rnc" defaultValue={s.empresa_rnc} />
              <Field label="Teléfono" name="empresa_telefono" defaultValue={s.empresa_telefono} />
              <Field label="Correo" name="empresa_email" defaultValue={s.empresa_email} />
              <Field label="Dirección" name="empresa_direccion" defaultValue={s.empresa_direccion} />
              <Field label="Logo (URL)" name="empresa_logo_url" defaultValue={s.empresa_logo_url} placeholder="https://..." />
              <Field label="Moneda" name="empresa_moneda" defaultValue={s.empresa_moneda || "DOP"} />
              <Field label="Zona horaria" name="empresa_zona_horaria" defaultValue={s.empresa_zona_horaria || "America/Santo_Domingo"} />
              <div className="md:col-span-2 flex justify-end"><button className="btn btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar cambios"}</button></div>
            </form>
          )}

          {tab === "facturacion" && (
            <form action={onSave} className="grid gap-4 md:grid-cols-2">
              <Field label="ITBIS por defecto (%)" name="factura_itbis_default" type="number" defaultValue={s.factura_itbis_default || "18"} />
              <Field label="Nota al pie de factura" name="factura_nota_pie" defaultValue={s.factura_nota_pie} />
              <Field label="Prefijo NCF consumidor final" name="factura_prefijo_consumidor" defaultValue={s.factura_prefijo_consumidor || "B02"} />
              <Field label="Secuencia NCF consumidor" name="factura_secuencia_consumidor" type="number" defaultValue={s.factura_secuencia_consumidor || "1"} />
              <Field label="Prefijo NCF fiscal" name="factura_prefijo_fiscal" defaultValue={s.factura_prefijo_fiscal || "B01"} />
              <Field label="Secuencia NCF fiscal" name="factura_secuencia_fiscal" type="number" defaultValue={s.factura_secuencia_fiscal || "1"} />
              <div className="md:col-span-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                Tipos de comprobante activos: Consumidor Final (B02) y Valor Fiscal (B01). La secuencia se incrementa al facturar.
              </div>
              <div className="md:col-span-2 flex justify-end"><button className="btn btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar cambios"}</button></div>
            </form>
          )}

          {tab === "reorden" && (
            <form action={onSave} className="grid gap-4 md:grid-cols-2">
              <Field label="Días de cobertura de inventario" name="reorden_dias_cobertura" type="number" defaultValue={s.reorden_dias_cobertura || "7"} />
              <Field label="Multiplicador alerta amarilla" name="reorden_nivel_alerta_amarillo" type="number" defaultValue={s.reorden_nivel_alerta_amarillo || "1.25"} hint="Ej: 1.25 = alerta cuando disponible <= 125% del punto de reorden" />
              <div>
                <label className="label">Modo de reorden</label>
                <select name="reorden_modo" className="input" defaultValue={s.reorden_modo || "minimo"}>
                  <option value="minimo">Por cantidad mínima / punto de reorden</option>
                  <option value="consumo">Por consumo promedio</option>
                  <option value="dias_sin_stock">Por días sin stock</option>
                </select>
              </div>
              <div>
                <label className="label">Nivel de alerta (referencia)</label>
                <div className="flex gap-2 text-xs">
                  <span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700 ring-1 ring-emerald-200">Verde: OK</span>
                  <span className="rounded-full bg-amber-50 px-3 py-2 text-amber-700 ring-1 ring-amber-200">Amarillo: Alerta</span>
                  <span className="rounded-full bg-rose-50 px-3 py-2 text-rose-700 ring-1 ring-rose-200">Rojo: Crítico</span>
                </div>
              </div>
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Motor de evaluación de suplidores</p>
                  <p className="text-xs text-slate-500">Configura criterios globales, pesos por categoría/subcategoría y reglas por producto.</p>
                </div>
                <div className="flex gap-2">
                  <a href="/criterios" className="btn btn-secondary py-2 text-xs">Catálogo de criterios</a>
                  <a href="/categorias" className="btn btn-secondary py-2 text-xs">Criterios por categoría</a>
                </div>
              </div>
              <div className="md:col-span-2 flex justify-end"><button className="btn btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar cambios"}</button></div>
            </form>
          )}

          {tab === "ventas" && (
            <form action={onSave} className="grid gap-4 md:grid-cols-2">
              <Field label="Margen mínimo bajo costo (%)" name="ventas_margen_minimo_bajo_costo" type="number" defaultValue={s.ventas_margen_minimo_bajo_costo || "0"} hint="Control de referencia para vender por debajo del costo (permiso)." />
              <Field label="Monto apertura de caja por defecto" name="caja_monto_apertura_default" type="number" defaultValue={s.caja_monto_apertura_default || "0"} />
              <Field label="Descuento máximo cajero (%)" name="ventas_descuento_max_cajero" type="number" defaultValue={s.ventas_descuento_max_cajero || "5"} />
              <Field label="Descuento máximo gerente (%)" name="ventas_descuento_max_gerente" type="number" defaultValue={s.ventas_descuento_max_gerente || "20"} />
              <div className="md:col-span-2 flex justify-end"><button className="btn btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar cambios"}</button></div>
            </form>
          )}

          {tab === "sistema" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="font-medium text-slate-900">Usuarios y roles</p>
                <p className="mt-1 text-sm text-slate-500">Administra usuarios, roles y matriz de permisos.</p>
                <div className="mt-3 flex gap-2">
                  <a href="/usuarios" className="btn btn-secondary">Ir a Usuarios</a>
                  <a href="/roles" className="btn btn-secondary">Ir a Roles</a>
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="font-medium text-slate-900">Persistencia</p>
                <p className="mt-1 text-sm text-slate-500">La configuración se guarda en la tabla <code className="font-mono text-xs">settings</code> de MySQL y se aplica al sistema.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
