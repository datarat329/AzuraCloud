# Guía de presentación (uso personal)

## 1. Antes de presentar
- Encender Laragon (MySQL activo).
- Verificar base `azuracloud` cargada.
- En la carpeta del proyecto:
  - `npm install` (solo primera vez)
  - `npm run dev`
- Abrir `http://localhost:3000`.
- Tener abierto también Navicat/MySQL (para mostrar modelo/BD si lo piden).

## 2. Credenciales de demostración
- `admin / Azura123!` (Administrador)
- `gerente / Azura123!` (Gerencia / aprobación)
- `compras / Azura123!` (Compras)
- `almacen / Azura123!` (Almacén / recepción)

## 3. Guion de demo recomendado (flujo completo)

### A. Inicio y contexto (1-2 min)
1. Iniciar sesión con `compras`.
2. Mostrar Panel: KPIs, alertas de reorden, órdenes recientes.
3. Explicar: "AzuraCloud centraliza compras, inventario y ventas de Isneli; el proceso estratégico es el reabastecimiento automático con selección de proveedor".

### B. Ciclo de compra completo (3-5 min)
1. Ir a **Inventario** y mostrar un producto bajo punto de reorden.
2. Ir a **Nueva orden**:
   - seleccionar producto (se ve existencia, tránsito, reorden, máximo, sugerido).
   - seleccionar proveedor (precio/plazo/mínimo/puntaje).
   - mostrar cálculo de monto y estado inicial por umbral.
3. Guardar orden.
   - Si monto > umbral: queda `PENDIENTE`.
   - Si monto <= umbral: queda `ENVIADA`.
4. Cerrar sesión y entrar como `gerente`.
5. Abrir la orden pendiente: **Aprobar** (pasa a ENVIADA) o **Rechazar** (motivo obligatorio, pasa a CANCELADA).
6. Mostrar **Confirmar proveedor** (ENVIADA -> CONFIRMADA).
7. Registrar **Recepción** (parcial o total):
   - indicar cantidad y lote.
   - mostrar que cambia a `PARCIALMENTE_RECIBIDA` o `RECIBIDA`.
8. Volver a **Inventario**: existencia aumentó y tránsito bajó.
9. Ir a **Bitácora**: mostrar trazabilidad de cada acción.

### C. Venta / salida (1-2 min)
1. Ir a **Clientes** (mostrar registro).
2. Ir a **Ventas / Facturas**: registrar venta.
3. Mostrar: calcula ITBIS, descuenta inventario, genera movimiento SALIDA.
4. Anular factura: repone inventario y registra movimiento de reversión.

### D. Configuración y control (1 min)
1. Ir a **Configuración**: mostrar umbral de aprobación y parámetros.
2. Explicar que el umbral afecta el estado inicial de la orden.

## 4. Preguntas puntuales y respuestas cortas

### Sobre el proceso
- **¿Cuál es el proceso estratégico?** Reabastecimiento automático con selección de proveedor.
- **¿Cómo se dispara?** Cuando `existencia + cantidad_en_transito <= punto_reorden`.
- **¿Cómo se calcula la cantidad?** `stock_maximo - (existencia + en_transito)`, ajustada por mínimo del proveedor.
- **¿Cómo se selecciona proveedor?** Por puntaje (precio 40%, cumplimiento 30%, plazo 20%, calidad 10%) y disponibilidad del producto.

### Sobre reglas de negocio
- **¿Cuándo una orden queda pendiente?** Cuando el monto supera el umbral configurado.
- **¿Quién aprueba?** Gerencia/rol autorizado; el creador no puede aprobar su propia orden.
- **¿Se puede recibir sin confirmación?** El flujo permite recepción en estados válidos (enviada/confirmada/parcial), y queda trazado.
- **¿Qué pasa al cancelar?** La orden pasa a CANCELADA, se registra motivo y se libera el tránsito.
- **¿Qué pasa al anular una venta?** Se repone inventario y se registra movimiento de reversión.

### Sobre datos / BD
- **¿Qué BD usa?** MySQL `azuracloud`, 23 tablas y 3 vistas, con claves foráneas.
- **¿Tablas clave del proceso?** `INVENTARIO`, `PRODUCTO`, `PROVEEDOR`, `PROVEEDOR_PRODUCTO`, `ORDEN_COMPRA`, `DETALLE_ORDEN`, `MOVIMIENTO`, `LOTE`, `EVALUACION`, `EVENTO`, `PARAMETRO`.
- **¿Cómo garantizan integridad?** FK, transacciones, validación de estados y bitácora.

### Sobre Pressman / diseño
- **¿Dónde se ven requisitos de rendimiento?** Tiempos de respuesta, concurrencia, disponibilidad, integridad transaccional (SRS/requisitos de rendimiento).
- **¿Reglas de interfaz?** Cap. 15 (Mandel): control al usuario, reducir carga de memoria, consistencia.
- **¿Por qué modular?** Facilita mantenimiento, trazabilidad y crecimiento (diseño modular).

### Sobre tecnología
- **Stack:** Next.js 14, TypeScript, Tailwind, Prisma, MySQL.
- **¿Por qué Prisma + MySQL?** Prisma mapea el esquema real y MySQL mantiene integridad relacional; encaja con Laragon.

## 5. Si algo falla en vivo
- Si no carga BD: revisar que MySQL de Laragon esté encendido.
- Si login falla: usar `admin / Azura123!`.
- Si una acción de negocio falla: mostrar el mensaje (validación) y explicar la regla (ej. “el creador no puede aprobar su propia orden”).

## 6. Cierre (30 seg)
"El sistema cubre el ciclo completo de compra y venta, controla inventario en tiempo real, aplica reglas de aprobación y deja trazabilidad en bitácora; además está alineado al modelo de datos y a los diagramas definidos en las tareas anteriores."
