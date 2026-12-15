export type CriterionDirection = "MAYOR_MEJOR" | "MENOR_MEJOR";
export type CriterionOriginType = "MANUAL" | "AUTOMATICO";
export type CriterionAutoField =
  | "PRECIO_OFERTA"
  | "PLAZO_ENTREGA"
  | "CANTIDAD_MINIMA"
  | "CUMPLIMIENTO_HISTORICO";
export type CriterionLevel = "CRITICO" | "ALTO" | "MEDIO" | "BAJO";
export type CriterionSourceOrigin =
  | "CATEGORIA"
  | "SUBCATEGORIA"
  | "PRODUCTO_SOBRESCRITO"
  | "PRODUCTO_PROPIO";

export type EvaluationStatus =
  | "COMPLETA"
  | "PARCIAL"
  | "INSUFICIENTE"
  | "NO_CUMPLE_MINIMO"
  | "SIN_CRITERIOS";

export type CategoryNode = {
  id_categoria: number;
  nombre: string;
  parent_id: number | null;
};

export type CriterionCatalogItem = {
  id_criterio: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  escala_min: number;
  escala_max: number;
  unidad: string | null;
  direccion: CriterionDirection;
  tipo_origen: CriterionOriginType;
  campo_auto: CriterionAutoField | null;
  activo: boolean;
};

export type CategoryCriterionConfig = {
  id_categoria: number;
  id_criterio: number;
  peso: number;
  nivel: CriterionLevel;
  obligatorio: boolean;
  valor_minimo_aceptable: number | null;
  activo: boolean;
};

export type ProductCriterionConfig = {
  id_producto: number;
  id_criterio: number;
  peso: number;
  nivel: CriterionLevel;
  obligatorio: boolean;
  valor_minimo_aceptable: number | null;
  excluir: boolean;
  activo: boolean;
};

export type EffectiveCriterion = {
  id_criterio: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  escala_min: number;
  escala_max: number;
  unidad: string | null;
  direccion: CriterionDirection;
  tipo_origen: CriterionOriginType;
  campo_auto: CriterionAutoField | null;
  pesoConfigurado: number;
  pesoEfectivo: number;
  nivel: CriterionLevel;
  obligatorio: boolean;
  valor_minimo_aceptable: number | null;
  origen: CriterionSourceOrigin;
  origenNombre: string;
};

export type ExcludedInheritedCriterion = {
  id_criterio: number;
  nombre: string;
  origenNombre: string;
  pesoOriginal: number;
  nivel: CriterionLevel;
};

export type EffectiveCriteriaResult = {
  criterios: EffectiveCriterion[];
  excluidos: ExcludedInheritedCriterion[];
  sumaPesosConfigurada: number;
  pesosNormalizados: boolean;
  cadenaCategorias: string[];
};

export type SupplierManualValue = {
  valor: number;
  fuente: string;
  nota: string | null;
};

export type SupplierOfferInput = {
  id_proveedor: number;
  razon_social: string;
  rnc: string | null;
  precio_unitario: number;
  tiempo_entrega_dias: number;
  cantidad_minima_pedido: number;
  manualValues: Record<number, SupplierManualValue>;
  cumplimientoHistorico: {
    valor: number | null;
    fuente: string;
  };
};

export type CriterionScoreBreakdown = {
  id_criterio: number;
  codigo: string;
  nombre: string;
  direccion: CriterionDirection;
  tipo_origen: CriterionOriginType;
  origen: CriterionSourceOrigin;
  origenNombre: string;
  nivel: CriterionLevel;
  obligatorio: boolean;
  peso: number;
  unidad: string | null;
  escala_min: number;
  escala_max: number;
  valor_minimo_aceptable: number | null;
  valorBruto: number | null;
  valorNormalizado: number;
  aporte: number;
  fuente: string;
  formulaNota: string;
  faltante: boolean;
  incumpleMinimo: boolean;
};

export type SupplierProductScore = {
  id_proveedor: number;
  razon_social: string;
  rnc: string | null;
  id_producto: number;
  productoNombre: string;
  precio_unitario: number;
  tiempo_entrega_dias: number;
  cantidad_minima_pedido: number;
  puntajeTotal: number | null;
  puntajeCritico: number;
  puntajeAlto: number;
  estado: EvaluationStatus;
  apto: boolean;
  motivoEstado: string;
  reglaResumen: string;
  faltantesObligatorios: string[];
  faltantesOpcionales: string[];
  incumplimientosMinimos: string[];
  desglose: CriterionScoreBreakdown[];
};

export type ProductEvaluationSummary = {
  id_producto: number;
  productoNombre: string;
  productoCodigo: string;
  id_categoria: number;
  cadenaCategorias: string[];
  criteriosCount: number;
  sumaPesosConfigurada: number;
  pesosNormalizados: boolean;
  ofertas: SupplierProductScore[];
  recomendado: SupplierProductScore | null;
  estadoGeneral: "RECOMENDADO" | "SIN_CRITERIOS" | "SIN_OFERTAS" | "SIN_EVALUACION_SUFICIENTE";
  mensajeGeneral: string;
};

export type CommonSupplierScore = {
  id_proveedor: number;
  razon_social: string;
  rnc: string | null;
  puntajePromedio: number | null;
  apto: boolean;
  estado: EvaluationStatus;
  motivoEstado: string;
  reglaResumen: string;
  plazoMaxDias: number;
  precioReferenciaTotal: number;
  productos: {
    id_producto: number;
    productoNombre: string;
    puntajeTotal: number | null;
    estado: EvaluationStatus;
    apto: boolean;
    motivoEstado: string;
    precio_unitario: number;
    tiempo_entrega_dias: number;
    cantidad_minima_pedido: number;
    desglose: CriterionScoreBreakdown[];
  }[];
};

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function levelRank(level: CriterionLevel): number {
  switch (level) {
    case "CRITICO":
      return 4;
    case "ALTO":
      return 3;
    case "MEDIO":
      return 2;
    case "BAJO":
      return 1;
    default:
      return 1;
  }
}

export function getCategoryChain(
  categoryId: number,
  categoriesMap: Map<number, CategoryNode>
): CategoryNode[] {
  const chain: CategoryNode[] = [];
  const visited = new Set<number>();
  let currId: number | null = categoryId;

  while (currId != null && !visited.has(currId)) {
    visited.add(currId);
    const node = categoriesMap.get(currId);
    if (!node) break;
    chain.unshift(node);
    currId = node.parent_id;
  }
  return chain;
}

export function resolveEffectiveCriteria(params: {
  productId: number;
  categoryId: number;
  categoriesMap: Map<number, CategoryNode>;
  categoryCriteria: CategoryCriterionConfig[];
  productCriteria: ProductCriterionConfig[];
  criteriaCatalog: Map<number, CriterionCatalogItem>;
}): EffectiveCriteriaResult {
  const { productId, categoryId, categoriesMap, categoryCriteria, productCriteria, criteriaCatalog } = params;
  const chain = getCategoryChain(categoryId, categoriesMap);
  const cadenaCategorias = chain.map((c) => c.nombre);

  const map = new Map<
    number,
    {
      catalog: CriterionCatalogItem;
      peso: number;
      nivel: CriterionLevel;
      obligatorio: boolean;
      valor_minimo_aceptable: number | null;
      origen: CriterionSourceOrigin;
      origenNombre: string;
    }
  >();

  chain.forEach((cat, idx) => {
    const configs = categoryCriteria.filter((cc) => cc.id_categoria === cat.id_categoria && cc.activo);
    const isSub = idx > 0;
    for (const cc of configs) {
      const catItem = criteriaCatalog.get(cc.id_criterio);
      if (!catItem || !catItem.activo) continue;
      map.set(cc.id_criterio, {
        catalog: catItem,
        peso: cc.peso,
        nivel: cc.nivel,
        obligatorio: cc.obligatorio || cc.nivel === "CRITICO",
        valor_minimo_aceptable: cc.valor_minimo_aceptable,
        origen: isSub ? "SUBCATEGORIA" : "CATEGORIA",
        origenNombre: cat.nombre,
      });
    }
  });

  const excluidos: ExcludedInheritedCriterion[] = [];
  const prodConfigs = productCriteria.filter((pc) => pc.id_producto === productId);
  for (const pc of prodConfigs) {
    const existing = map.get(pc.id_criterio);
    if (pc.excluir) {
      if (existing) {
        excluidos.push({
          id_criterio: pc.id_criterio,
          nombre: existing.catalog.nombre,
          origenNombre: existing.origenNombre,
          pesoOriginal: existing.peso,
          nivel: existing.nivel,
        });
        map.delete(pc.id_criterio);
      }
      continue;
    }
    if (!pc.activo) continue;
    const catItem = criteriaCatalog.get(pc.id_criterio);
    if (!catItem || !catItem.activo) continue;

    map.set(pc.id_criterio, {
      catalog: catItem,
      peso: pc.peso,
      nivel: pc.nivel,
      obligatorio: pc.obligatorio || pc.nivel === "CRITICO",
      valor_minimo_aceptable: pc.valor_minimo_aceptable,
      origen: existing ? "PRODUCTO_SOBRESCRITO" : "PRODUCTO_PROPIO",
      origenNombre: existing ? `Sobrescrito (base: ${existing.origenNombre})` : "Producto específico",
    });
  }

  const rawList = Array.from(map.values());
  const sumaPesosConfigurada = round2(rawList.reduce((acc, item) => acc + item.peso, 0));
  const pesosNormalizados = rawList.length > 0 && sumaPesosConfigurada > 0 && Math.abs(sumaPesosConfigurada - 100) > 0.05;

  const criterios: EffectiveCriterion[] = rawList
    .map((item) => {
      const pesoEfectivo =
        sumaPesosConfigurada > 0
          ? round2((item.peso / sumaPesosConfigurada) * 100)
          : 0;
      return {
        id_criterio: item.catalog.id_criterio,
        codigo: item.catalog.codigo,
        nombre: item.catalog.nombre,
        descripcion: item.catalog.descripcion,
        escala_min: item.catalog.escala_min,
        escala_max: item.catalog.escala_max,
        unidad: item.catalog.unidad,
        direccion: item.catalog.direccion,
        tipo_origen: item.catalog.tipo_origen,
        campo_auto: item.catalog.campo_auto,
        pesoConfigurado: round2(item.peso),
        pesoEfectivo,
        nivel: item.nivel,
        obligatorio: item.obligatorio,
        valor_minimo_aceptable: item.valor_minimo_aceptable,
        origen: item.origen,
        origenNombre: item.origenNombre,
      };
    })
    .sort((a, b) => levelRank(b.nivel) - levelRank(a.nivel) || b.pesoEfectivo - a.pesoEfectivo || a.nombre.localeCompare(b.nombre));

  return {
    criterios,
    excluidos,
    sumaPesosConfigurada,
    pesosNormalizados,
    cadenaCategorias,
  };
}

function isMarketRelativeAuto(campo: CriterionAutoField | null): boolean {
  return campo === "PRECIO_OFERTA" || campo === "PLAZO_ENTREGA" || campo === "CANTIDAD_MINIMA";
}

function getAutoOfferValue(
  campo: CriterionAutoField | null,
  offer: SupplierOfferInput,
  criterioId: number
): { valor: number | null; fuente: string } {
  switch (campo) {
    case "PRECIO_OFERTA":
      return { valor: offer.precio_unitario, fuente: "Oferta vigente (precio unitario)" };
    case "PLAZO_ENTREGA":
      return { valor: offer.tiempo_entrega_dias, fuente: "Oferta vigente (plazo entrega)" };
    case "CANTIDAD_MINIMA":
      return { valor: offer.cantidad_minima_pedido, fuente: "Oferta vigente (MOQ)" };
    case "CUMPLIMIENTO_HISTORICO": {
      if (offer.cumplimientoHistorico.valor !== null) {
        return offer.cumplimientoHistorico;
      }
      const manual = offer.manualValues[criterioId];
      if (manual) {
        return { valor: manual.valor, fuente: `${manual.fuente} (referencia inicial)` };
      }
      return { valor: null, fuente: "Sin órdenes históricas ni referencia" };
    }
    default:
      return { valor: null, fuente: "Origen automático no definido" };
  }
}

export function scoreProductOffers(params: {
  product: { id_producto: number; nombre: string; codigo: string; id_categoria: number };
  effective: EffectiveCriteriaResult;
  offers: SupplierOfferInput[];
}): ProductEvaluationSummary {
  const { product, effective, offers } = params;
  const { criterios, sumaPesosConfigurada, pesosNormalizados, cadenaCategorias } = effective;

  if (offers.length === 0) {
    return {
      id_producto: product.id_producto,
      productoNombre: product.nombre,
      productoCodigo: product.codigo,
      id_categoria: product.id_categoria,
      cadenaCategorias,
      criteriosCount: criterios.length,
      sumaPesosConfigurada,
      pesosNormalizados,
      ofertas: [],
      recomendado: null,
      estadoGeneral: "SIN_OFERTAS",
      mensajeGeneral: "Ningún proveedor activo oferta este producto.",
    };
  }

  // Precompute market extremes across active offers for relative automatic criteria
  const marketExtremes = new Map<number, { min: number; max: number }>();
  for (const crit of criterios) {
    if (crit.tipo_origen === "AUTOMATICO" && isMarketRelativeAuto(crit.campo_auto)) {
      const vals = offers
        .map((o) => getAutoOfferValue(crit.campo_auto, o, crit.id_criterio).valor)
        .filter((v): v is number => v !== null && Number.isFinite(v));
      if (vals.length > 0) {
        marketExtremes.set(crit.id_criterio, {
          min: Math.min(...vals),
          max: Math.max(...vals),
        });
      }
    }
  }

  const reglaBase =
    criterios.length === 0
      ? "Sin criterios configurados"
      : `${criterios.length} criterio(s) (${cadenaCategorias.join(" > ")})${pesosNormalizados ? ` · Pesos normalizados desde ${sumaPesosConfigurada}%` : ""}`;

  const scored: SupplierProductScore[] = offers.map((offer) => {
    if (criterios.length === 0 || sumaPesosConfigurada <= 0) {
      return {
        id_proveedor: offer.id_proveedor,
        razon_social: offer.razon_social,
        rnc: offer.rnc,
        id_producto: product.id_producto,
        productoNombre: product.nombre,
        precio_unitario: offer.precio_unitario,
        tiempo_entrega_dias: offer.tiempo_entrega_dias,
        cantidad_minima_pedido: offer.cantidad_minima_pedido,
        puntajeTotal: null,
        puntajeCritico: 0,
        puntajeAlto: 0,
        estado: "SIN_CRITERIOS",
        apto: false,
        motivoEstado: "No hay criterios configurados para este producto ni su categoría.",
        reglaResumen: reglaBase,
        faltantesObligatorios: [],
        faltantesOpcionales: [],
        incumplimientosMinimos: [],
        desglose: [],
      };
    }

    const faltantesObligatorios: string[] = [];
    const faltantesOpcionales: string[] = [];
    const incumplimientosMinimos: string[] = [];
    let puntajeTotalRaw = 0;
    let puntajeCriticoRaw = 0;
    let puntajeAltoRaw = 0;

    // Preserve exact ratio even if rounded pesoEfectivo differs by 0.01
    const exactTotalWeight = criterios.reduce((a, c) => a + c.pesoConfigurado, 0);

    const desglose: CriterionScoreBreakdown[] = criterios.map((crit) => {
      const exactWeightPct = exactTotalWeight > 0 ? (crit.pesoConfigurado / exactTotalWeight) * 100 : 0;

      let rawVal: number | null = null;
      let fuente = "Sin registro";

      if (crit.tipo_origen === "AUTOMATICO") {
        const autoRes = getAutoOfferValue(crit.campo_auto, offer, crit.id_criterio);
        rawVal = autoRes.valor;
        fuente = autoRes.fuente;
      } else {
        const manual = offer.manualValues[crit.id_criterio];
        if (manual) {
          rawVal = manual.valor;
          fuente = manual.nota ? `${manual.fuente}: ${manual.nota}` : manual.fuente;
        }
      }

      if (rawVal === null || !Number.isFinite(rawVal)) {
        if (crit.obligatorio) faltantesObligatorios.push(crit.nombre);
        else faltantesOpcionales.push(crit.nombre);

        return {
          id_criterio: crit.id_criterio,
          codigo: crit.codigo,
          nombre: crit.nombre,
          direccion: crit.direccion,
          tipo_origen: crit.tipo_origen,
          origen: crit.origen,
          origenNombre: crit.origenNombre,
          nivel: crit.nivel,
          obligatorio: crit.obligatorio,
          peso: crit.pesoEfectivo,
          unidad: crit.unidad,
          escala_min: crit.escala_min,
          escala_max: crit.escala_max,
          valor_minimo_aceptable: crit.valor_minimo_aceptable,
          valorBruto: null,
          valorNormalizado: 0,
          aporte: 0,
          fuente,
          formulaNota: crit.obligatorio ? "Dato obligatorio faltante (bloquea recomendación)" : "Dato opcional faltante (0 pts)",
          faltante: true,
          incumpleMinimo: false,
        };
      }

      let incumpleMinimo = false;
      if (crit.valor_minimo_aceptable !== null) {
        if (crit.direccion === "MAYOR_MEJOR" && rawVal < crit.valor_minimo_aceptable) {
          incumpleMinimo = true;
        }
        if (crit.direccion === "MENOR_MEJOR" && rawVal > crit.valor_minimo_aceptable) {
          incumpleMinimo = true;
        }
        if (incumpleMinimo && crit.obligatorio) {
          incumplimientosMinimos.push(`${crit.nombre} (${rawVal} vs límite ${crit.valor_minimo_aceptable})`);
        }
      }

      let norm = 0;
      let formulaNota = "";

      if (crit.tipo_origen === "AUTOMATICO" && isMarketRelativeAuto(crit.campo_auto)) {
        const ext = marketExtremes.get(crit.id_criterio);
        const minV = ext?.min ?? rawVal;
        const maxV = ext?.max ?? rawVal;
        if (crit.direccion === "MENOR_MEJOR") {
          if (minV > 0 && rawVal > 0) {
            norm = (minV / rawVal) * 100;
            formulaNota = `Menor mejor: (${minV} / ${rawVal}) x 100`;
          } else {
            norm = ((minV + 1) / (rawVal + 1)) * 100;
            formulaNota = `Menor mejor: ((${minV}+1) / (${rawVal}+1)) x 100`;
          }
        } else {
          norm = maxV > 0 ? (rawVal / maxV) * 100 : 100;
          formulaNota = `Mayor mejor: (${rawVal} / ${maxV}) x 100`;
        }
      } else {
        const minE = crit.escala_min;
        const maxE = crit.escala_max;
        const clamped = Math.min(Math.max(rawVal, minE), maxE);
        const span = maxE - minE;
        if (span <= 0) {
          norm = 100;
          formulaNota = "Escala fija";
        } else if (crit.direccion === "MAYOR_MEJOR") {
          norm = ((clamped - minE) / span) * 100;
          formulaNota = `Escala [${minE}..${maxE}] mayor mejor: ((${clamped}-${minE})/${span}) x 100`;
        } else {
          norm = ((maxE - clamped) / span) * 100;
          formulaNota = `Escala [${minE}..${maxE}] menor mejor: ((${maxE}-${clamped})/${span}) x 100`;
        }
      }

      norm = Math.min(Math.max(norm, 0), 100);
      const aporteExacto = (norm * exactWeightPct) / 100;
      puntajeTotalRaw += aporteExacto;
      if (crit.nivel === "CRITICO") puntajeCriticoRaw += aporteExacto;
      if (crit.nivel === "ALTO") puntajeAltoRaw += aporteExacto;

      return {
        id_criterio: crit.id_criterio,
        codigo: crit.codigo,
        nombre: crit.nombre,
        direccion: crit.direccion,
        tipo_origen: crit.tipo_origen,
        origen: crit.origen,
        origenNombre: crit.origenNombre,
        nivel: crit.nivel,
        obligatorio: crit.obligatorio,
        peso: crit.pesoEfectivo,
        unidad: crit.unidad,
        escala_min: crit.escala_min,
        escala_max: crit.escala_max,
        valor_minimo_aceptable: crit.valor_minimo_aceptable,
        valorBruto: round2(rawVal),
        valorNormalizado: round2(norm),
        aporte: round2(aporteExacto),
        fuente,
        formulaNota,
        faltante: false,
        incumpleMinimo,
      };
    });

    let estado: EvaluationStatus = "COMPLETA";
    let apto = true;
    let motivoEstado = "Evaluación completa según criterios aplicables.";

    if (faltantesObligatorios.length > 0) {
      estado = "INSUFICIENTE";
      apto = false;
      motivoEstado = `Faltan criterios obligatorios: ${faltantesObligatorios.join(", ")}.`;
    } else if (incumplimientosMinimos.length > 0) {
      estado = "NO_CUMPLE_MINIMO";
      apto = false;
      motivoEstado = `No cumple mínimo aceptable en: ${incumplimientosMinimos.join(", ")}.`;
    } else if (faltantesOpcionales.length > 0) {
      estado = "PARCIAL";
      apto = true;
      motivoEstado = `Apto (evaluación parcial; faltan opcionales: ${faltantesOpcionales.join(", ")}).`;
    }

    return {
      id_proveedor: offer.id_proveedor,
      razon_social: offer.razon_social,
      rnc: offer.rnc,
      id_producto: product.id_producto,
      productoNombre: product.nombre,
      precio_unitario: offer.precio_unitario,
      tiempo_entrega_dias: offer.tiempo_entrega_dias,
      cantidad_minima_pedido: offer.cantidad_minima_pedido,
      puntajeTotal: round2(puntajeTotalRaw),
      puntajeCritico: round2(puntajeCriticoRaw),
      puntajeAlto: round2(puntajeAltoRaw),
      estado,
      apto,
      motivoEstado,
      reglaResumen: reglaBase,
      faltantesObligatorios,
      faltantesOpcionales,
      incumplimientosMinimos,
      desglose,
    };
  });

  scored.sort((a, b) => {
    if (a.apto !== b.apto) return a.apto ? -1 : 1;
    const sa = a.puntajeTotal ?? -1;
    const sb = b.puntajeTotal ?? -1;
    if (sb !== sa) return sb - sa;
    if (b.puntajeCritico !== a.puntajeCritico) return b.puntajeCritico - a.puntajeCritico;
    if (b.puntajeAlto !== a.puntajeAlto) return b.puntajeAlto - a.puntajeAlto;
    if (a.precio_unitario !== b.precio_unitario) return a.precio_unitario - b.precio_unitario;
    if (a.tiempo_entrega_dias !== b.tiempo_entrega_dias) return a.tiempo_entrega_dias - b.tiempo_entrega_dias;
    return a.razon_social.localeCompare(b.razon_social);
  });

  const recomendado = scored.find((s) => s.apto) ?? null;
  let estadoGeneral: ProductEvaluationSummary["estadoGeneral"] = "RECOMENDADO";
  let mensajeGeneral = "";

  if (criterios.length === 0) {
    estadoGeneral = "SIN_CRITERIOS";
    mensajeGeneral = "Sin evaluación suficiente: no existen criterios configurados para este producto o categoría.";
  } else if (!recomendado) {
    estadoGeneral = "SIN_EVALUACION_SUFICIENTE";
    const motivos = scored.map((s) => `${s.razon_social}: ${s.motivoEstado}`).slice(0, 2).join(" ");
    mensajeGeneral = `Sin evaluación suficiente para recomendar suplidor. ${motivos}`;
  } else {
    estadoGeneral = "RECOMENDADO";
    mensajeGeneral = `Recomendado ${recomendado.razon_social} (${recomendado.puntajeTotal?.toFixed(2)} / 100) según ${criterios.length} criterio(s).`;
  }

  return {
    id_producto: product.id_producto,
    productoNombre: product.nombre,
    productoCodigo: product.codigo,
    id_categoria: product.id_categoria,
    cadenaCategorias,
    criteriosCount: criterios.length,
    sumaPesosConfigurada,
    pesosNormalizados,
    ofertas: scored,
    recomendado,
    estadoGeneral,
    mensajeGeneral,
  };
}

export function scoreCommonSuppliers(
  selectedProductIds: number[],
  productSummaries: ProductEvaluationSummary[]
): {
  commonSuppliers: CommonSupplierScore[];
  recommended: CommonSupplierScore | null;
  hasCommonOffers: boolean;
  statusMessage: string;
} {
  if (selectedProductIds.length === 0) {
    return {
      commonSuppliers: [],
      recommended: null,
      hasCommonOffers: false,
      statusMessage: "Selecciona al menos un producto.",
    };
  }

  const relevant = selectedProductIds
    .map((id) => productSummaries.find((p) => p.id_producto === id))
    .filter((p): p is ProductEvaluationSummary => !!p);

  if (relevant.length !== selectedProductIds.length || relevant.some((r) => r.ofertas.length === 0)) {
    return {
      commonSuppliers: [],
      recommended: null,
      hasCommonOffers: false,
      statusMessage: "Uno o más productos seleccionados no tienen proveedores activos.",
    };
  }

  const firstOffers = relevant[0].ofertas;
  const commonIds = firstOffers
    .map((o) => o.id_proveedor)
    .filter((provId) => relevant.every((prod) => prod.ofertas.some((o) => o.id_proveedor === provId)));

  if (commonIds.length === 0) {
    return {
      commonSuppliers: [],
      recommended: null,
      hasCommonOffers: false,
      statusMessage: "No hay un suplidor en común que suministre todos los productos seleccionados.",
    };
  }

  const commonSuppliers: CommonSupplierScore[] = commonIds.map((provId) => {
    const perProduct = relevant.map((prod) => prod.ofertas.find((o) => o.id_proveedor === provId)!);
    const first = perProduct[0];
    const allWithScores = perProduct.every((p) => p.puntajeTotal !== null);
    const puntajePromedio = allWithScores
      ? round2(perProduct.reduce((acc, p) => acc + (p.puntajeTotal ?? 0), 0) / perProduct.length)
      : null;

    const apto = perProduct.every((p) => p.apto);
    let estado: EvaluationStatus = "COMPLETA";
    let motivoEstado = `Apto en los ${perProduct.length} producto(s) seleccionado(s).`;

    if (perProduct.some((p) => p.estado === "SIN_CRITERIOS")) {
      estado = "SIN_CRITERIOS";
      const missingCats = perProduct.filter((p) => p.estado === "SIN_CRITERIOS").map((p) => p.productoNombre);
      motivoEstado = `Sin criterios configurados en: ${missingCats.join(", ")}.`;
    } else if (perProduct.some((p) => p.estado === "INSUFICIENTE")) {
      estado = "INSUFICIENTE";
      const probs = perProduct
        .filter((p) => p.estado === "INSUFICIENTE")
        .map((p) => `${p.productoNombre} (${p.faltantesObligatorios.join(", ")})`);
      motivoEstado = `Faltan criterios obligatorios en: ${probs.join("; ")}.`;
    } else if (perProduct.some((p) => p.estado === "NO_CUMPLE_MINIMO")) {
      estado = "NO_CUMPLE_MINIMO";
      const probs = perProduct
        .filter((p) => p.estado === "NO_CUMPLE_MINIMO")
        .map((p) => `${p.productoNombre} (${p.incumplimientosMinimos.join(", ")})`);
      motivoEstado = `No cumple mínimo en: ${probs.join("; ")}.`;
    } else if (perProduct.some((p) => p.estado === "PARCIAL")) {
      estado = "PARCIAL";
      motivoEstado = "Apto con evaluación parcial en al menos un producto.";
    }

    const reglaResumen =
      perProduct.length === 1
        ? perProduct[0].reglaResumen
        : `Promedio ponderado en ${perProduct.length} productos.`;

    return {
      id_proveedor: provId,
      razon_social: first.razon_social,
      rnc: first.rnc,
      puntajePromedio,
      apto,
      estado,
      motivoEstado,
      reglaResumen,
      plazoMaxDias: Math.max(...perProduct.map((p) => p.tiempo_entrega_dias)),
      precioReferenciaTotal: round2(perProduct.reduce((acc, p) => acc + p.precio_unitario, 0)),
      productos: perProduct.map((p) => ({
        id_producto: p.id_producto,
        productoNombre: p.productoNombre,
        puntajeTotal: p.puntajeTotal,
        estado: p.estado,
        apto: p.apto,
        motivoEstado: p.motivoEstado,
        precio_unitario: p.precio_unitario,
        tiempo_entrega_dias: p.tiempo_entrega_dias,
        cantidad_minima_pedido: p.cantidad_minima_pedido,
        desglose: p.desglose,
      })),
    };
  });

  commonSuppliers.sort((a, b) => {
    if (a.apto !== b.apto) return a.apto ? -1 : 1;
    const sa = a.puntajePromedio ?? -1;
    const sb = b.puntajePromedio ?? -1;
    if (sb !== sa) return sb - sa;
    if (a.precioReferenciaTotal !== b.precioReferenciaTotal) return a.precioReferenciaTotal - b.precioReferenciaTotal;
    if (a.plazoMaxDias !== b.plazoMaxDias) return a.plazoMaxDias - b.plazoMaxDias;
    return a.razon_social.localeCompare(b.razon_social);
  });

  const recommended = commonSuppliers.find((s) => s.apto) ?? null;
  const statusMessage = recommended
    ? `Suplidor recomendado: ${recommended.razon_social} (${recommended.puntajePromedio?.toFixed(2)} / 100).`
    : `Sin evaluación suficiente entre los ${commonSuppliers.length} suplidor(es) en común: ${commonSuppliers[0]?.motivoEstado || "faltan criterios o datos obligatorios."}`;

  return {
    commonSuppliers,
    recommended,
    hasCommonOffers: true,
    statusMessage,
  };
}
