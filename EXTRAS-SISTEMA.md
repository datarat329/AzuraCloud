# Funcionalidades extra del sistema

Este documento describe funcionalidades implementadas adicionalmente a lo mínimo solicitado, para facilitar la evaluación.

## Base funcional (cumplimiento)
- Gestión de productos, categorías, clientes y proveedores.
- Inventario por almacén con existencia, tránsito, punto de reorden y stock máximo.
- Ciclo completo de compra: alerta de reorden, cálculo sugerido, creación de orden, aprobación/rechazo (con motivo), emisión/envío, confirmación de proveedor, recepción parcial/total, cierre y cancelación.
- Actualización automática de inventario y movimientos en recepción/cancelación.
- Ventas/facturación con descuento de existencia, cálculo de ITBIS (18%), anulación con reversión de inventario.
- Bitácora de eventos (auditoría) de acciones críticas.
- Configuración de parámetros (umbral de aprobación, plazo de confirmación).
- Control de acceso por sesión y roles (usuarios de BD).

## Extras agregados
- **Autenticación real con roles**: inicio de sesión contra usuarios de la base de datos (`usuario`/`rol`), cookie de sesión, protección de rutas por middleware y cierre de sesión.
- **Persistencia real (MySQL + Prisma)**: el sistema opera sobre la base `azuracloud` (no datos mock), con transacciones para operaciones críticas.
- **Regla de aprobación por umbral**: la orden nace `PENDIENTE` o `ENVIADA` según el monto vs. umbral configurado en `PARAMETRO`.
- **Control de segregación**: el creador no puede aprobar su propia orden.
- **Recepción con lotes y movimientos**: cada recepción crea/actualiza lote (`LOTE`) y registra movimiento `ENTRADA` en `MOVIMIENTO`.
- **Tránsito de inventario**: al crear la orden se incrementa `cantidad_en_transito`; al recibir/cancelar se ajusta.
- **Reversión por anulación de venta**: al anular una factura se repone existencia y se registra movimiento de entrada por reversión.
- **Trazabilidad completa**: eventos en `EVENTO` para creación/aprobación/rechazo/confirmación/recepción/cancelación de orden, ventas, anulaciones, productos, clientes, proveedores y cambios de configuración.
- **Dashboard operativo real**: KPIs calculados desde BD (alertas, pendientes, en curso, ventas cobradas).
- **Selección de proveedor con contexto**: la nueva orden muestra oferta, precio, plazo, mínimo y puntaje del proveedor.
- **Módulo de recepciones**: vista dedicada de órdenes pendientes de recibir/recibidas.
- **Manejo de errores de negocio**: validaciones de estado, motivo obligatorio en rechazo/cancelación, existencia insuficiente en venta.
- **Reportes aislados**: reportes independientes de compras, inventario, ventas y proveedores (KPIs, desgloses y detalle) con opción de impresión/guardado en PDF.
- **Centro de comunicaciones**: vista de alertas operativas (stock bajo, aprobaciones pendientes, confirmaciones pendientes) y actividad reciente.
- **Historial de datos**: script de carga para simular 3-4 meses de operación (órdenes, recepciones, ventas, movimientos, evaluaciones y eventos).

## Nota técnica
- Stack: Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, MySQL.
- Base de datos: `azuracloud` (MySQL 8, Laragon). Esquema fuente: `entregables/3.- Modelo E-R (Entidad-Relación)/Modelo_E-R_AzuraCloud.sql`.
- Usuarios demo (contraseña: `Azura123!`): `admin`, `gerente`, `compras`, `almacen`.
