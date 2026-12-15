"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession, can } from "@/lib/auth";
import type { Permission } from "@/lib/auth";
import { Prisma } from "@prisma/client";


async function requirePerm(perm: Permission) {
  const s = await requireUser();
  // DB-backed permissions (fallback to static map if role has no DB mappings)
  const dbPerms = await prisma.rol_permiso.findMany({
    where: { id_rol: s.rolId },
    include: { permiso: true },
  });
  if (dbPerms.length > 0) {
    const codes = new Set(dbPerms.map((rp) => rp.permiso.codigo));
    if (!codes.has(perm) && !codes.has("*")) throw new Error("No tienes permiso para realizar esta acción");
    return s;
  }
  if (!can(s, perm)) throw new Error("No tienes permiso para realizar esta acción");
  return s;
}
async function requireUser() {
  const s = await getSession();
  if (!s) throw new Error("No autenticado");
  return s;
}

async function logEvent(params: {
  userId?: number | null;
  tipoCodigo: string;
  entidad: string;
  entidadId?: string | number | null;
  accion: string;
  descripcion: string;
  datosAnteriores?: unknown;
  datosNuevos?: unknown;
  severidad?: string;
}) {
  const tipo = await prisma.tipo_evento.findUnique({ where: { codigo: params.tipoCodigo } }).catch(() => null);
  const tipoId = tipo?.id_tipo_evento ?? (await prisma.tipo_evento.findFirst())?.id_tipo_evento;
  if (!tipoId) return;
  await prisma.evento.create({
    data: {
      id_usuario: params.userId ?? null,
      id_tipo_evento: tipoId,
      entidad: params.entidad,
      entidad_id: params.entidadId != null ? String(params.entidadId) : null,
      accion: params.accion,
      descripcion: params.descripcion,
      datos_anteriores: params.datosAnteriores ? (params.datosAnteriores as Prisma.InputJsonValue) : undefined,
      datos_nuevos: params.datosNuevos ? (params.datosNuevos as Prisma.InputJsonValue) : undefined,
      severidad: params.severidad ?? "INFO",
    },
  });
}

function num(v: unknown) {
  return typeof v === "number" ? v : parseFloat(String(v ?? 0));
}

export async function adjustStock(formData: FormData) {
  const user = await requirePerm("inventario.ajustar");
  const id = Number(formData.get("id_producto"));
  const cantidad = num(formData.get("cantidad"));
  const tipo = String(formData.get("tipo") || "ENTRADA");
  const motivo = String(formData.get("motivo") || "").trim() || "Ajuste manual";
  if (!id || !cantidad) throw new Error("Datos incompletos");
  const mov = await prisma.$transaction(async (tx) => {
    const inv = await tx.inventario.findFirst({ where: { id_producto: id } });
    if (!inv) throw new Error("Producto sin inventario");
    const sign = tipo === "SALIDA" ? -1 : 1;
    await tx.inventario.update({
      where: { id_producto_id_almacen: { id_producto: id, id_almacen: inv.id_almacen } },
      data: { existencia: { increment: new Prisma.Decimal(sign * Math.abs(cantidad)) }, fecha_actualizacion: new Date() },
    });
    return tx.movimiento.create({
      data: {
        id_producto: id,
        id_almacen: inv.id_almacen,
        tipo: tipo === "SALIDA" ? "SALIDA" : "ENTRADA",
        cantidad: new Prisma.Decimal(Math.abs(cantidad)),
        motivo,
        id_usuario: user.id,
      },
    });
  });
  await logEvent({ userId: user.id, tipoCodigo: "INVENTARIO_AJUSTADO", entidad: "inventario", entidadId: Number(mov.id_movimiento), accion: "INSERT", descripcion: `Ajuste ${tipo}: ${cantidad} unds - ${motivo}` });
  revalidatePath("/inventario");
  revalidatePath("/productos");
}
export async function createProduct(formData: FormData) {
  const user = await requirePerm("productos.editar");
  const idProveedorPrincipalRaw = Number(formData.get("id_proveedor_principal") || 0);
  const data = {
    id_categoria: Number(formData.get("id_categoria")),
    codigo: String(formData.get("codigo") || "").trim(),
    nombre: String(formData.get("nombre") || "").trim(),
    descripcion: String(formData.get("descripcion") || "").trim() || null,
    unidad_medida: String(formData.get("unidad_medida") || "Unidad").trim(),
    costo_estandar: new Prisma.Decimal(String(formData.get("costo_estandar") || "0")),
    precio_venta: formData.get("precio_venta") ? new Prisma.Decimal(String(formData.get("precio_venta"))) : null,
    codigo_barra: String(formData.get("codigo_barra") || "").trim() || null,
    foto_url: String(formData.get("foto_url") || "").trim() || null,
    impuesto_pct: new Prisma.Decimal(String(formData.get("impuesto_pct") || "18")),
    ubicacion: String(formData.get("ubicacion") || "").trim() || null,
    es_perecedero: formData.get("es_perecedero") === "on",
    vida_util_dias: formData.get("vida_util_dias") ? Number(formData.get("vida_util_dias")) : null,
    activo: formData.get("activo") !== "off" && formData.get("activo") !== "false",
    id_proveedor_principal: idProveedorPrincipalRaw > 0 ? idProveedorPrincipalRaw : null,
  };
  const puntoReorden = Math.max(0, num(formData.get("punto_reorden")));
  const stockSeguridad = Math.max(0, num(formData.get("stock_seguridad")));
  const stockMaximo = Math.max(0, num(formData.get("stock_maximo")));
  const almacen = await prisma.almacen.findFirst({ where: { activo: true }, orderBy: { id_almacen: "asc" } });
  let p;
  try {
    p = await prisma.$transaction(async (tx) => {
      const created = await tx.producto.create({ data });
      if (almacen) {
        await tx.inventario.create({
          data: {
            id_producto: created.id_producto,
            id_almacen: almacen.id_almacen,
            existencia: new Prisma.Decimal(0),
            cantidad_en_transito: new Prisma.Decimal(0),
            punto_reorden: new Prisma.Decimal(puntoReorden),
            stock_seguridad: new Prisma.Decimal(stockSeguridad),
            stock_maximo: new Prisma.Decimal(stockMaximo),
            demanda_diaria_promedio: new Prisma.Decimal(0),
          },
        });
      }
      return created;
    });
  } catch (e: unknown) {
    if (String((e as { message?: string })?.message || "").includes("codigo")) throw new Error("Ya existe un producto con ese código/SKU");
    throw e;
  }
  await logEvent({ userId: user.id, tipoCodigo: "PRODUCTO_CREADO", entidad: "producto", entidadId: p.id_producto, accion: "INSERT", descripcion: `Producto creado: ${p.nombre}`, datosNuevos: { ...data, punto_reorden: puntoReorden, stock_seguridad: stockSeguridad, stock_maximo: stockMaximo } });
  revalidatePath("/productos");
  revalidatePath("/inventario");
}

export async function updateProduct(formData: FormData) {
  const user = await requirePerm("productos.editar");
  const id = Number(formData.get("id_producto"));
  const before = await prisma.producto.findUnique({ where: { id_producto: id }, include: { inventario: true } });
  if (!before) throw new Error("Producto no encontrado");
  const idProveedorPrincipalRaw = Number(formData.get("id_proveedor_principal") || 0);
  const data = {
    id_categoria: Number(formData.get("id_categoria")),
    codigo: String(formData.get("codigo") || "").trim(),
    nombre: String(formData.get("nombre") || "").trim(),
    descripcion: String(formData.get("descripcion") || "").trim() || null,
    unidad_medida: String(formData.get("unidad_medida") || "Unidad").trim(),
    costo_estandar: new Prisma.Decimal(String(formData.get("costo_estandar") || "0")),
    precio_venta: formData.get("precio_venta") ? new Prisma.Decimal(String(formData.get("precio_venta"))) : null,
    codigo_barra: String(formData.get("codigo_barra") || "").trim() || null,
    foto_url: String(formData.get("foto_url") || "").trim() || null,
    impuesto_pct: new Prisma.Decimal(String(formData.get("impuesto_pct") || "18")),
    ubicacion: String(formData.get("ubicacion") || "").trim() || null,
    es_perecedero: formData.get("es_perecedero") === "on",
    vida_util_dias: formData.get("vida_util_dias") ? Number(formData.get("vida_util_dias")) : null,
    activo: formData.get("activo") === "on" || formData.get("activo") === "true",
    id_proveedor_principal: idProveedorPrincipalRaw > 0 ? idProveedorPrincipalRaw : null,
  };
  const puntoReorden = Math.max(0, num(formData.get("punto_reorden")));
  const stockSeguridad = Math.max(0, num(formData.get("stock_seguridad")));
  const stockMaximo = Math.max(0, num(formData.get("stock_maximo")));
  await prisma.$transaction(async (tx) => {
    await tx.producto.update({ where: { id_producto: id }, data });
    const inv = before.inventario[0];
    if (inv) {
      await tx.inventario.update({
        where: { id_producto_id_almacen: { id_producto: id, id_almacen: inv.id_almacen } },
        data: {
          punto_reorden: new Prisma.Decimal(puntoReorden),
          stock_seguridad: new Prisma.Decimal(stockSeguridad),
          stock_maximo: new Prisma.Decimal(stockMaximo),
          fecha_actualizacion: new Date(),
        },
      });
    } else {
      const almacen = await tx.almacen.findFirst({ where: { activo: true }, orderBy: { id_almacen: "asc" } });
      if (almacen) {
        await tx.inventario.create({
          data: {
            id_producto: id,
            id_almacen: almacen.id_almacen,
            existencia: new Prisma.Decimal(0),
            cantidad_en_transito: new Prisma.Decimal(0),
            punto_reorden: new Prisma.Decimal(puntoReorden),
            stock_seguridad: new Prisma.Decimal(stockSeguridad),
            stock_maximo: new Prisma.Decimal(stockMaximo),
            demanda_diaria_promedio: new Prisma.Decimal(0),
          },
        });
      }
    }
  });
  await logEvent({ userId: user.id, tipoCodigo: "PRODUCTO_ACTUALIZADO", entidad: "producto", entidadId: id, accion: "UPDATE", descripcion: `Producto actualizado: ${data.nombre}`, datosAnteriores: before, datosNuevos: { ...data, punto_reorden: puntoReorden, stock_seguridad: stockSeguridad, stock_maximo: stockMaximo } });
  revalidatePath("/productos");
  revalidatePath("/inventario");
}

export async function createClient(formData: FormData) {
  const user = await requireUser();
  const c = await prisma.cliente.create({
    data: {
      rnc: String(formData.get("rnc") || "").trim() || null,
      razon_social: String(formData.get("razon_social") || "").trim(),
      telefono: String(formData.get("telefono") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      direccion: String(formData.get("direccion") || "").trim() || null,
      tipo: String(formData.get("tipo") || "Persona"),
      cedula: String(formData.get("cedula") || "").trim() || null,
      whatsapp: String(formData.get("whatsapp") || "").trim() || null,
      ciudad: String(formData.get("ciudad") || "").trim() || null,
      sector: String(formData.get("sector") || "").trim() || null,
      fecha_nacimiento: formData.get("fecha_nacimiento") ? new Date(String(formData.get("fecha_nacimiento"))) : null,
      limite_credito: new Prisma.Decimal(String(formData.get("limite_credito") || "0")),
      tipo_cliente: String(formData.get("tipo_cliente") || "Regular"),
      notas: String(formData.get("notas") || "").trim() || null,
      activo: true,
    },
  });
  await logEvent({ userId: user.id, tipoCodigo: "CLIENTE_CREADO", entidad: "cliente", entidadId: c.id_cliente, accion: "INSERT", descripcion: `Cliente creado: ${c.razon_social}` });
  revalidatePath("/clientes");
}

export async function updateClient(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id_cliente"));
  const before = await prisma.cliente.findUnique({ where: { id_cliente: id } });
  if (!before) throw new Error("Cliente no encontrado");
  await prisma.cliente.update({
    where: { id_cliente: id },
    data: {
      rnc: String(formData.get("rnc") || "").trim() || null,
      razon_social: String(formData.get("razon_social") || "").trim(),
      telefono: String(formData.get("telefono") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      direccion: String(formData.get("direccion") || "").trim() || null,
      tipo: String(formData.get("tipo") || "Persona"),
      cedula: String(formData.get("cedula") || "").trim() || null,
      whatsapp: String(formData.get("whatsapp") || "").trim() || null,
      ciudad: String(formData.get("ciudad") || "").trim() || null,
      sector: String(formData.get("sector") || "").trim() || null,
      fecha_nacimiento: formData.get("fecha_nacimiento") ? new Date(String(formData.get("fecha_nacimiento"))) : null,
      limite_credito: new Prisma.Decimal(String(formData.get("limite_credito") || "0")),
      tipo_cliente: String(formData.get("tipo_cliente") || "Regular"),
      notas: String(formData.get("notas") || "").trim() || null,
      activo: formData.get("activo") === "on" || formData.get("activo") === "true",
    },
  });
  await logEvent({ userId: user.id, tipoCodigo: "CLIENTE_ACTUALIZADO", entidad: "cliente", entidadId: id, accion: "UPDATE", descripcion: `Cliente actualizado`, datosAnteriores: before });
  revalidatePath("/clientes");
}

export async function createSupplier(formData: FormData) {
  const user = await requirePerm("proveedores.editar");
  const razonSocial = String(formData.get("razon_social") || "").trim();
  if (!razonSocial) throw new Error("La razón social es obligatoria");
  const s = await prisma.proveedor.create({
    data: {
      razon_social: razonSocial,
      rnc: String(formData.get("rnc") || "").trim() || null,
      telefono: String(formData.get("telefono") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      direccion: String(formData.get("direccion") || "").trim() || null,
      contacto: String(formData.get("contacto") || "").trim() || null,
      terminos_pago: String(formData.get("terminos_pago") || "").trim() || null,
      condicion_pago: String(formData.get("condicion_pago") || "").trim() || null,
      tiempo_entrega_dias: formData.get("tiempo_entrega_dias") ? Math.max(0, Number(formData.get("tiempo_entrega_dias"))) : null,
      notas: String(formData.get("notas") || "").trim() || null,
      activo: formData.get("activo") !== "off" && formData.get("activo") !== "false",
    },
  });
  await logEvent({ userId: user.id, tipoCodigo: "PROVEEDOR_CREADO", entidad: "proveedor", entidadId: s.id_proveedor, accion: "INSERT", descripcion: `Proveedor creado: ${s.razon_social}`, datosNuevos: s });
  revalidatePath("/proveedores");
  revalidatePath("/ordenes/nueva");
}

export async function updateSupplier(formData: FormData) {
  const user = await requirePerm("proveedores.editar");
  const id = Number(formData.get("id_proveedor"));
  const before = await prisma.proveedor.findUnique({ where: { id_proveedor: id } });
  if (!before) throw new Error("Proveedor no encontrado");
  const razonSocial = String(formData.get("razon_social") || "").trim();
  if (!razonSocial) throw new Error("La razón social es obligatoria");
  await prisma.proveedor.update({
    where: { id_proveedor: id },
    data: {
      razon_social: razonSocial,
      rnc: String(formData.get("rnc") || "").trim() || null,
      telefono: String(formData.get("telefono") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      direccion: String(formData.get("direccion") || "").trim() || null,
      contacto: String(formData.get("contacto") || "").trim() || null,
      terminos_pago: String(formData.get("terminos_pago") || "").trim() || null,
      condicion_pago: String(formData.get("condicion_pago") || "").trim() || null,
      tiempo_entrega_dias: formData.get("tiempo_entrega_dias") ? Math.max(0, Number(formData.get("tiempo_entrega_dias"))) : null,
      notas: String(formData.get("notas") || "").trim() || null,
      activo: formData.get("activo") === "on" || formData.get("activo") === "true",
    },
  });
  await logEvent({ userId: user.id, tipoCodigo: "PROVEEDOR_ACTUALIZADO", entidad: "proveedor", entidadId: id, accion: "UPDATE", descripcion: `Proveedor actualizado: ${razonSocial}`, datosAnteriores: before });
  revalidatePath("/proveedores");
  revalidatePath("/ordenes/nueva");
}

export async function saveSupplierProducts(formData: FormData) {
  const user = await requirePerm("proveedores.editar");
  const idProveedor = Number(formData.get("id_proveedor"));
  if (!idProveedor) throw new Error("Proveedor inválido");
  const proveedor = await prisma.proveedor.findUnique({ where: { id_proveedor: idProveedor } });
  if (!proveedor) throw new Error("Proveedor no encontrado");
  const raw = String(formData.get("items") || "[]");
  let items: Array<{ id_producto: number; precio_unitario: number; tiempo_entrega_dias: number; cantidad_minima_pedido: number; activo: boolean }> = [];
  try { items = JSON.parse(raw); } catch { items = []; }
  const cleaned = items
    .filter((it) => Number(it.id_producto) > 0)
    .map((it) => ({
      id_producto: Number(it.id_producto),
      precio_unitario: Math.max(0, Number(it.precio_unitario || 0)),
      tiempo_entrega_dias: Math.max(0, Math.trunc(Number(it.tiempo_entrega_dias || 0))),
      cantidad_minima_pedido: Math.max(0.001, Number(it.cantidad_minima_pedido || 1)),
      activo: Boolean(it.activo),
    }));
  const ids = cleaned.map((i) => i.id_producto);
  const unique = new Set(ids);
  if (unique.size !== ids.length) throw new Error("Hay productos duplicados en la asignación del proveedor");
  if (ids.length > 0) {
    const existentes = await prisma.producto.findMany({ where: { id_producto: { in: ids } }, select: { id_producto: true } });
    if (existentes.length !== ids.length) throw new Error("Uno o más productos seleccionados no existen");
  }

  await prisma.$transaction(async (tx) => {
    // Remove offers not present anymore
    await tx.proveedor_producto.deleteMany({
      where: { id_proveedor: idProveedor, ...(ids.length ? { id_producto: { notIn: ids } } : {}) },
    });
    for (const it of cleaned) {
      await tx.proveedor_producto.upsert({
        where: { id_proveedor_id_producto: { id_proveedor: idProveedor, id_producto: it.id_producto } },
        update: {
          precio_unitario: new Prisma.Decimal(it.precio_unitario.toFixed(2)),
          tiempo_entrega_dias: it.tiempo_entrega_dias,
          cantidad_minima_pedido: new Prisma.Decimal(it.cantidad_minima_pedido),
          activo: it.activo,
        },
        create: {
          id_proveedor: idProveedor,
          id_producto: it.id_producto,
          precio_unitario: new Prisma.Decimal(it.precio_unitario.toFixed(2)),
          tiempo_entrega_dias: it.tiempo_entrega_dias,
          cantidad_minima_pedido: new Prisma.Decimal(it.cantidad_minima_pedido),
          vigencia_desde: new Date(),
          activo: it.activo,
        },
      });
    }
  });

  await logEvent({ userId: user.id, tipoCodigo: "PROVEEDOR_ACTUALIZADO", entidad: "proveedor_producto", entidadId: idProveedor, accion: "UPSERT", descripcion: `Productos asignados al proveedor ${proveedor.razon_social}: ${cleaned.length}`, datosNuevos: { proveedor: idProveedor, productos: cleaned.map((c) => c.id_producto) } });
  revalidatePath("/proveedores");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/productos");
}

export async function createOrder(formData: FormData) {
  const user = await requirePerm("ordenes.crear");
  const idProveedor = Number(formData.get("id_proveedor"));
  const itemsRaw = String(formData.get("items") || "").trim();
  let items: { id_producto: number; cantidad: number; precio_unitario: number }[] = [];
  if (itemsRaw) {
    try { items = JSON.parse(itemsRaw); } catch { items = []; }
  } else {
    // backward compat (single item)
    const idProducto = Number(formData.get("id_producto"));
    const cantidad = Number(formData.get("cantidad"));
    const precio = Number(formData.get("precio_unitario"));
    if (idProducto && cantidad > 0) items = [{ id_producto: idProducto, cantidad, precio_unitario: precio }];
  }
  items = items
    .map((it) => ({
      id_producto: Number(it.id_producto),
      cantidad: Number(it.cantidad),
      precio_unitario: Number(it.precio_unitario),
    }))
    .filter((it) => it.id_producto > 0 && it.cantidad > 0 && it.precio_unitario >= 0);
  if (!idProveedor) throw new Error("Selecciona un proveedor");
  if (items.length === 0) throw new Error("Agrega al menos un producto a la orden");
  const uniqueIds = new Set(items.map((i) => i.id_producto));
  if (uniqueIds.size !== items.length) throw new Error("La orden tiene productos duplicados");

  const proveedor = await prisma.proveedor.findUnique({ where: { id_proveedor: idProveedor } });
  if (!proveedor) throw new Error("Proveedor no encontrado");
  if (!proveedor.activo) throw new Error("El proveedor seleccionado está inactivo");

  const [productos, offers] = await Promise.all([
    prisma.producto.findMany({ where: { id_producto: { in: items.map((i) => i.id_producto) } }, select: { id_producto: true, nombre: true, activo: true } }),
    prisma.proveedor_producto.findMany({ where: { id_proveedor: idProveedor, id_producto: { in: items.map((i) => i.id_producto) } } }),
  ]);
  const prodMap = new Map(productos.map((p) => [p.id_producto, p]));
  const offerMap = new Map(offers.map((o) => [o.id_producto, o]));

  for (const it of items) {
    const prod = prodMap.get(it.id_producto);
    if (!prod) throw new Error("Uno de los productos seleccionados no existe");
    if (!prod.activo) throw new Error(`El producto "${prod.nombre}" está inactivo`);
    const offer = offerMap.get(it.id_producto);
    if (!offer || !offer.activo) {
      throw new Error(`El proveedor "${proveedor.razon_social}" no suministra el producto "${prod.nombre}"`);
    }
    const min = Number(offer.cantidad_minima_pedido);
    if (min > 0 && it.cantidad < min) {
      throw new Error(`La cantidad de "${prod.nombre}" es menor al mínimo del proveedor (${min})`);
    }
    // Usar precio de oferta si no se envió uno válido
    if (!(it.precio_unitario > 0)) {
      it.precio_unitario = Number(offer.precio_unitario);
    }
  }

  const umbral = await prisma.parametro.findUnique({ where: { nombre: "umbral_aprobacion_monto" } }).catch(() => null);
  const umbralValor = umbral ? parseFloat(String(umbral.valor)) : 50000;
  const monto = items.reduce((a, it) => a + it.cantidad * it.precio_unitario, 0);
  const estado = monto > umbralValor ? "PENDIENTE" : "ENVIADA";
  const count = await prisma.orden_compra.count();
  const numero = `OC-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  const order = await prisma.$transaction(async (tx) => {
    const oc = await tx.orden_compra.create({
      data: {
        id_proveedor: idProveedor,
        id_usuario_crea: user.id,
        numero_orden: numero,
        estado,
        monto_total: new Prisma.Decimal(monto.toFixed(2)),
        umbral_aplicado: new Prisma.Decimal(umbralValor.toFixed(2)),
        fecha_envio: estado === "ENVIADA" ? new Date() : null,
        observaciones: String(formData.get("observaciones") || "").trim() || null,
      },
    });
    for (const it of items) {
      const sub = it.cantidad * it.precio_unitario;
      await tx.detalle_orden.create({
        data: {
          id_orden: oc.id_orden,
          id_producto: it.id_producto,
          cantidad: new Prisma.Decimal(it.cantidad),
          precio_unitario: new Prisma.Decimal(it.precio_unitario),
          subtotal: new Prisma.Decimal(sub.toFixed(2)),
        },
      });
      const inv = await tx.inventario.findFirst({ where: { id_producto: it.id_producto } });
      if (inv) {
        await tx.inventario.update({
          where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } },
          data: { cantidad_en_transito: { increment: new Prisma.Decimal(it.cantidad) }, fecha_actualizacion: new Date() },
        });
      }
    }
    return oc;
  });

  await logEvent({ userId: user.id, tipoCodigo: "ORDEN_CREADA", entidad: "orden_compra", entidadId: order.id_orden, accion: "INSERT", descripcion: `Orden ${numero} creada (${estado}) con ${items.length} producto(s) por RD$ ${monto.toFixed(2)}`, datosNuevos: { numero, estado, monto, items: items.length } });
  revalidatePath("/ordenes");
  revalidatePath("/inventario");
  return { id: order.id_orden, numero, estado };
}

export async function approveOrder(formData: FormData) {
  const user = await requirePerm("ordenes.aprobar");
  const id = Number(formData.get("id_orden"));
  const order = await prisma.orden_compra.findUnique({ where: { id_orden: id } });
  if (!order) throw new Error("Orden no encontrada");
  if (order.estado !== "PENDIENTE") throw new Error("Solo se pueden aprobar órdenes pendientes");
  if (order.id_usuario_crea === user.id) throw new Error("El creador no puede aprobar su propia orden");
  await prisma.orden_compra.update({
    where: { id_orden: id },
    data: { estado: "ENVIADA", id_usuario_aprueba: user.id, fecha_aprobacion: new Date(), fecha_envio: new Date() },
  });
  await logEvent({ userId: user.id, tipoCodigo: "ORDEN_APROBADA", entidad: "orden_compra", entidadId: id, accion: "APROBAR", descripcion: `Orden ${order.numero_orden} aprobada y enviada`, datosAnteriores: { estado: order.estado }, datosNuevos: { estado: "ENVIADA" } });
  revalidatePath(`/ordenes/${id}`);
  revalidatePath("/ordenes");
  revalidatePath("/");
}

export async function rejectOrder(formData: FormData) {
  const user = await requirePerm("ordenes.aprobar");
  const id = Number(formData.get("id_orden"));
  const motivo = String(formData.get("motivo") || "").trim();
  if (!motivo) throw new Error("Debe indicar un motivo de rechazo");
  const order = await prisma.orden_compra.findUnique({ where: { id_orden: id }, include: { detalle_orden: true } });
  if (!order) throw new Error("Orden no encontrada");
  if (order.estado !== "PENDIENTE") throw new Error("Solo se pueden rechazar órdenes pendientes");
  await prisma.$transaction(async (tx) => {
    await tx.orden_compra.update({ where: { id_orden: id }, data: { estado: "CANCELADA", id_usuario_aprueba: user.id, fecha_aprobacion: new Date(), motivo_rechazo: motivo } });
    for (const d of order.detalle_orden) {
      const inv = await tx.inventario.findFirst({ where: { id_producto: d.id_producto } });
      if (inv) {
        const newTransit = Math.max(0, num(inv.cantidad_en_transito) - num(d.cantidad));
        await tx.inventario.update({ where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } }, data: { cantidad_en_transito: new Prisma.Decimal(newTransit), fecha_actualizacion: new Date() } });
      }
    }
  });
  await logEvent({ userId: user.id, tipoCodigo: "ORDEN_RECHAZADA", entidad: "orden_compra", entidadId: id, accion: "RECHAZAR", descripcion: `Orden ${order.numero_orden} rechazada: ${motivo}`, datosAnteriores: { estado: order.estado }, datosNuevos: { estado: "CANCELADA", motivo } });
  revalidatePath(`/ordenes/${id}`);
  revalidatePath("/ordenes");
  revalidatePath("/inventario");
  revalidatePath("/");
}

export async function confirmOrder(formData: FormData) {
  const user = await requirePerm("ordenes.confirmar");
  const id = Number(formData.get("id_orden"));
  const order = await prisma.orden_compra.findUnique({ where: { id_orden: id } });
  if (!order || order.estado !== "ENVIADA") throw new Error("Solo se pueden confirmar órdenes enviadas");
  await prisma.orden_compra.update({ where: { id_orden: id }, data: { estado: "CONFIRMADA" } });
  await logEvent({ userId: user.id, tipoCodigo: "ORDEN_CONFIRMADA", entidad: "orden_compra", entidadId: id, accion: "CONFIRMAR", descripcion: `Orden ${order.numero_orden} confirmada por proveedor`, datosAnteriores: { estado: "ENVIADA" }, datosNuevos: { estado: "CONFIRMADA" } });
  revalidatePath(`/ordenes/${id}`);
  revalidatePath("/ordenes");
  revalidatePath("/");
}

export async function receiveOrder(formData: FormData) {
  const user = await requirePerm("ordenes.recibir");
  const id = Number(formData.get("id_orden"));
  const cantidades = formData.getAll("cantidad_recibida").map((v) => Number(v));
  const detalleIds = formData.getAll("id_detalle").map((v) => Number(v));
  const lotes = formData.getAll("numero_lote").map((v) => String(v || "").trim());

  const order = await prisma.orden_compra.findUnique({ where: { id_orden: id }, include: { detalle_orden: true } });
  if (!order) throw new Error("Orden no encontrada");
  if (!["ENVIADA", "CONFIRMADA", "PARCIALMENTE_RECIBIDA"].includes(order.estado)) throw new Error("Estado no permite recepción");

  const prevMovs = await prisma.movimiento.findMany({
    where: { id_orden: id, tipo: "ENTRADA" },
    select: { id_producto: true, cantidad: true },
  });
  const recibidoPrevio = new Map<number, number>();
  for (const m of prevMovs) recibidoPrevio.set(m.id_producto, (recibidoPrevio.get(m.id_producto) || 0) + Number(m.cantidad));

  let newStatus: string = order.estado;
  await prisma.$transaction(async (tx) => {
    let allComplete = true;
    let anyReceived = false;
    for (let i = 0; i < order.detalle_orden.length; i++) {
      const d = order.detalle_orden[i];
      const idx = detalleIds.indexOf(Number(d.id_detalle));
      const qty = idx >= 0 ? (cantidades[idx] || 0) : 0;
      const pedida = num(d.cantidad);
      const yaRecibida = recibidoPrevio.get(d.id_producto) || 0;
      const pendiente = Math.max(pedida - yaRecibida, 0);

      if (qty < 0) throw new Error("La cantidad recibida no puede ser negativa");
      if (qty > pendiente) {
        throw new Error(`La cantidad recibida supera lo pendiente (${pendiente}).`);
      }

      const recibidaAcumulada = yaRecibida + qty;
      if (recibidaAcumulada < pedida) allComplete = false;
      if (qty <= 0) continue;

      anyReceived = true;

      const inv = await tx.inventario.findFirst({ where: { id_producto: d.id_producto } });
      const almacenId = inv?.id_almacen ?? 1;
      // lot
      const numeroLote = lotes[idx] || `LOT-${order.numero_orden}-${d.id_producto}`;
      const existingLot = await tx.lote.findUnique({ where: { numero_lote: numeroLote } }).catch(() => null);
      let loteId: number;
      if (existingLot) {
        await tx.lote.update({ where: { id_lote: existingLot.id_lote }, data: { cantidad_disponible: { increment: new Prisma.Decimal(qty) } } });
        loteId = existingLot.id_lote;
      } else {
        const lote = await tx.lote.create({ data: { id_producto: d.id_producto, id_almacen: almacenId, numero_lote: numeroLote, cantidad_disponible: new Prisma.Decimal(qty), estado: "VIGENTE", id_usuario: user.id } });
        loteId = lote.id_lote;
      }
      // inventory
      if (inv) {
        const newTransit = Math.max(0, num(inv.cantidad_en_transito) - qty);
        await tx.inventario.update({ where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } }, data: { existencia: { increment: new Prisma.Decimal(qty) }, cantidad_en_transito: new Prisma.Decimal(newTransit), fecha_actualizacion: new Date() } });
      } else {
        await tx.inventario.create({ data: { id_producto: d.id_producto, id_almacen: almacenId, existencia: new Prisma.Decimal(qty), cantidad_en_transito: new Prisma.Decimal(0), punto_reorden: new Prisma.Decimal(10), stock_seguridad: new Prisma.Decimal(5), stock_maximo: new Prisma.Decimal(100), demanda_diaria_promedio: new Prisma.Decimal(1) } });
      }
      // movement
      await tx.movimiento.create({ data: { id_producto: d.id_producto, id_almacen: almacenId, id_lote: loteId, id_usuario: user.id, id_orden: id, tipo: "ENTRADA", cantidad: new Prisma.Decimal(qty), documento: order.numero_orden, motivo: "Recepción de orden de compra", observaciones: `Lote ${numeroLote}` } });
    }
    if (!anyReceived) throw new Error("Debe indicar al menos una cantidad recibida");
    newStatus = allComplete ? "RECIBIDA" : "PARCIALMENTE_RECIBIDA";
    await tx.orden_compra.update({ where: { id_orden: id }, data: { estado: newStatus } });
  });

  const updated = await prisma.orden_compra.findUnique({ where: { id_orden: id } });
  await logEvent({ userId: user.id, tipoCodigo: "RECEPCION_MERCANCIA", entidad: "orden_compra", entidadId: id, accion: "RECEPCION", descripcion: `Recepción registrada para ${order.numero_orden}. Estado: ${updated?.estado}`, datosAnteriores: { estado: order.estado }, datosNuevos: { estado: updated?.estado } });
  revalidatePath(`/ordenes/${id}`);
  revalidatePath("/ordenes");
  revalidatePath("/inventario");
  revalidatePath("/bitacora");
  revalidatePath("/");
  return { estado: (updated?.estado || newStatus) as string };
}

export async function cancelOrder(formData: FormData) {
  const user = await requirePerm("ordenes.cancelar");
  const id = Number(formData.get("id_orden"));
  const motivo = String(formData.get("motivo") || "").trim();
  if (!motivo) throw new Error("Debe indicar un motivo de cancelación");
  const order = await prisma.orden_compra.findUnique({ where: { id_orden: id }, include: { detalle_orden: true } });
  if (!order) throw new Error("Orden no encontrada");
  if (["RECIBIDA", "CANCELADA"].includes(order.estado)) throw new Error("La orden no puede cancelarse en su estado actual");
  await prisma.$transaction(async (tx) => {
    await tx.orden_compra.update({ where: { id_orden: id }, data: { estado: "CANCELADA", motivo_rechazo: motivo } });
    for (const d of order.detalle_orden) {
      const inv = await tx.inventario.findFirst({ where: { id_producto: d.id_producto } });
      if (inv) {
        const newTransit = Math.max(0, num(inv.cantidad_en_transito) - num(d.cantidad));
        await tx.inventario.update({ where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } }, data: { cantidad_en_transito: new Prisma.Decimal(newTransit), fecha_actualizacion: new Date() } });
      }
    }
  });
  await logEvent({ userId: user.id, tipoCodigo: "ORDEN_CANCELADA", entidad: "orden_compra", entidadId: id, accion: "CANCELAR", descripcion: `Orden ${order.numero_orden} cancelada: ${motivo}`, datosAnteriores: { estado: order.estado }, datosNuevos: { estado: "CANCELADA", motivo } });
  revalidatePath(`/ordenes/${id}`);
  revalidatePath("/ordenes");
  revalidatePath("/inventario");
  revalidatePath("/");
}

export async function createSale(formData: FormData) {
  const user = await requirePerm("ventas.crear");
  const idCliente = Number(formData.get("id_cliente"));
  const idProducto = Number(formData.get("id_producto"));
  const cantidad = Number(formData.get("cantidad"));
  const precio = Number(formData.get("precio_unitario"));
  const precioOriginal = Number(formData.get("precio_original") || precio);
  const almacenId = Number(formData.get("id_almacen") || 1);
  const descuento = Number(formData.get("descuento") || 0);
  const tipoComprobante = String(formData.get("tipo_comprobante") || "CONSUMIDOR_FINAL");
  const metodoPago = String(formData.get("metodo_pago") || "EFECTIVO");
  const pagoDetalleRaw = String(formData.get("pago_detalle") || "").trim();
  const montoRecibido = formData.get("monto_recibido") ? Number(formData.get("monto_recibido")) : null;
  const esCotizacion = tipoComprobante === "COTIZACION" || String(formData.get("es_cotizacion")||"") === "true";

  const { getSettings, setSettings } = await import("@/lib/settings");
  const settings = await getSettings();
  const itbisPct = Number(settings.factura_itbis_default || 18) / 100;

  const subtotal = Math.max(cantidad * precio - descuento, 0);
  const impuesto = subtotal * itbisPct;
  const total = subtotal + impuesto;

  const count = await prisma.factura.count();
  const numero = esCotizacion
    ? `COT-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`
    : `FAC-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  let ncf: string | null = null;
  if (!esCotizacion) {
    const isFiscal = tipoComprobante === "VALOR_FISCAL";
    const prefKey = isFiscal ? "factura_prefijo_fiscal" : "factura_prefijo_consumidor";
    const seqKey = isFiscal ? "factura_secuencia_fiscal" : "factura_secuencia_consumidor";
    const prefix = settings[prefKey] || (isFiscal ? "B01" : "B02");
    const seq = Number(settings[seqKey] || "1");
    ncf = `${prefix}${String(seq).padStart(8, "0")}`;
    await setSettings([{ clave: seqKey, valor: String(seq + 1) }]);
  }

  let pagoDetalle: Prisma.InputJsonValue | null = null;
  if (pagoDetalleRaw) { try { pagoDetalle = JSON.parse(pagoDetalleRaw) as Prisma.InputJsonValue; } catch { pagoDetalle = null; } }
  const cambio = montoRecibido != null ? Math.max(montoRecibido - total, 0) : null;

  const factura = await prisma.$transaction(async (tx) => {
    if (!esCotizacion) {
      const inv = await tx.inventario.findFirst({ where: { id_producto: idProducto, id_almacen: almacenId } });
      if (!inv || num(inv.existencia) < cantidad) throw new Error("Existencia insuficiente para realizar la venta");
    }
    const fac = await tx.factura.create({
      data: {
        numero_factura: numero,
        id_cliente: idCliente,
        id_almacen: almacenId,
        id_usuario: user.id,
        subtotal: new Prisma.Decimal(subtotal.toFixed(2)),
        impuesto: new Prisma.Decimal(impuesto.toFixed(2)),
        total: new Prisma.Decimal(total.toFixed(2)),
        estado: esCotizacion ? "COTIZACION" : "PAGADA",
        tipo_comprobante: tipoComprobante,
        ncf,
        metodo_pago: metodoPago,
        monto_recibido: montoRecibido != null ? new Prisma.Decimal(montoRecibido.toFixed(2)) : null,
        cambio: cambio != null ? new Prisma.Decimal(cambio.toFixed(2)) : null,
        descuento: new Prisma.Decimal(descuento.toFixed(2)),
        pago_detalle: pagoDetalle ?? undefined,
        observaciones: String(formData.get("observaciones") || "").trim() || null,
      },
    });
    await tx.detalle_factura.create({
      data: {
        id_factura: fac.id_factura,
        id_producto: idProducto,
        cantidad: new Prisma.Decimal(cantidad),
        precio_unitario: new Prisma.Decimal(precio),
        subtotal: new Prisma.Decimal(subtotal.toFixed(2)),
        descuento: new Prisma.Decimal(descuento.toFixed(2)),
        precio_original: new Prisma.Decimal(precioOriginal.toFixed(2)),
        precio_modificado: Math.abs(precio - precioOriginal) > 0.001,
        modificado_por: Math.abs(precio - precioOriginal) > 0.001 ? user.id : null,
        motivo_cambio_precio: Math.abs(precio - precioOriginal) > 0.001 ? String(formData.get("motivo_cambio_precio") || "Ajuste de precio en venta").trim() : null,
      },
    });
    if (!esCotizacion) {
      await tx.inventario.update({ where: { id_producto_id_almacen: { id_producto: idProducto, id_almacen: almacenId } }, data: { existencia: { decrement: new Prisma.Decimal(cantidad) }, fecha_actualizacion: new Date() } });
      await tx.movimiento.create({ data: { id_producto: idProducto, id_almacen: almacenId, id_usuario: user.id, id_factura: fac.id_factura, tipo: "SALIDA", cantidad: new Prisma.Decimal(cantidad), documento: numero, motivo: "Venta / despacho a cliente" } });
    }
    return fac;
  });

  await logEvent({ userId: user.id, tipoCodigo: esCotizacion ? "COTIZACION_CREADA" : "FACTURA_CREADA", entidad: "factura", entidadId: factura.id_factura, accion: "INSERT", descripcion: `${esCotizacion ? "Cotización" : "Factura"} ${numero} creada por RD$ ${total.toFixed(2)}${ncf ? " NCF "+ncf : ""}`, datosNuevos: { numero, total, estado: factura.estado, ncf, metodoPago, tipoComprobante } });
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/");
  return { id: factura.id_factura, numero, ncf, total, estado: factura.estado };
}

export async function cancelSale(formData: FormData) {
  const user = await requirePerm("ventas.crear");
  const id = Number(formData.get("id_factura"));
  const motivo = String(formData.get("motivo") || "").trim() || "Cancelación solicitada";
  const fac = await prisma.factura.findUnique({ where: { id_factura: id }, include: { detalle_factura: true } });
  if (!fac) throw new Error("Factura no encontrada");
  if (fac.estado === "ANULADA") throw new Error("La factura ya está anulada");
  await prisma.$transaction(async (tx) => {
    await tx.factura.update({ where: { id_factura: id }, data: { estado: "ANULADA", observaciones: motivo } });
    for (const d of fac.detalle_factura) {
      await tx.inventario.updateMany({ where: { id_producto: d.id_producto, id_almacen: fac.id_almacen }, data: { existencia: { increment: d.cantidad }, fecha_actualizacion: new Date() } });
      await tx.movimiento.create({ data: { id_producto: d.id_producto, id_almacen: fac.id_almacen, id_usuario: user.id, id_factura: id, tipo: "ENTRADA", cantidad: d.cantidad, documento: fac.numero_factura, motivo: `Anulación de factura: ${motivo}` } });
    }
  });
  await logEvent({ userId: user.id, tipoCodigo: "FACTURA_ANULADA", entidad: "factura", entidadId: id, accion: "CANCELAR", descripcion: `Factura ${fac.numero_factura} anulada: ${motivo}`, datosAnteriores: { estado: fac.estado }, datosNuevos: { estado: "ANULADA" } });
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/");
}

export async function saveConfig(formData: FormData) {
  const user = await requireUser();
  const entries = [
    { nombre: "umbral_aprobacion_monto", valor: String(formData.get("umbral_aprobacion_monto") || "50000"), tipo_dato: "NUMERO", descripcion: "Monto a partir del cual la orden requiere aprobación" },
    { nombre: "dias_alerta_confirmacion", valor: String(formData.get("dias_alerta_confirmacion") || "3"), tipo_dato: "NUMERO", descripcion: "Días sin confirmación antes de alertar seguimiento" },
  ];
  for (const e of entries) {
    await prisma.parametro.upsert({
      where: { nombre: e.nombre },
      update: { valor: e.valor, id_usuario_modifica: user.id },
      create: { nombre: e.nombre, valor: e.valor, tipo_dato: e.tipo_dato, descripcion: e.descripcion, activo: true, id_usuario_modifica: user.id },
    });
  }
  await logEvent({ userId: user.id, tipoCodigo: "CONFIG_ACTUALIZADA", entidad: "parametro", entidadId: null, accion: "UPDATE", descripcion: "Parámetros de configuración actualizados" });
  revalidatePath("/configuracion");
}

export async function createUser(formData: FormData) {
  const admin = await requirePerm("usuarios.ver");
  const bcrypt = await import("bcryptjs");
  const username = String(formData.get("username")||"").trim();
  const nombre = String(formData.get("nombre")||"").trim();
  const apellido = String(formData.get("apellido")||"").trim();
  const email = String(formData.get("email")||"").trim() || `sin-correo-${Date.now()}@azuracloud.local`;
  const password = String(formData.get("password")||"Azura123!");
  const id_rol = Number(formData.get("id_rol"));
  const hash = await bcrypt.hash(password, 10);
  const u = await prisma.usuario.create({ data: { username, nombre, apellido: apellido || nombre, email, contrasena_hash: hash, id_rol, activo: true, intentos_fallidos: 0, bloqueado: false } });
  await logEvent({ userId: admin.id, tipoCodigo: "CONFIG_ACTUALIZADA", entidad: "usuario", entidadId: u.id_usuario, accion: "INSERT", descripcion: `Usuario creado: ${username}` });
  revalidatePath("/usuarios");
}

export async function toggleUser(formData: FormData) {
  const admin = await requirePerm("usuarios.ver");
  const id = Number(formData.get("id_usuario"));
  const u = await prisma.usuario.findUnique({ where: { id_usuario: id } });
  if (!u) throw new Error("Usuario no encontrado");
  await prisma.usuario.update({ where: { id_usuario: id }, data: { activo: !u.activo } });
  await logEvent({ userId: admin.id, tipoCodigo: "CONFIG_ACTUALIZADA", entidad: "usuario", entidadId: id, accion: "UPDATE", descripcion: `Usuario ${u.username} ${!u.activo ? "activado" : "desactivado"}` });
  revalidatePath("/usuarios");
}


export async function saveSettingsAction(formData: FormData) {
  const user = await requirePerm("config.ver");
  const entries: { clave: string; valor: string; tipo?: string }[] = [];
  for (const [key, value] of Array.from(formData.entries())) {
    if (key === "_section") continue;
    entries.push({ clave: key, valor: String(value) });
  }
  const { setSettings } = await import("@/lib/settings");
  await setSettings(entries);
  // sync key params to PARAMETRO for backward compat
  for (const e of entries) {
    const existing = await prisma.parametro.findUnique({ where: { nombre: e.clave } }).catch(() => null);
    if (existing) {
      await prisma.parametro.update({ where: { id_parametro: existing.id_parametro }, data: { valor: e.valor, id_usuario_modifica: user.id } });
    }
  }
  await logEvent({ userId: user.id, tipoCodigo: "CONFIG_ACTUALIZADA", entidad: "settings", accion: "UPDATE", descripcion: `Configuración actualizada (${entries.length} claves)`, datosNuevos: Object.fromEntries(entries.map(e=>[e.clave,e.valor])) });
  revalidatePath("/configuracion");
  revalidatePath("/");
}

export async function updateRolePermissions(formData: FormData) {
  const user = await requirePerm("usuarios.ver");
  const id_rol = Number(formData.get("id_rol"));
  const codes = formData.getAll("perm").map(String);
  const role = await prisma.rol.findUnique({ where: { id_rol } });
  if (!role) throw new Error("Rol no encontrado");
  const perms = await prisma.permiso.findMany({ where: { codigo: { in: codes } } });
  await prisma.rol_permiso.deleteMany({ where: { id_rol } });
  if (perms.length > 0) {
    await prisma.rol_permiso.createMany({ data: perms.map((p) => ({ id_rol, id_permiso: p.id_permiso })), skipDuplicates: true });
  }
  await logEvent({ userId: user.id, tipoCodigo: "CONFIG_ACTUALIZADA", entidad: "rol_permiso", entidadId: id_rol, accion: "UPDATE", descripcion: `Permisos actualizados para rol ${role.nombre}`, datosNuevos: { permisos: codes } });
  revalidatePath("/roles");
  revalidatePath("/usuarios");
}






