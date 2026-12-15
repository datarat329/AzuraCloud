import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.png";

export const metadata = { title: "Manual del proceso estratégico | AzuraCloud" };

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-4 text-sm text-slate-700">{children}</div>
    </section>
  );
}

function Sketch({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <pre className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-[12px] leading-5 text-slate-800">{lines.join("\n")}</pre>
    </div>
  );
}

export default function ManualPage() {
  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src={logo} alt="AzuraCloud" width={40} height={40} className="rounded-xl" />
            <div>
              <p className="text-sm font-semibold text-slate-900">AzuraCloud</p>
              <p className="text-xs text-slate-500">Manual del proceso estratégico</p>
            </div>
          </div>
          <Link href="/" className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Volver al sistema
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contenido</p>
          <nav className="mt-3 space-y-1 text-sm">
            {[
              ["glosario", "Glosario de términos"],
              ["guardar", "Qué pasa al guardar evaluación"],
              ["automaticos", "Cómo se calculan los automáticos"],
              ["flujo", "Flujo estratégico (antes/después)"],
              ["casos", "Casos y situaciones"],
              ["presentador", "Preguntas para el presentador"],
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="block rounded-lg px-2 py-1.5 text-slate-700 hover:bg-slate-50 hover:text-[#1f6feb]">
                {label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#1f6feb]/15 bg-[#1f6feb]/5 p-6">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Manual de uso: selección y evaluación de suplidores</h1>
            <p className="mt-2 text-sm text-slate-700">
              Esta vista explica los términos y el flujo del proceso estratégico de reabastecimiento. No forma parte del menú operativo; sirve como referencia para usuarios y para la defensa del proyecto.
            </p>
          </div>

          <Section id="glosario" title="Glosario de términos">
            <div className="grid gap-3 md:grid-cols-2">
              {[
                ["Apto / No apto", "Apto: el suplidor cumple criterios obligatorios y mínimos. No apto: falta un criterio obligatorio o incumple un mínimo; no se recomienda automáticamente."],
                ["Puntaje (0-100)", "Resultado ponderado del suplidor para un producto o selección. Se calcula con criterios configurados (peso, normalización y aporte)."],
                ["Completa / Parcial", "Completa: tiene los datos obligatorios y opcionales evaluados. Parcial: cumple lo obligatorio, pero faltan datos opcionales."],
                ["Insuficiente", "Faltan criterios obligatorios. El sistema no puede recomendar con seguridad."],
                ["No cumple mínimo", "Existe un valor, pero no alcanza (o excede) el límite aceptable definido para un criterio obligatorio."],
                ["Sin criterios", "La categoría/producto no tiene criterios configurados; no hay base para calcular recomendación."],
                ["Manual", "Valor capturado por una persona para la relación proveedor-producto (ej. calidad, garantía, servicio)."],
                ["Automático", "Valor tomado por el sistema desde datos existentes (oferta o historial)."],
                ["Tomado de oferta o historial", "Origen automático: precio/plazo/mínimo salen de la oferta del proveedor-producto; cumplimiento se calcula del historial de órdenes recibidas."],
                ["Capturado por proveedor/producto", "El valor manual se guarda para un proveedor y un producto específico (no es una nota general del proveedor)."],
                ["Peso", "Importancia del criterio dentro de la evaluación. El aporte = normalizado x peso / 100."],
                ["Normalizado (0-100)", "Conversión del valor real a una escala común para comparar criterios de distinta naturaleza."],
                ["Obligatorio / Crítico", "Obligatorio: debe tener valor válido. Crítico: nivel de mayor prioridad; su incumplimiento/falta bloquea recomendación."],
                ["Recomendado", "Suplidor apto con mejor puntaje para el producto o para la selección común. En empate se priorizan criterios críticos/altos y luego precio/plazo."],
                ["Snapshot / auditoría", "Copia del resultado de evaluación guardada al crear la orden. Sirve como evidencia de por qué se eligió el suplidor."],
              ].map(([term, def]) => (
                <div key={term} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="font-semibold text-slate-900">{term}</p>
                  <p className="mt-1 text-slate-600">{def}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="guardar" title="Qué pasa al guardar una evaluación">
            <ol className="list-decimal space-y-2 pl-5">
              <li>El usuario registra valores de criterios <strong>MANUAL</strong> para un proveedor y un producto (pantalla Proveedores, acción de evaluar criterios).</li>
              <li>Al guardar, el sistema valida: proveedor, producto, oferta proveedor-producto, criterio existente y que el valor esté dentro de la escala del criterio.</li>
              <li>Se guarda/actualiza en la tabla <code className="rounded bg-slate-100 px-1">proveedor_producto_criterio</code> (valor, fuente, nota, usuario y fecha).</li>
              <li>Los criterios <strong>AUTOMÁTICO</strong> no se escriben manualmente ahí: se leen de la oferta/historial cuando se calcula el puntaje.</li>
              <li>Después de guardar, el sistema recalcula el puntaje cuando se consulta la evaluación (proveedores, inventario, nueva orden, reportes), por eso la recomendación puede cambiar.</li>
              <li>Cuando se crea una orden, se guarda un <strong>snapshot</strong> en <code className="rounded bg-slate-100 px-1">evaluacion</code> y <code className="rounded bg-slate-100 px-1">evaluacion_detalle</code> con el desglose usado en ese momento.</li>
            </ol>
          </Section>

          <Section id="automaticos" title="Cómo y dónde se calculan los criterios automáticos">
            <div className="space-y-3">
              <p><strong>Archivo principal (motor):</strong> <code className="rounded bg-slate-100 px-1">src/lib/scoring-engine.ts</code></p>
              <ul className="list-disc space-y-1 pl-5">
                <li><code className="rounded bg-slate-100 px-1">getAutomaticRawValue()</code>: obtiene el valor bruto automático por campo.</li>
                <li><code className="rounded bg-slate-100 px-1">PRECIO_OFERTA</code> = precio unitario de la oferta.</li>
                <li><code className="rounded bg-slate-100 px-1">PLAZO_ENTREGA</code> = días de entrega.</li>
                <li><code className="rounded bg-slate-100 px-1">CANTIDAD_MINIMA</code> = MOQ/cantidad mínima.</li>
                <li><code className="rounded bg-slate-100 px-1">CUMPLIMIENTO_HISTORICO</code> = % de órdenes recibidas vs órdenes consideradas (historial).</li>
                <li><code className="rounded bg-slate-100 px-1">normalizeValue()</code>: convierte valor bruto a 0-100 (mayor mejor / menor mejor).</li>
                <li><code className="rounded bg-slate-100 px-1">scoreProductOffers()</code>: aplica pesos, obligatoriedad, mínimos, estado y ranking.</li>
              </ul>
              <p><strong>Archivo de datos (carga BD):</strong> <code className="rounded bg-slate-100 px-1">src/lib/scoring-server.ts</code></p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Carga categorías, criterios, asignaciones por categoría/producto, ofertas y valores manuales.</li>
                <li>Construye el historial de cumplimiento por proveedor (órdenes recibidas/consideradas).</li>
                <li>Entrega el contexto al motor para calcular la evaluación real.</li>
              </ul>
              <p><strong>Pantallas que consumen el cálculo:</strong> proveedores, inventario, dashboard, nueva orden y reportes.</p>
            </div>
          </Section>

          <Section id="flujo" title="Flujo estratégico (antes / después)">
            <div className="grid gap-4 lg:grid-cols-2">
              <Sketch
                title="Antes (sin criterios configurables)"
                lines={[
                  "Stock bajo",
                  "   |",
                  "   v",
                  "Usuario elige proveedor (criterio manual/ambiguo)",
                  "   |",
                  "   v",
                  "Se crea orden",
                  "   |",
                  "   v",
                  "Difícil justificar: ¿por qué este proveedor?",
                  "Riesgo: mismo proveedor para todo, sin evidencia.",
                ]}
              />
              <Sketch
                title="Después (AzuraCloud con scoring)"
                lines={[
                  "Stock bajo / producto seleccionado",
                  "   |",
                  "   v",
                  "Sistema carga criterios (categoría/producto)",
                  "   |",
                  "   +--> Automáticos: precio, plazo, MOQ, historial",
                  "   +--> Manuales: calidad, garantía, servicio...",
                  "   |",
                  "   v",
                  "Calcula puntaje 0-100 + estado + desglose",
                  "   |",
                  "   +--> Recomienda suplidor apto",
                  "   +--> Bloquea si no cumple mínimo / falta obligatorio",
                  "   |",
                  "   v",
                  "Usuario confirma y crea orden",
                  "   |",
                  "   v",
                  "Se guarda snapshot/auditoría de la decisión.",
                ]}
              />
            </div>
          </Section>

          <Section id="casos" title="Casos de uso (sketches antes / después)">
            <div className="space-y-6">
              <div className="grid gap-4 lg:grid-cols-2">
                <Sketch
                  title="Caso 1: Stock bajo (antes)"
                  lines={[
                    "[Dashboard] Harina bajo stock",
                    "Usuario: \"Usaré el proveedor de siempre\".",
                    "Resultado: decisión rápida, pero no defendible.",
                  ]}
                />
                <Sketch
                  title="Caso 1: Stock bajo (después)"
                  lines={[
                    "[Dashboard] Harina bajo stock -> Reabastecer",
                    "Sistema: compara suplidores por criterios",
                    "  - Nacional: 85.83 (apto)",
                    "  - Caribe:   82.28 (apto)",
                    "  - La Fuente: 73.50 (no cumple mínimo)",
                    "Usuario: crea orden con proveedor recomendado.",
                  ]}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Sketch
                  title="Caso 2: Mismo suplidor no sirve para todo (antes)"
                  lines={[
                    "Harina -> La Fuente",
                    "Empaques -> La Fuente",
                    "Equipo -> La Fuente",
                    "Problema: no considera naturaleza del producto.",
                  ]}
                />
                <Sketch
                  title="Caso 2: Mismo suplidor no sirve para todo (después)"
                  lines={[
                    "Harina (insumos)      -> Nacional (mejor puntaje)",
                    "Empaques (empaques)   -> La Fuente (mejor puntaje)",
                    "Equipo (activos)      -> Comercial El Progreso",
                    "Conclusión: la recomendación cambia por criterios.",
                  ]}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Sketch
                  title="Caso 3: Selección múltiple (antes)"
                  lines={[
                    "Usuario selecciona Harina + Azúcar",
                    "Elige proveedor sin validar cobertura común.",
                    "Riesgo: proveedor no oferta uno de los productos.",
                  ]}
                />
                <Sketch
                  title="Caso 3: Selección múltiple (después)"
                  lines={[
                    "Usuario selecciona Harina + Azúcar",
                    "Sistema filtra suplidores en común",
                    "Calcula puntaje promedio por selección",
                    "Si falta criterio obligatorio: NO recomienda.",
                    "Usuario solo genera orden válida.",
                  ]}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Sketch
                  title="Caso 4: Orden con proveedor no óptimo (antes)"
                  lines={[
                    "Nueva orden",
                    "Proveedor seleccionado manualmente",
                    "Sin evidencia visible de comparación.",
                  ]}
                />
                <Sketch
                  title="Caso 4: Orden con proveedor no óptimo (después)"
                  lines={[
                    "Nueva orden",
                    "[Comparar] -> ver ranking y desglose",
                    "[Seleccionar este suplidor] / [Mejor suplidor]",
                    "Orden queda con suplidor defendible y snapshot.",
                  ]}
                />
              </div>
            </div>
          </Section>

          <Section id="presentador" title="Preguntas puntuales para el presentador (proceso estratégico)">
            <div className="space-y-3">
              <p className="font-medium text-slate-900">Preguntas y respuestas cortas</p>
              <div className="space-y-3">
                {[
                  ["¿Cuál es el proceso estratégico?", "El reabastecimiento de inventario con selección de suplidor basada en criterios configurables por categoría/producto, no en un rating fijo."],
                  ["¿Qué problema resolvía antes?", "La selección era manual/ambigua y difícil de justificar; no consideraba que un suplidor puede ser bueno para un producto y no para otro."],
                  ["¿Qué criterios se usan?", "Precio, plazo, cantidad mínima y cumplimiento histórico (automáticos) más criterios manuales como calidad, garantía o servicio, según la naturaleza del producto/categoría."],
                  ["¿Por qué no un rating fijo?", "Porque un solo número global no explica la decisión ni se adapta a productos distintos. El sistema muestra peso, valor, normalización y aporte por criterio."],
                  ["¿Cómo se calcula?", "Se normaliza cada criterio a 0-100, se multiplica por su peso y se suma el aporte. Reglas obligatorias/mínimos pueden bloquear la recomendación."],
                  ["¿Dónde se calculan los automáticos?", "En src/lib/scoring-engine.ts (reglas) y src/lib/scoring-server.ts (carga de datos de BD: oferta e historial)."],
                  ["¿Qué pasa al guardar una evaluación?", "Se validan y guardan los valores manuales por proveedor-producto. El puntaje se recalcula al consultar y la orden guarda un snapshot de auditoría."],
                  ["¿Cómo se justifica una orden?", "La orden guarda evaluación y detalle (snapshot) con puntaje, estado y desglose usado al momento de crearla."],
                  ["¿Qué pasa si no hay suplidor apto?", "El sistema no recomienda automáticamente; muestra el motivo (sin criterios, insuficiente o no cumple mínimo)."],
                  ["¿Cómo se adapta a otro negocio?", "Se crean categorías, criterios y asignaciones nuevas sin cambiar código; los productos heredan o sobrescriben criterios."],
                ].map(([q, a]) => (
                  <div key={q} className="rounded-xl border border-slate-200 p-4">
                    <p className="font-semibold text-slate-900">{q}</p>
                    <p className="mt-1 text-slate-600">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        </div>
      </main>
    </div>
  );
}
