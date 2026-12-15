"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession, can, type Permission } from "@/lib/auth";
import {
  resolveEffectiveCriteria,
  type CategoryCriterionConfig,
  type CategoryNode,
  type CriterionAutoField,
  type CriterionCatalogItem,
  type CriterionDirection,
  type CriterionLevel,
  type CriterionOriginType,
} from "@/lib/scoring-engine";

async function requirePerm(perm: Permission) {
  const s = await getSession();
  if (!s) throw new Error("No autenticado");
  const dbPerms = await prisma.rol_permiso.findMany({
    where: { id_rol: s.rolId },
    include: { permiso: true },
  });
  if (dbPerms.length > 0) {
    const codes = new Set(dbPerms.map((rp) => rp.permiso.codigo));
    if (!codes.has(perm) && !codes.has("*")) {
      throw new Error("No tienes permiso para realizar esta acción");
    }
    return s;
  }
  if (!can(s, perm)) throw new Error("No tienes permiso para realizar esta acción");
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

function slugCodigo(raw: string) {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);
}

export async function createCriterion(formData: FormData) {
  const user = await requirePerm("criterios.editar");
  const nombre = String(formData.get("nombre") || "").trim();
  if (!nombre) throw new Error("El nombre del criterio es obligatorio");
  const codigoRaw = String(formData.get("codigo") || "").trim();
  const codigo = slugCodigo(codigoRaw || nombre);
  if (!codigo) throw new Error("El código del criterio es obligatorio");

  const escalaMin = Number(formData.get("escala_min") ?? 0);
  const escalaMax = Number(formData.get("escala_max") ?? 100);
  if (!Number.isFinite(escalaMin) || !Number.isFinite(escalaMax) || escalaMax <= escalaMin) {
    throw new Error("La escala máxima debe ser mayor a la escala mínima");
  }

  const direccion = String(formData.get("direccion") || "MAYOR_MEJOR") as CriterionDirection;
  if (!["MAYOR_MEJOR", "MENOR_MEJOR"].includes(direccion)) throw new Error("Dirección inválida");

  const tipoOrigen = String(formData.get("tipo_origen") || "MANUAL") as CriterionOriginType;
  if (!["MANUAL", "AUTOMATICO"].includes(tipoOrigen)) throw new Error("Tipo de origen inválido");

  const campoAutoRaw = String(formData.get("campo_auto") || "").trim();
  const campoAuto = tipoOrigen === "AUTOMATICO" ? (campoAutoRaw as CriterionAutoField) : null;
  if (
    tipoOrigen === "AUTOMATICO" &&
    !["PRECIO_OFERTA", "PLAZO_ENTREGA", "CANTIDAD_MINIMA", "CUMPLIMIENTO_HISTORICO"].includes(String(campoAuto))
  ) {
    throw new Error("Selecciona el campo automático origen para criterios automáticos");
  }

  const existing = await prisma.criterio_evaluacion.findUnique({ where: { codigo } });
  if (existing) throw new Error(`Ya existe un criterio con el código ${codigo}`);

  const created = await prisma.criterio_evaluacion.create({
    data: {
      codigo,
      nombre,
      descripcion: String(formData.get("descripcion") || "").trim() || null,
      escala_min: new Prisma.Decimal(escalaMin.toFixed(2)),
      escala_max: new Prisma.Decimal(escalaMax.toFixed(2)),
      unidad: String(formData.get("unidad") || "").trim() || null,
      direccion,
      tipo_origen: tipoOrigen,
      campo_auto: campoAuto,
      activo: formData.get("activo") !== "false" && formData.get("activo") !== "off",
    },
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "criterio_evaluacion",
    entidadId: created.id_criterio,
    accion: "INSERT",
    descripcion: `Criterio creado: ${created.nombre} (${created.codigo})`,
    datosNuevos: created,
  });

  revalidatePath("/criterios");
  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/proveedores");
}

export async function updateCriterion(formData: FormData) {
  const user = await requirePerm("criterios.editar");
  const id = Number(formData.get("id_criterio"));
  if (!id) throw new Error("Criterio inválido");
  const before = await prisma.criterio_evaluacion.findUnique({ where: { id_criterio: id } });
  if (!before) throw new Error("Criterio no encontrado");

  const nombre = String(formData.get("nombre") || "").trim();
  if (!nombre) throw new Error("El nombre del criterio es obligatorio");
  const escalaMin = Number(formData.get("escala_min") ?? 0);
  const escalaMax = Number(formData.get("escala_max") ?? 100);
  if (!Number.isFinite(escalaMin) || !Number.isFinite(escalaMax) || escalaMax <= escalaMin) {
    throw new Error("La escala máxima debe ser mayor a la escala mínima");
  }

  const direccion = String(formData.get("direccion") || "MAYOR_MEJOR") as CriterionDirection;
  const tipoOrigen = String(formData.get("tipo_origen") || "MANUAL") as CriterionOriginType;
  const campoAutoRaw = String(formData.get("campo_auto") || "").trim();
  const campoAuto = tipoOrigen === "AUTOMATICO" ? (campoAutoRaw as CriterionAutoField) : null;
  if (
    tipoOrigen === "AUTOMATICO" &&
    !["PRECIO_OFERTA", "PLAZO_ENTREGA", "CANTIDAD_MINIMA", "CUMPLIMIENTO_HISTORICO"].includes(String(campoAuto))
  ) {
    throw new Error("Selecciona el campo automático origen para criterios automáticos");
  }

  const updated = await prisma.criterio_evaluacion.update({
    where: { id_criterio: id },
    data: {
      nombre,
      descripcion: String(formData.get("descripcion") || "").trim() || null,
      escala_min: new Prisma.Decimal(escalaMin.toFixed(2)),
      escala_max: new Prisma.Decimal(escalaMax.toFixed(2)),
      unidad: String(formData.get("unidad") || "").trim() || null,
      direccion,
      tipo_origen: tipoOrigen,
      campo_auto: campoAuto,
      activo: formData.get("activo") === "true" || formData.get("activo") === "on",
    },
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "criterio_evaluacion",
    entidadId: id,
    accion: "UPDATE",
    descripcion: `Criterio actualizado: ${updated.nombre}`,
    datosAnteriores: before,
    datosNuevos: updated,
  });

  revalidatePath("/criterios");
  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/proveedores");
  revalidatePath("/inventario");
  revalidatePath("/");
}

export async function createCategory(formData: FormData) {
  const user = await requirePerm("categorias.editar");
  const nombre = String(formData.get("nombre") || "").trim();
  if (!nombre) throw new Error("El nombre de la categoría es obligatorio");
  const parentIdRaw = Number(formData.get("parent_id") || 0);
  const parentId = parentIdRaw > 0 ? parentIdRaw : null;

  const exists = await prisma.categoria.findUnique({ where: { nombre } });
  if (exists) throw new Error(`Ya existe una categoría llamada "${nombre}"`);

  const created = await prisma.categoria.create({
    data: {
      nombre,
      descripcion: String(formData.get("descripcion") || "").trim() || null,
      parent_id: parentId,
      activo: formData.get("activo") !== "false" && formData.get("activo") !== "off",
    },
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "categoria",
    entidadId: created.id_categoria,
    accion: "INSERT",
    descripcion: `Categoría creada: ${created.nombre}`,
    datosNuevos: created,
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
}

export async function updateCategory(formData: FormData) {
  const user = await requirePerm("categorias.editar");
  const id = Number(formData.get("id_categoria"));
  if (!id) throw new Error("Categoría inválida");
  const before = await prisma.categoria.findUnique({ where: { id_categoria: id } });
  if (!before) throw new Error("Categoría no encontrada");

  const nombre = String(formData.get("nombre") || "").trim();
  if (!nombre) throw new Error("El nombre de la categoría es obligatorio");
  const parentIdRaw = Number(formData.get("parent_id") || 0);
  const parentId = parentIdRaw > 0 ? parentIdRaw : null;

  if (parentId === id) throw new Error("Una categoría no puede ser subcategoría de sí misma");
  if (parentId) {
    // Check cycle
    const allCats = await prisma.categoria.findMany({ select: { id_categoria: true, parent_id: true } });
    const pMap = new Map(allCats.map((c) => [c.id_categoria, c.parent_id]));
    let curr: number | null = parentId;
    const seen = new Set<number>([id]);
    while (curr != null) {
      if (seen.has(curr)) throw new Error("Jerarquía inválida: genera un ciclo de subcategorías");
      seen.add(curr);
      curr = pMap.get(curr) ?? null;
    }
  }

  const updated = await prisma.categoria.update({
    where: { id_categoria: id },
    data: {
      nombre,
      descripcion: String(formData.get("descripcion") || "").trim() || null,
      parent_id: parentId,
      activo: formData.get("activo") === "true" || formData.get("activo") === "on",
    },
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "categoria",
    entidadId: id,
    accion: "UPDATE",
    descripcion: `Categoría actualizada: ${updated.nombre}`,
    datosAnteriores: before,
    datosNuevos: updated,
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/inventario");
  revalidatePath("/");
}

export async function saveCategoryCriteria(formData: FormData) {
  const user = await requirePerm("criterios.editar");
  const idCategoria = Number(formData.get("id_categoria"));
  if (!idCategoria) throw new Error("Categoría inválida");
  const cat = await prisma.categoria.findUnique({ where: { id_categoria: idCategoria } });
  if (!cat) throw new Error("Categoría no encontrada");

  const raw = String(formData.get("items") || "[]");
  let parsed: Array<{
    id_criterio: number;
    peso: number;
    nivel: string;
    obligatorio: boolean;
    valor_minimo_aceptable: number | null;
  }> = [];
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Formato inválido de criterios");
  }

  const cleaned = parsed.map((it) => ({
    id_criterio: Number(it.id_criterio),
    peso: Number(it.peso),
    nivel: String(it.nivel || "MEDIO"),
    obligatorio: Boolean(it.obligatorio) || String(it.nivel) === "CRITICO",
    valor_minimo_aceptable:
      it.valor_minimo_aceptable !== null && it.valor_minimo_aceptable !== undefined && String(it.valor_minimo_aceptable) !== ""
        ? Number(it.valor_minimo_aceptable)
        : null,
  }));

  // If subcategory has parent criteria, check effective sum vs direct sum:
  // If direct items are saved, validate direct items have no negatives/duplicates.
  // If category is root (no parent) OR user configures full set on subcategory, validate effective sum === 100% when effective criteria > 0.
  const allCats = await prisma.categoria.findMany({ select: { id_categoria: true, nombre: true, parent_id: true } });
  const catMap = new Map<number, CategoryNode>(allCats.map((c) => [c.id_categoria, c]));
  const existingAllCatCrits = await prisma.categoria_criterio.findMany({ where: { id_categoria: { not: idCategoria } } });
  const catalogRows = await prisma.criterio_evaluacion.findMany();
  const catalogMap = new Map<number, CriterionCatalogItem>(
    catalogRows.map((c) => [
      c.id_criterio,
      {
        id_criterio: c.id_criterio,
        codigo: c.codigo,
        nombre: c.nombre,
        descripcion: c.descripcion,
        escala_min: Number(c.escala_min),
        escala_max: Number(c.escala_max),
        unidad: c.unidad,
        direccion: c.direccion as CriterionDirection,
        tipo_origen: c.tipo_origen as CriterionOriginType,
        campo_auto: (c.campo_auto as CriterionAutoField | null) || null,
        activo: c.activo,
      },
    ])
  );

  // Check duplicates and individual weights
  const seen = new Set<number>();
  for (const it of cleaned) {
    if (!it.id_criterio || !catalogMap.has(it.id_criterio)) throw new Error("Criterio no encontrado en el catálogo");
    if (seen.has(it.id_criterio)) throw new Error("Hay criterios duplicados en la configuración");
    seen.add(it.id_criterio);
    if (!Number.isFinite(it.peso) || it.peso < 0 || it.peso > 100) {
      throw new Error("Los pesos deben estar entre 0% y 100%");
    }
  }

  const simulatedCatCrits: CategoryCriterionConfig[] = [
    ...existingAllCatCrits.map((cc) => ({
      id_categoria: cc.id_categoria,
      id_criterio: cc.id_criterio,
      peso: Number(cc.peso),
      nivel: cc.nivel as CriterionLevel,
      obligatorio: cc.obligatorio,
      valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null,
      activo: cc.activo,
    })),
    ...cleaned.map((it) => ({
      id_categoria: idCategoria,
      id_criterio: it.id_criterio,
      peso: it.peso,
      nivel: it.nivel as CriterionLevel,
      obligatorio: it.obligatorio,
      valor_minimo_aceptable: it.valor_minimo_aceptable,
      activo: true,
    })),
  ];

  const effective = resolveEffectiveCriteria({
    productId: -1,
    categoryId: idCategoria,
    categoriesMap: catMap,
    categoryCriteria: simulatedCatCrits,
    productCriteria: [],
    criteriaCatalog: catalogMap,
  });

  if (effective.criterios.length > 0 && Math.abs(effective.sumaPesosConfigurada - 100) > 0.05) {
    throw new Error(
      `La suma de pesos efectivos para "${cat.nombre}" debe ser 100% (actual: ${effective.sumaPesosConfigurada.toFixed(2)}%).`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.categoria_criterio.deleteMany({ where: { id_categoria: idCategoria } });
    for (const it of cleaned) {
      await tx.categoria_criterio.create({
        data: {
          id_categoria: idCategoria,
          id_criterio: it.id_criterio,
          peso: new Prisma.Decimal(it.peso.toFixed(2)),
          nivel: it.nivel,
          obligatorio: it.obligatorio,
          valor_minimo_aceptable:
            it.valor_minimo_aceptable !== null ? new Prisma.Decimal(it.valor_minimo_aceptable.toFixed(2)) : null,
          activo: true,
        },
      });
    }
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "categoria_criterio",
    entidadId: idCategoria,
    accion: "UPSERT",
    descripcion: `Criterios de categoría "${cat.nombre}" actualizados (${cleaned.length} propios)`,
    datosNuevos: cleaned,
  });

  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/inventario");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/");
}

export async function saveProductCriteria(formData: FormData) {
  const user = await requirePerm("criterios.editar");
  const idProducto = Number(formData.get("id_producto"));
  if (!idProducto) throw new Error("Producto inválido");
  const prod = await prisma.producto.findUnique({ where: { id_producto: idProducto } });
  if (!prod) throw new Error("Producto no encontrado");

  const raw = String(formData.get("items") || "[]");
  let parsed: Array<{
    id_criterio: number;
    peso: number;
    nivel: string;
    obligatorio: boolean;
    valor_minimo_aceptable: number | null;
    excluir: boolean;
  }> = [];
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Formato inválido de criterios del producto");
  }

  const cleaned = parsed.map((it) => ({
    id_criterio: Number(it.id_criterio),
    peso: Number(it.peso || 0),
    nivel: String(it.nivel || "MEDIO"),
    obligatorio: Boolean(it.obligatorio) || String(it.nivel) === "CRITICO",
    valor_minimo_aceptable:
      it.valor_minimo_aceptable !== null && it.valor_minimo_aceptable !== undefined && String(it.valor_minimo_aceptable) !== ""
        ? Number(it.valor_minimo_aceptable)
        : null,
    excluir: Boolean(it.excluir),
  }));

  // Validate non-excluded items & check effective total after inheritance
  const seen = new Set<number>();
  for (const it of cleaned) {
    if (!it.id_criterio) throw new Error("Criterio inválido");
    if (seen.has(it.id_criterio)) throw new Error("Hay criterios duplicados en la configuración del producto");
    seen.add(it.id_criterio);
    if (!it.excluir && (!Number.isFinite(it.peso) || it.peso < 0 || it.peso > 100)) {
      throw new Error("Los pesos deben estar entre 0% y 100%");
    }
  }

  const [allCats, catCrits, catalogRows] = await Promise.all([
    prisma.categoria.findMany({ select: { id_categoria: true, nombre: true, parent_id: true } }),
    prisma.categoria_criterio.findMany(),
    prisma.criterio_evaluacion.findMany(),
  ]);

  const effective = resolveEffectiveCriteria({
    productId: idProducto,
    categoryId: prod.id_categoria,
    categoriesMap: new Map(allCats.map((c) => [c.id_categoria, c])),
    categoryCriteria: catCrits.map((cc) => ({
      id_categoria: cc.id_categoria,
      id_criterio: cc.id_criterio,
      peso: Number(cc.peso),
      nivel: cc.nivel as CriterionLevel,
      obligatorio: cc.obligatorio,
      valor_minimo_aceptable: cc.valor_minimo_aceptable != null ? Number(cc.valor_minimo_aceptable) : null,
      activo: cc.activo,
    })),
    productCriteria: cleaned.map((pc) => ({
      id_producto: idProducto,
      id_criterio: pc.id_criterio,
      peso: pc.peso,
      nivel: pc.nivel as CriterionLevel,
      obligatorio: pc.obligatorio,
      valor_minimo_aceptable: pc.valor_minimo_aceptable,
      excluir: pc.excluir,
      activo: true,
    })),
    criteriaCatalog: new Map(
      catalogRows.map((c) => [
        c.id_criterio,
        {
          id_criterio: c.id_criterio,
          codigo: c.codigo,
          nombre: c.nombre,
          descripcion: c.descripcion,
          escala_min: Number(c.escala_min),
          escala_max: Number(c.escala_max),
          unidad: c.unidad,
          direccion: c.direccion as CriterionDirection,
          tipo_origen: c.tipo_origen as CriterionOriginType,
          campo_auto: (c.campo_auto as CriterionAutoField | null) || null,
          activo: c.activo,
        },
      ])
    ),
  });

  if (effective.criterios.length > 0 && Math.abs(effective.sumaPesosConfigurada - 100) > 0.05) {
    throw new Error(
      `La suma de pesos efectivos para "${prod.nombre}" (heredados + propios) debe ser 100% (actual: ${effective.sumaPesosConfigurada.toFixed(2)}%).`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.producto_criterio.deleteMany({ where: { id_producto: idProducto } });
    for (const it of cleaned) {
      await tx.producto_criterio.create({
        data: {
          id_producto: idProducto,
          id_criterio: it.id_criterio,
          peso: new Prisma.Decimal(it.peso.toFixed(2)),
          nivel: it.nivel,
          obligatorio: it.obligatorio,
          valor_minimo_aceptable:
            it.valor_minimo_aceptable !== null ? new Prisma.Decimal(it.valor_minimo_aceptable.toFixed(2)) : null,
          excluir: it.excluir,
          activo: true,
        },
      });
    }
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "producto_criterio",
    entidadId: idProducto,
    accion: "UPSERT",
    descripcion: `Criterios de producto "${prod.nombre}" actualizados (${effective.criterios.length} activos)`,
    datosNuevos: cleaned,
  });

  revalidatePath("/productos");
  revalidatePath("/proveedores");
  revalidatePath("/inventario");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/");
}

export async function saveSupplierProductCriteria(formData: FormData) {
  const user = await requirePerm("proveedores.evaluar");
  const idProveedor = Number(formData.get("id_proveedor"));
  const idProducto = Number(formData.get("id_producto"));
  if (!idProveedor || !idProducto) throw new Error("Proveedor o producto inválido");

  const offer = await prisma.proveedor_producto.findUnique({
    where: { id_proveedor_id_producto: { id_proveedor: idProveedor, id_producto: idProducto } },
    include: { proveedor: true, producto: true },
  });
  if (!offer) throw new Error("El proveedor no tiene oferta registrada para este producto");

  const raw = String(formData.get("items") || "[]");
  let parsed: Array<{ id_criterio: number; valor: number | null; fuente: string; nota: string }> = [];
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Formato inválido de valores");
  }

  const catalog = await prisma.criterio_evaluacion.findMany();
  const catMap = new Map(catalog.map((c) => [c.id_criterio, c]));

  const seen = new Set<number>();
  const validItems: Array<{ id_criterio: number; valor: number; fuente: string; nota: string | null }> = [];
  for (const it of parsed) {
    const idCrit = Number(it.id_criterio);
    if (!idCrit || !catMap.has(idCrit)) continue;
    if (seen.has(idCrit)) throw new Error("Criterio duplicado");
    seen.add(idCrit);
    if (it.valor === null || it.valor === undefined || String(it.valor) === "") continue;
    const val = Number(it.valor);
    const crit = catMap.get(idCrit)!;
    const min = Number(crit.escala_min);
    const max = Number(crit.escala_max);
    if (!Number.isFinite(val) || val < min || val > max) {
      throw new Error(`El valor para "${crit.nombre}" debe estar entre ${min} y ${max}`);
    }
    validItems.push({
      id_criterio: idCrit,
      valor: val,
      fuente: String(it.fuente || "MANUAL").trim() || "MANUAL",
      nota: String(it.nota || "").trim() || null,
    });
  }

  await prisma.$transaction(async (tx) => {
    // Delete values for criteria sent as empty, upsert valid ones
    const sentCritIds = parsed.map((p) => Number(p.id_criterio)).filter((n) => n > 0);
    if (sentCritIds.length > 0) {
      await tx.proveedor_producto_criterio.deleteMany({
        where: {
          id_proveedor: idProveedor,
          id_producto: idProducto,
          id_criterio: { in: sentCritIds },
        },
      });
    }
    for (const it of validItems) {
      await tx.proveedor_producto_criterio.create({
        data: {
          id_proveedor: idProveedor,
          id_producto: idProducto,
          id_criterio: it.id_criterio,
          valor: new Prisma.Decimal(it.valor.toFixed(2)),
          fuente: it.fuente,
          nota: it.nota,
          id_usuario: user.id,
          fecha_registro: new Date(),
        },
      });
    }
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "EVALUACION_REGISTRADA",
    entidad: "proveedor_producto_criterio",
    entidadId: `${idProveedor}-${idProducto}`,
    accion: "UPSERT",
    descripcion: `Evaluación por criterios registrada para ${offer.proveedor.razon_social} en ${offer.producto.nombre}`,
    datosNuevos: validItems,
  });

  revalidatePath("/proveedores");
  revalidatePath("/inventario");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/reportes/proveedores");
  revalidatePath("/");
}

export async function saveOrderSupplierEvaluation(formData: FormData) {
  const user = await requirePerm("proveedores.evaluar");
  const idProveedor = Number(formData.get("id_proveedor"));
  const idOrden = Number(formData.get("id_orden") || 0);
  const productIds = String(formData.get("product_ids") || "")
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => n > 0);
  if (!idProveedor || productIds.length === 0) throw new Error("Datos de evaluación inválidos");

  if (idOrden) {
    const ya = await prisma.evaluacion.findFirst({ where: { id_orden: idOrden, tipo: "POST_RECEPCION" }, select: { id_evaluacion: true } });
    if (ya) throw new Error("Esta orden ya tiene una evaluación de suplidor registrada.");
  }

  const raw = String(formData.get("items") || "[]");
  let parsed: Array<{ id_criterio: number; valor: number | null; fuente: string; nota: string }> = [];
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Formato inválido de valores");
  }

  const catalog = await prisma.criterio_evaluacion.findMany();
  const catMap = new Map(catalog.map((c) => [c.id_criterio, c]));

  const seen = new Set<number>();
  const validItems: Array<{ id_criterio: number; valor: number; fuente: string; nota: string | null }> = [];
  for (const it of parsed) {
    const idCrit = Number(it.id_criterio);
    if (!idCrit || !catMap.has(idCrit)) continue;
    if (seen.has(idCrit)) throw new Error("Criterio duplicado");
    seen.add(idCrit);
    if (it.valor === null || it.valor === undefined || String(it.valor) === "") continue;
    const val = Number(it.valor);
    const crit = catMap.get(idCrit)!;
    const min = Number(crit.escala_min);
    const max = Number(crit.escala_max);
    if (!Number.isFinite(val) || val < min || val > max) {
      throw new Error(`El valor para "${crit.nombre}" debe estar entre ${min} y ${max}`);
    }
    validItems.push({
      id_criterio: idCrit,
      valor: val,
      fuente: String(it.fuente || "MANUAL").trim() || "MANUAL",
      nota: String(it.nota || "").trim() || null,
    });
  }

  await prisma.$transaction(async (tx) => {
    for (const idProducto of productIds) {
      const sentCritIds = parsed.map((p) => Number(p.id_criterio)).filter((n) => n > 0);
      if (sentCritIds.length > 0) {
        await tx.proveedor_producto_criterio.deleteMany({
          where: { id_proveedor: idProveedor, id_producto: idProducto, id_criterio: { in: sentCritIds } },
        });
      }
      for (const it of validItems) {
        await tx.proveedor_producto_criterio.create({
          data: {
            id_proveedor: idProveedor,
            id_producto: idProducto,
            id_criterio: it.id_criterio,
            valor: new Prisma.Decimal(it.valor.toFixed(2)),
            fuente: it.fuente,
            nota: it.nota,
            id_usuario: user.id,
            fecha_registro: new Date(),
          },
        });
      }
    }
  });

  if (idOrden) {
    await prisma.evaluacion.create({
      data: {
        id_orden: idOrden,
        id_proveedor: idProveedor,
        tipo: "POST_RECEPCION",
        estado: "COMPLETA",
        regla_resumen: "Evaluación manual del suplidor al finalizar la orden",
        observaciones: "Valores aplicados de forma igualitaria a los productos de la orden",
        puntaje_total: new Prisma.Decimal(0),
        snapshot_json: { productIds, valores: validItems.length } as unknown as Prisma.InputJsonValue,
      },
    });
  }

  await logEvent({
    userId: user.id,
    tipoCodigo: "EVALUACION_REGISTRADA",
    entidad: "proveedor_producto_criterio",
    entidadId: String(idProveedor),
    accion: "UPSERT",
    descripcion: `Evaluación de criterios registrada desde orden para proveedor ${idProveedor} (${productIds.length} producto(s))`,
    datosNuevos: { productIds, valores: validItems.length, idOrden: idOrden || null },
  });

  revalidatePath("/proveedores");
  revalidatePath("/inventario");
  revalidatePath("/ordenes");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/reportes/proveedores");
  revalidatePath("/");
}

export async function deleteCriterio(formData: FormData) {
  const user = await requirePerm("criterios.editar");
  const id = Number(formData.get("id_criterio"));
  const force = String(formData.get("forzar") || "") === "true";
  if (!id) throw new Error("Criterio inválido");

  const crit = await prisma.criterio_evaluacion.findUnique({
    where: { id_criterio: id },
    include: {
      _count: {
        select: {
          categoria_criterio: true,
          producto_criterio: true,
          proveedor_producto_criterio: true,
          evaluacion_detalle: true,
        },
      },
    },
  });
  if (!crit) throw new Error("Criterio no encontrado");

  const usos = crit._count;
  const totalUsos = usos.categoria_criterio + usos.producto_criterio + usos.proveedor_producto_criterio;
  const enHistorial = usos.evaluacion_detalle;

  if (totalUsos > 0 && !force) {
    throw new Error(
      `No se puede eliminar "${crit.nombre}" porque está en uso (categorías: ${usos.categoria_criterio}, productos: ${usos.producto_criterio}, valores proveedor-producto: ${usos.proveedor_producto_criterio}). Desactívalo o confirma eliminación en cascada.`
    );
  }
  if (enHistorial > 0 && !force) {
    throw new Error(
      `No se puede eliminar "${crit.nombre}" porque tiene historial de evaluaciones (${enHistorial} detalle(s)). Desactívalo o confirma eliminación en cascada.`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.proveedor_producto_criterio.deleteMany({ where: { id_criterio: id } });
    await tx.producto_criterio.deleteMany({ where: { id_criterio: id } });
    await tx.categoria_criterio.deleteMany({ where: { id_criterio: id } });
    // evaluacion_detalle.id_criterio queda NULL por FK onDelete SetNull
    await tx.criterio_evaluacion.delete({ where: { id_criterio: id } });
  });

  await logEvent({
    userId: user.id,
    tipoCodigo: "CRITERIO_ACTUALIZADO",
    entidad: "criterio_evaluacion",
    entidadId: id,
    accion: "DELETE",
    descripcion: `Criterio "${crit.nombre}" eliminado${force ? " en cascada" : ""}`,
    datosAnteriores: { codigo: crit.codigo, nombre: crit.nombre, usos },
  });

  revalidatePath("/criterios");
  revalidatePath("/categorias");
  revalidatePath("/productos");
  revalidatePath("/proveedores");
  revalidatePath("/inventario");
  revalidatePath("/ordenes/nueva");
  revalidatePath("/");
}
