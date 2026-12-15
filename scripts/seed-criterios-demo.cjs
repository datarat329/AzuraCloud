const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // 1. Permissions & role mappings
  const perms = [
    ["criterios.ver", "Ver catálogo y configuración de criterios", "criterios"],
    ["criterios.editar", "Crear/editar criterios y asignar pesos por categoría/producto", "criterios"],
    ["categorias.editar", "Crear/editar categorías y subcategorías", "productos"],
    ["proveedores.evaluar", "Registrar evaluación de criterios por proveedor y producto", "proveedores"],
  ];
  for (const [codigo, descripcion, modulo] of perms) {
    await prisma.permiso.upsert({
      where: { codigo },
      update: { descripcion, modulo },
      create: { codigo, descripcion, modulo },
    });
  }

  const roles = await prisma.rol.findMany();
  const permRows = await prisma.permiso.findMany({
    where: { codigo: { in: perms.map((p) => p[0]) } },
  });
  const permByCode = new Map(permRows.map((p) => [p.codigo, p.id_permiso]));

  for (const r of roles) {
    let grantCodes = [];
    if (["ADMINISTRADOR", "GERENTE GENERAL"].includes(r.nombre)) {
      grantCodes = perms.map((p) => p[0]);
    } else if (r.nombre === "JEFE DE COMPRAS") {
      grantCodes = ["criterios.ver", "criterios.editar", "proveedores.evaluar"];
    } else if (r.nombre === "ALMACENISTA") {
      grantCodes = ["criterios.ver"];
    }
    for (const c of grantCodes) {
      const id_permiso = permByCode.get(c);
      if (!id_permiso) continue;
      await prisma.rol_permiso
        .create({ data: { id_rol: r.id_rol, id_permiso } })
        .catch(() => {});
    }
  }

  // 2. Event types
  const eventTypes = [
    ["CRITERIO_ACTUALIZADO", "Criterio o configuración de evaluación modificada", "criterios"],
    ["EVALUACION_REGISTRADA", "Evaluación de proveedor registrada", "proveedores"],
  ];
  for (const [codigo, descripcion, modulo] of eventTypes) {
    await prisma.tipo_evento.upsert({
      where: { codigo },
      update: { descripcion, modulo },
      create: { codigo, descripcion, modulo },
    });
  }

  // 3. Migrate legacy 0-1 evaluations to 0-100 scale
  const legacyEvals = await prisma.evaluacion.findMany();
  for (const ev of legacyEvals) {
    const tot = Number(ev.puntaje_total);
    if (tot > 0 && tot <= 1.5) {
      await prisma.evaluacion.update({
        where: { id_evaluacion: ev.id_evaluacion },
        data: {
          puntaje_total: Number((tot * 100).toFixed(2)),
          tipo: "ORDEN",
          estado: "COMPLETA",
          regla_resumen: "Evaluación histórica migrada a escala 0-100",
        },
      });
    }
  }

  // 4. Categories & Subcategories
  const catInsumos = await prisma.categoria.upsert({
    where: { nombre: "Insumos de Producción" },
    update: { descripcion: "Materias primas e ingredientes base de producción", activo: true, parent_id: null },
    create: { nombre: "Insumos de Producción", descripcion: "Materias primas e ingredientes base de producción", activo: true },
  });
  const catEmpaques = await prisma.categoria.upsert({
    where: { nombre: "Empaques" },
    update: { descripcion: "Bolsas, cajas y material de empaque", activo: true, parent_id: null },
    create: { nombre: "Empaques", descripcion: "Bolsas, cajas y material de empaque", activo: true },
  });
  const catEquipos = await prisma.categoria.upsert({
    where: { nombre: "Equipos y Activos" },
    update: { descripcion: "Maquinaria, hornos, batidoras y activos fijos", activo: true, parent_id: null },
    create: { nombre: "Equipos y Activos", descripcion: "Maquinaria, hornos, batidoras y activos fijos", activo: true },
  });

  // Link food ingredient subcategories under Insumos de Producción
  for (const subName of ["Granos", "Lacteos", "Aceites", "Panaderia"]) {
    await prisma.categoria.updateMany({
      where: { nombre: subName },
      data: { parent_id: catInsumos.id_categoria },
    });
  }

  const allCats = await prisma.categoria.findMany();
  const catByName = new Map(allCats.map((c) => [c.nombre, c]));

  // 5. Catalog of evaluation criteria
  const criteriaDefs = [
    {
      codigo: "PRECIO_OFERTA",
      nombre: "Precio ofertado",
      descripcion: "Precio unitario de la oferta vigente del proveedor para el producto",
      escala_min: 0,
      escala_max: 100000,
      unidad: "RD$",
      direccion: "MENOR_MEJOR",
      tipo_origen: "AUTOMATICO",
      campo_auto: "PRECIO_OFERTA",
    },
    {
      codigo: "PLAZO_ENTREGA",
      nombre: "Tiempo de entrega",
      descripcion: "Días estimados desde la emisión de la orden hasta la entrega",
      escala_min: 0,
      escala_max: 60,
      unidad: "días",
      direccion: "MENOR_MEJOR",
      tipo_origen: "AUTOMATICO",
      campo_auto: "PLAZO_ENTREGA",
    },
    {
      codigo: "CANTIDAD_MINIMA",
      nombre: "Cantidad mínima (MOQ)",
      descripcion: "Cantidad mínima de pedido exigida por el proveedor",
      escala_min: 1,
      escala_max: 1000,
      unidad: "unds",
      direccion: "MENOR_MEJOR",
      tipo_origen: "AUTOMATICO",
      campo_auto: "CANTIDAD_MINIMA",
    },
    {
      codigo: "CUMPLIMIENTO_HIST",
      nombre: "Cumplimiento histórico",
      descripcion: "Porcentaje de órdenes recibidas sin incidencias",
      escala_min: 0,
      escala_max: 100,
      unidad: "%",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "AUTOMATICO",
      campo_auto: "CUMPLIMIENTO_HISTORICO",
    },
    {
      codigo: "CALIDAD_INSUMO",
      nombre: "Calidad e higiene del insumo",
      descripcion: "Evaluación sensorial, pureza, empaque primario y certificaciones",
      escala_min: 0,
      escala_max: 5,
      unidad: "pts",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "MANUAL",
      campo_auto: null,
    },
    {
      codigo: "FRESCURA_VIDA_UTIL",
      nombre: "Frescura / vida útil restante",
      descripcion: "Porcentaje de vida útil disponible al momento de la entrega",
      escala_min: 0,
      escala_max: 100,
      unidad: "%",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "MANUAL",
      campo_auto: null,
    },
    {
      codigo: "RESISTENCIA_EMPAQUE",
      nombre: "Resistencia y acabado de empaque",
      descripcion: "Calidad del material, sellado, impresión y resistencia estructural",
      escala_min: 0,
      escala_max: 100,
      unidad: "pts",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "MANUAL",
      campo_auto: null,
    },
    {
      codigo: "GARANTIA_MESES",
      nombre: "Garantía técnica",
      descripcion: "Meses de cobertura de garantía oficial sobre defectos y fallas",
      escala_min: 0,
      escala_max: 36,
      unidad: "meses",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "MANUAL",
      campo_auto: null,
    },
    {
      codigo: "SERVICIO_TECNICO",
      nombre: "Servicio técnico y repuestos",
      descripcion: "Disponibilidad de soporte postventa, instalación y repuestos locales",
      escala_min: 0,
      escala_max: 5,
      unidad: "pts",
      direccion: "MAYOR_MEJOR",
      tipo_origen: "MANUAL",
      campo_auto: null,
    },
  ];

  const critByCode = new Map();
  for (const cd of criteriaDefs) {
    const row = await prisma.criterio_evaluacion.upsert({
      where: { codigo: cd.codigo },
      update: {
        nombre: cd.nombre,
        descripcion: cd.descripcion,
        escala_min: cd.escala_min,
        escala_max: cd.escala_max,
        unidad: cd.unidad,
        direccion: cd.direccion,
        tipo_origen: cd.tipo_origen,
        campo_auto: cd.campo_auto,
        activo: true,
      },
      create: { ...cd, activo: true },
    });
    critByCode.set(row.codigo, row.id_criterio);
  }

  async function setCategoryCriteria(catId, list) {
    await prisma.categoria_criterio.deleteMany({ where: { id_categoria: catId } });
    for (const item of list) {
      await prisma.categoria_criterio.create({
        data: {
          id_categoria: catId,
          id_criterio: critByCode.get(item.code),
          peso: item.peso,
          nivel: item.nivel,
          obligatorio: item.obligatorio ?? item.nivel === "CRITICO",
          valor_minimo_aceptable: item.min ?? null,
          activo: true,
        },
      });
    }
  }

  // Insumos de Producción (inherited by Granos, Aceites, Panaderia)
  await setCategoryCriteria(catInsumos.id_categoria, [
    { code: "CALIDAD_INSUMO", peso: 35, nivel: "CRITICO", obligatorio: true, min: 3.5 },
    { code: "PRECIO_OFERTA", peso: 30, nivel: "ALTO", obligatorio: false },
    { code: "PLAZO_ENTREGA", peso: 20, nivel: "MEDIO", obligatorio: false },
    { code: "CUMPLIMIENTO_HIST", peso: 15, nivel: "ALTO", obligatorio: false },
  ]);

  // Lacteos subcategory overrides to emphasize freshness
  const catLacteos = catByName.get("Lacteos");
  if (catLacteos) {
    await setCategoryCriteria(catLacteos.id_categoria, [
      { code: "CALIDAD_INSUMO", peso: 25, nivel: "CRITICO", obligatorio: true, min: 4.0 },
      { code: "FRESCURA_VIDA_UTIL", peso: 25, nivel: "CRITICO", obligatorio: true, min: 70 },
      { code: "PRECIO_OFERTA", peso: 20, nivel: "ALTO", obligatorio: false },
      { code: "PLAZO_ENTREGA", peso: 20, nivel: "ALTO", obligatorio: false },
      { code: "CUMPLIMIENTO_HIST", peso: 10, nivel: "MEDIO", obligatorio: false },
    ]);
  }

  // Empaques
  await setCategoryCriteria(catEmpaques.id_categoria, [
    { code: "PRECIO_OFERTA", peso: 40, nivel: "ALTO", obligatorio: false },
    { code: "RESISTENCIA_EMPAQUE", peso: 30, nivel: "CRITICO", obligatorio: true, min: 75 },
    { code: "PLAZO_ENTREGA", peso: 15, nivel: "MEDIO", obligatorio: false },
    { code: "CANTIDAD_MINIMA", peso: 15, nivel: "BAJO", obligatorio: false },
  ]);

  // Equipos y Activos
  await setCategoryCriteria(catEquipos.id_categoria, [
    { code: "GARANTIA_MESES", peso: 35, nivel: "CRITICO", obligatorio: true, min: 12 },
    { code: "SERVICIO_TECNICO", peso: 30, nivel: "CRITICO", obligatorio: true, min: 3.5 },
    { code: "PRECIO_OFERTA", peso: 20, nivel: "MEDIO", obligatorio: false },
    { code: "PLAZO_ENTREGA", peso: 15, nivel: "BAJO", obligatorio: false },
  ]);

  // General categories
  for (const name of ["Abarrotes", "Bebidas", "Enlatados", "Limpieza", "Snacks"]) {
    const c = catByName.get(name);
    if (!c) continue;
    await setCategoryCriteria(c.id_categoria, [
      { code: "PRECIO_OFERTA", peso: 40, nivel: "ALTO", obligatorio: false },
      { code: "PLAZO_ENTREGA", peso: 25, nivel: "MEDIO", obligatorio: false },
      { code: "CALIDAD_INSUMO", peso: 20, nivel: "ALTO", obligatorio: true, min: 3.0 },
      { code: "CUMPLIMIENTO_HIST", peso: 15, nivel: "BAJO", obligatorio: false },
    ]);
  }

  // 6. Demo products for Empaques & Equipos
  const almacen = await prisma.almacen.findFirst({ orderBy: { id_almacen: "asc" } });
  const almacenId = almacen?.id_almacen || 1;

  const extraProducts = [
    {
      codigo: "EMP-001",
      nombre: "Bolsas Kraft Panadería (100u)",
      id_categoria: catEmpaques.id_categoria,
      unidad_medida: "Paquete",
      costo_estandar: 260,
      es_perecedero: false,
      existencia: 6,
      reorden: 20,
      max: 80,
    },
    {
      codigo: "EMP-002",
      nombre: "Cajas para Postres 8x8",
      id_categoria: catEmpaques.id_categoria,
      unidad_medida: "Paquete",
      costo_estandar: 340,
      es_perecedero: false,
      existencia: 4,
      reorden: 15,
      max: 60,
    },
    {
      codigo: "EQP-001",
      nombre: "Batidora Industrial 20L",
      id_categoria: catEquipos.id_categoria,
      unidad_medida: "Unidad",
      costo_estandar: 45000,
      es_perecedero: false,
      existencia: 0,
      reorden: 1,
      max: 3,
    },
  ];

  for (const ep of extraProducts) {
    const prod = await prisma.producto.upsert({
      where: { codigo: ep.codigo },
      update: {
        nombre: ep.nombre,
        id_categoria: ep.id_categoria,
        unidad_medida: ep.unidad_medida,
        costo_estandar: ep.costo_estandar,
        activo: true,
      },
      create: {
        codigo: ep.codigo,
        nombre: ep.nombre,
        id_categoria: ep.id_categoria,
        unidad_medida: ep.unidad_medida,
        costo_estandar: ep.costo_estandar,
        es_perecedero: ep.es_perecedero,
        activo: true,
      },
    });
    await prisma.inventario.upsert({
      where: { id_producto_id_almacen: { id_producto: prod.id_producto, id_almacen: almacenId } },
      update: {
        existencia: ep.existencia,
        punto_reorden: ep.reorden,
        stock_maximo: ep.max,
        stock_seguridad: Math.max(1, Math.round(ep.reorden * 0.3)),
      },
      create: {
        id_producto: prod.id_producto,
        id_almacen: almacenId,
        existencia: ep.existencia,
        cantidad_en_transito: 0,
        punto_reorden: ep.reorden,
        stock_seguridad: Math.max(1, Math.round(ep.reorden * 0.3)),
        stock_maximo: ep.max,
        demanda_diaria_promedio: 1,
      },
    });
  }

  // Product-level override example on HAR-001 (Harina de Trigo 2lb)
  const harina = await prisma.producto.findUnique({ where: { codigo: "HAR-001" } });
  if (harina) {
    await prisma.producto_criterio.deleteMany({ where: { id_producto: harina.id_producto } });
    await prisma.producto_criterio.createMany({
      data: [
        {
          id_producto: harina.id_producto,
          id_criterio: critByCode.get("CALIDAD_INSUMO"),
          peso: 40,
          nivel: "CRITICO",
          obligatorio: true,
          valor_minimo_aceptable: 4.0,
          excluir: false,
          activo: true,
        },
        {
          id_producto: harina.id_producto,
          id_criterio: critByCode.get("PRECIO_OFERTA"),
          peso: 25,
          nivel: "ALTO",
          obligatorio: false,
          excluir: false,
          activo: true,
        },
      ],
    });
  }

  // 7. Offers (proveedor_producto) and Criteria Values (proveedor_producto_criterio)
  const allProds = await prisma.producto.findMany();
  const prodByCode = new Map(allProds.map((p) => [p.codigo, p]));

  // Suppliers:
  // 1: Distribuidora Norte SRL
  // 2: Suministros del Sur SA
  // 3: Distribuidora del Caribe SRL
  // 4: Suplidora Nacional SA
  // 5: Almacenes La Fuente
  // 6: Comercial El Progreso
  // 7: Importadora Antillana
  const offerSpecs = [
    // HAR-001 (Harina de Trigo): Caribe wins on quality+delivery despite slightly higher price than La Fuente
    {
      code: "HAR-001",
      provId: 3,
      precio: 89.0,
      plazo: 2,
      moq: 10,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.8, fuente: "AUDITORIA", nota: "Proteína estable 12%, lote certificado" },
        { crit: "CUMPLIMIENTO_HIST", val: 95, fuente: "HISTORICO", nota: "Referencia histórica inicial" },
      ],
    },
    {
      code: "HAR-001",
      provId: 5,
      precio: 85.0,
      plazo: 5,
      moq: 25,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 3.6, fuente: "MUESTRA", nota: "Menor granulometría (incumple mínimo 4.0)" },
        { crit: "CUMPLIMIENTO_HIST", val: 78, fuente: "HISTORICO", nota: "Retrasos previos" },
      ],
    },
    {
      code: "HAR-001",
      provId: 4,
      precio: 92.0,
      plazo: 3,
      moq: 10,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.3, fuente: "MUESTRA", nota: "Buena calidad estándar" },
        { crit: "CUMPLIMIENTO_HIST", val: 88, fuente: "HISTORICO", nota: "Cumplimiento regular" },
      ],
    },

    // AZU-001 (Azúcar Refinada): shares Caribe (3), Nacional (4), La Fuente (5)
    {
      code: "AZU-001",
      provId: 3,
      precio: 170.0,
      plazo: 2,
      moq: 10,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.7, fuente: "AUDITORIA", nota: "Empaque sellado sin humedad" },
        { crit: "CUMPLIMIENTO_HIST", val: 94, fuente: "HISTORICO", nota: "Entregas puntuales" },
      ],
    },
    {
      code: "AZU-001",
      provId: 4,
      precio: 168.0,
      plazo: 4,
      moq: 15,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.2, fuente: "MANUAL", nota: "Buena pureza" },
        { crit: "CUMPLIMIENTO_HIST", val: 85, fuente: "HISTORICO", nota: "Sin novedades" },
      ],
    },
    {
      code: "AZU-001",
      provId: 5,
      precio: 165.0,
      plazo: 6,
      moq: 20,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 3.9, fuente: "MANUAL", nota: "Calidad aceptable" },
        { crit: "CUMPLIMIENTO_HIST", val: 80, fuente: "HISTORICO", nota: "Plazo largo" },
      ],
    },

    // EMP-001 (Bolsas Kraft): La Fuente (5) WINS here over Caribe (3)! Same suppliers, opposite winner!
    {
      code: "EMP-001",
      provId: 5,
      precio: 240.0,
      plazo: 2,
      moq: 5,
      vals: [
        { crit: "RESISTENCIA_EMPAQUE", val: 94, fuente: "MUESTRA", nota: "Papel 90g alta resistencia" },
      ],
    },
    {
      code: "EMP-001",
      provId: 3,
      precio: 285.0,
      plazo: 4,
      moq: 15,
      vals: [
        { crit: "RESISTENCIA_EMPAQUE", val: 82, fuente: "MUESTRA", nota: "Acabado estándar" },
      ],
    },

    // EMP-002 (Cajas para Postres): La Fuente (5) vs Caribe (3)
    {
      code: "EMP-002",
      provId: 5,
      precio: 320.0,
      plazo: 2,
      moq: 5,
      vals: [
        { crit: "RESISTENCIA_EMPAQUE", val: 91, fuente: "MUESTRA", nota: "Cartón grado alimenticio" },
      ],
    },
    {
      code: "EMP-002",
      provId: 3,
      precio: 350.0,
      plazo: 3,
      moq: 10,
      vals: [
        { crit: "RESISTENCIA_EMPAQUE", val: 85, fuente: "MUESTRA", nota: "Buen troquelado" },
      ],
    },

    // EQP-001 (Batidora Industrial): El Progreso (6) wins; Antillana (7) is cheaper but fails warranty/service minimums!
    {
      code: "EQP-001",
      provId: 6,
      precio: 48000.0,
      plazo: 4,
      moq: 1,
      vals: [
        { crit: "GARANTIA_MESES", val: 24, fuente: "COTIZACION", nota: "Garantía oficial 2 años en sitio" },
        { crit: "SERVICIO_TECNICO", val: 4.8, fuente: "AUDITORIA", nota: "Taller autorizado y repuestos en Santiago" },
      ],
    },
    {
      code: "EQP-001",
      provId: 7,
      precio: 41000.0,
      plazo: 7,
      moq: 1,
      vals: [
        { crit: "GARANTIA_MESES", val: 6, fuente: "COTIZACION", nota: "Solo 6 meses limitada (incumple mínimo 12)" },
        { crit: "SERVICIO_TECNICO", val: 3.0, fuente: "MANUAL", nota: "Sin repuestos locales inmediatos" },
      ],
    },

    // LEC-001 (Leche Evaporada - Lacteos subcategory with Freshness)
    {
      code: "LEC-001",
      provId: 1,
      precio: 80.0,
      plazo: 2,
      moq: 12,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.7, fuente: "AUDITORIA", nota: "Cadena de almacenamiento verificada" },
        { crit: "FRESCURA_VIDA_UTIL", val: 92, fuente: "MUESTRA", nota: "Vencimiento > 11 meses" },
      ],
    },
    {
      code: "LEC-001",
      provId: 4,
      precio: 78.0,
      plazo: 4,
      moq: 20,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.1, fuente: "MANUAL", nota: "Calidad estándar" },
        { crit: "FRESCURA_VIDA_UTIL", val: 76, fuente: "MUESTRA", nota: "Lote con 8 meses de vida útil" },
      ],
    },

    // SAL-001 (Sal Molida): Nacional (4) complete vs Antillana (7) missing mandatory CALIDAD_INSUMO -> INSUFICIENTE!
    {
      code: "SAL-001",
      provId: 4,
      precio: 42.0,
      plazo: 2,
      moq: 10,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.5, fuente: "MANUAL", nota: "Sal refinada seca" },
        { crit: "CUMPLIMIENTO_HIST", val: 90, fuente: "HISTORICO", nota: "Puntual" },
      ],
    },
    {
      code: "SAL-001",
      provId: 7,
      precio: 39.0,
      plazo: 3,
      moq: 15,
      vals: [], // Missing mandatory CALIDAD_INSUMO intentionally for professor demo!
    },

    // CAF-001, JAB-001, DET-001, CHO-001, FOS-001 (low-stock items)
    {
      code: "CAF-001",
      provId: 3,
      precio: 245.0,
      plazo: 2,
      moq: 5,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.6, fuente: "MUESTRA", nota: "Tueste fresco" },
        { crit: "CUMPLIMIENTO_HIST", val: 94, fuente: "HISTORICO", nota: "Excelente" },
      ],
    },
    {
      code: "JAB-001",
      provId: 3,
      precio: 32.0,
      plazo: 3,
      moq: 20,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.2, fuente: "MANUAL", nota: "Presentación estándar" },
        { crit: "CUMPLIMIENTO_HIST", val: 92, fuente: "HISTORICO", nota: "Estable" },
      ],
    },
    {
      code: "DET-001",
      provId: 4,
      precio: 198.0,
      plazo: 2,
      moq: 6,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.4, fuente: "MANUAL", nota: "Alto rendimiento" },
        { crit: "CUMPLIMIENTO_HIST", val: 89, fuente: "HISTORICO", nota: "Cumple" },
      ],
    },
    {
      code: "CHO-001",
      provId: 4,
      precio: 132.0,
      plazo: 3,
      moq: 6,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.5, fuente: "MUESTRA", nota: "Buen aroma y solubilidad" },
        { crit: "CUMPLIMIENTO_HIST", val: 90, fuente: "HISTORICO", nota: "Cumple" },
      ],
    },
    {
      code: "FOS-001",
      provId: 4,
      precio: 18.0,
      plazo: 2,
      moq: 10,
      vals: [
        { crit: "CALIDAD_INSUMO", val: 4.0, fuente: "MANUAL", nota: "Caja reforzada" },
        { crit: "CUMPLIMIENTO_HIST", val: 88, fuente: "HISTORICO", nota: "Cumple" },
      ],
    },
  ];

  for (const spec of offerSpecs) {
    const prod = prodByCode.get(spec.code);
    if (!prod) continue;
    await prisma.proveedor_producto.upsert({
      where: { id_proveedor_id_producto: { id_proveedor: spec.provId, id_producto: prod.id_producto } },
      update: {
        precio_unitario: spec.precio,
        tiempo_entrega_dias: spec.plazo,
        cantidad_minima_pedido: spec.moq,
        activo: true,
      },
      create: {
        id_proveedor: spec.provId,
        id_producto: prod.id_producto,
        precio_unitario: spec.precio,
        tiempo_entrega_dias: spec.plazo,
        cantidad_minima_pedido: spec.moq,
        vigencia_desde: new Date("2026-12-01"),
        activo: true,
      },
    });

    await prisma.proveedor_producto_criterio.deleteMany({
      where: { id_proveedor: spec.provId, id_producto: prod.id_producto },
    });
    for (const v of spec.vals) {
      const idCrit = critByCode.get(v.crit);
      if (!idCrit) continue;
      await prisma.proveedor_producto_criterio.create({
        data: {
          id_proveedor: spec.provId,
          id_producto: prod.id_producto,
          id_criterio: idCrit,
          valor: v.val,
          fuente: v.fuente,
          nota: v.nota,
        },
      });
    }
  }

  console.log("seed-criterios-demo completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
