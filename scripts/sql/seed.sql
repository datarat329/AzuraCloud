/*
 Navicat Premium Dump SQL

 Source Server         : LOCAL Connection Laragon
 Source Server Type    : MySQL
 Source Server Version : 80403 (8.4.3)
 Source Host           : localhost:3306
 Source Schema         : azuracloud

 Target Server Type    : MySQL
 Target Server Version : 80403 (8.4.3)
 File Encoding         : 65001

 Date: 07/12/2026 14:16:23
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for almacen
-- ----------------------------
DROP TABLE IF EXISTS `almacen`;
CREATE TABLE `almacen`  (
  `id_almacen` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del almacen',
  `nombre` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre del almacen',
  `ubicacion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Ubicacion fisica',
  `responsable` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Responsable del almacen',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el almacen esta operativo',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta del registro',
  PRIMARY KEY (`id_almacen`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Almacen o sede donde se controla el inventario' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for categoria
-- ----------------------------
DROP TABLE IF EXISTS `categoria`;
CREATE TABLE `categoria`  (
  `id_categoria` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la categoria',
  `nombre` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre de la categoria',
  `descripcion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Descripcion ampliada',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si la categoria esta vigente',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta del registro',
  PRIMARY KEY (`id_categoria`) USING BTREE,
  UNIQUE INDEX `nombre`(`nombre` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Agrupacion de productos del catalogo Isneli' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for cliente
-- ----------------------------
DROP TABLE IF EXISTS `cliente`;
CREATE TABLE `cliente`  (
  `id_cliente` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del cliente',
  `rnc` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'RNC del cliente',
  `razon_social` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Razon social o nombre comercial',
  `telefono` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Telefono de contacto',
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Correo de contacto',
  `direccion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Direccion de entrega',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el cliente esta activo',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta',
  `tipo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'Persona',
  `cedula` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `whatsapp` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `ciudad` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `sector` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `fecha_nacimiento` date NULL DEFAULT NULL,
  `limite_credito` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `balance` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `tipo_cliente` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'Regular',
  `notas` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  PRIMARY KEY (`id_cliente`) USING BTREE,
  UNIQUE INDEX `rnc`(`rnc` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 22 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Cliente de Isneli (colmado, supermercado) para facturacion' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for detalle_factura
-- ----------------------------
DROP TABLE IF EXISTS `detalle_factura`;
CREATE TABLE `detalle_factura`  (
  `id_detalle_factura` bigint NOT NULL AUTO_INCREMENT COMMENT 'Identificador del detalle',
  `id_factura` int NOT NULL COMMENT 'Factura a la que pertenece',
  `id_producto` int NOT NULL COMMENT 'Producto facturado',
  `id_lote` int NULL DEFAULT NULL COMMENT 'Lote facturado',
  `cantidad` decimal(12, 3) NOT NULL COMMENT 'Cantidad facturada',
  `precio_unitario` decimal(10, 2) NOT NULL COMMENT 'Precio unitario de venta',
  `subtotal` decimal(12, 2) NOT NULL COMMENT 'cantidad por precio unitario',
  `descuento` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `precio_original` decimal(10, 2) NULL DEFAULT NULL,
  `precio_modificado` tinyint(1) NOT NULL DEFAULT 0,
  `modificado_por` int NULL DEFAULT NULL,
  `motivo_cambio_precio` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id_detalle_factura`) USING BTREE,
  INDEX `fk_detalle_factura_id_factura`(`id_factura` ASC) USING BTREE,
  INDEX `fk_detalle_factura_id_producto`(`id_producto` ASC) USING BTREE,
  INDEX `fk_detalle_factura_id_lote`(`id_lote` ASC) USING BTREE,
  CONSTRAINT `fk_detalle_factura_id_factura` FOREIGN KEY (`id_factura`) REFERENCES `factura` (`id_factura`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detalle_factura_id_lote` FOREIGN KEY (`id_lote`) REFERENCES `lote` (`id_lote`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_detalle_factura_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 33 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Lineas de producto facturadas' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for detalle_orden
-- ----------------------------
DROP TABLE IF EXISTS `detalle_orden`;
CREATE TABLE `detalle_orden`  (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT COMMENT 'Identificador del detalle',
  `id_orden` int NOT NULL COMMENT 'Orden a la que pertenece',
  `id_producto` int NOT NULL COMMENT 'Producto pedido',
  `cantidad` decimal(12, 3) NOT NULL COMMENT 'Cantidad pedida',
  `precio_unitario` decimal(10, 2) NOT NULL COMMENT 'Precio unitario acordado',
  `subtotal` decimal(12, 2) NOT NULL COMMENT 'cantidad por precio unitario',
  PRIMARY KEY (`id_detalle`) USING BTREE,
  INDEX `fk_detalle_orden_id_orden`(`id_orden` ASC) USING BTREE,
  INDEX `fk_detalle_orden_id_producto`(`id_producto` ASC) USING BTREE,
  CONSTRAINT `fk_detalle_orden_id_orden` FOREIGN KEY (`id_orden`) REFERENCES `orden_compra` (`id_orden`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_detalle_orden_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 19 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Lineas de producto de una orden de compra' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for evaluacion
-- ----------------------------
DROP TABLE IF EXISTS `evaluacion`;
CREATE TABLE `evaluacion`  (
  `id_evaluacion` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la evaluacion',
  `id_orden` int NOT NULL COMMENT 'Orden evaluada',
  `id_proveedor` int NOT NULL COMMENT 'Proveedor evaluado',
  `puntaje_precio` decimal(6, 2) NOT NULL COMMENT 'Puntaje del componente precio (40%)',
  `puntaje_cumplimiento` decimal(6, 2) NOT NULL COMMENT 'Puntaje de cumplimiento (30%)',
  `puntaje_tiempo` decimal(6, 2) NOT NULL COMMENT 'Puntaje de tiempo de entrega (20%)',
  `puntaje_calidad` decimal(6, 2) NOT NULL COMMENT 'Puntaje de calidad (10%)',
  `puntaje_total` decimal(6, 2) NOT NULL COMMENT 'Puntaje ponderado total',
  `fecha_evaluacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de la evaluacion',
  PRIMARY KEY (`id_evaluacion`) USING BTREE,
  INDEX `idx_eval_puntaje`(`puntaje_total` ASC) USING BTREE,
  INDEX `fk_evaluacion_id_orden`(`id_orden` ASC) USING BTREE,
  INDEX `fk_evaluacion_id_proveedor`(`id_proveedor` ASC) USING BTREE,
  CONSTRAINT `fk_evaluacion_id_orden` FOREIGN KEY (`id_orden`) REFERENCES `orden_compra` (`id_orden`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_evaluacion_id_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedor` (`id_proveedor`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Puntaje obtenido por un proveedor en una orden' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for evento
-- ----------------------------
DROP TABLE IF EXISTS `evento`;
CREATE TABLE `evento`  (
  `id_evento` bigint NOT NULL AUTO_INCREMENT COMMENT 'Identificador del evento',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que ejecuto la accion',
  `id_tipo_evento` int NOT NULL COMMENT 'Tipo de evento del catalogo',
  `entidad` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Entidad afectada',
  `entidad_id` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Identificador del registro afectado',
  `accion` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'INSERT, UPDATE, DELETE, APROBAR, RECHAZAR, EMITIR',
  `descripcion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Resumen legible del evento',
  `datos_anteriores` json NULL COMMENT 'Snapshot previo en formato JSON',
  `datos_nuevos` json NULL COMMENT 'Snapshot posterior en formato JSON',
  `ip_origen` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Direccion IP del origen',
  `severidad` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'INFO, AVISO, CRITICO',
  `fecha_evento` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del evento',
  PRIMARY KEY (`id_evento`) USING BTREE,
  INDEX `idx_evt_fecha`(`fecha_evento` ASC) USING BTREE,
  INDEX `idx_evt_usuario`(`id_usuario` ASC, `fecha_evento` ASC) USING BTREE,
  INDEX `idx_evt_entidad`(`entidad` ASC, `entidad_id` ASC) USING BTREE,
  INDEX `fk_evento_id_tipo_evento`(`id_tipo_evento` ASC) USING BTREE,
  CONSTRAINT `fk_evento_id_tipo_evento` FOREIGN KEY (`id_tipo_evento`) REFERENCES `tipo_evento` (`id_tipo_evento`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_evento_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 155 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Bitacora de auditoria: quien, cuando, que y sobre que entidad' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for factura
-- ----------------------------
DROP TABLE IF EXISTS `factura`;
CREATE TABLE `factura`  (
  `id_factura` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la factura',
  `numero_factura` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Numero de factura',
  `id_orden` int NULL DEFAULT NULL COMMENT 'Orden de compra relacionada',
  `id_cliente` int NOT NULL COMMENT 'Cliente facturado',
  `id_almacen` int NOT NULL COMMENT 'Almacen que despacha',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que emitio la factura',
  `fecha_emision` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de emision',
  `fecha_vencimiento` date NULL DEFAULT NULL COMMENT 'Fecha de vencimiento del cobro',
  `subtotal` decimal(12, 2) NOT NULL COMMENT 'Subtotal antes de impuestos',
  `impuesto` decimal(12, 2) NOT NULL COMMENT 'Monto de impuestos',
  `total` decimal(12, 2) NOT NULL COMMENT 'Total de la factura',
  `estado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'PENDIENTE, PAGADA, ANULADA',
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Notas de la factura',
  `tipo_comprobante` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'CONSUMIDOR_FINAL',
  `ncf` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `metodo_pago` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'EFECTIVO',
  `monto_recibido` decimal(12, 2) NULL DEFAULT NULL,
  `cambio` decimal(12, 2) NULL DEFAULT NULL,
  `descuento` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `nota_pie` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `pago_detalle` json NULL,
  PRIMARY KEY (`id_factura`) USING BTREE,
  UNIQUE INDEX `numero_factura`(`numero_factura` ASC) USING BTREE,
  INDEX `idx_fac_cliente`(`id_cliente` ASC, `fecha_emision` ASC) USING BTREE,
  INDEX `fk_factura_id_orden`(`id_orden` ASC) USING BTREE,
  INDEX `fk_factura_id_almacen`(`id_almacen` ASC) USING BTREE,
  INDEX `fk_factura_id_usuario`(`id_usuario` ASC) USING BTREE,
  CONSTRAINT `fk_factura_id_almacen` FOREIGN KEY (`id_almacen`) REFERENCES `almacen` (`id_almacen`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_factura_id_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_factura_id_orden` FOREIGN KEY (`id_orden`) REFERENCES `orden_compra` (`id_orden`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_factura_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 33 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Factura emitida a un cliente' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for inventario
-- ----------------------------
DROP TABLE IF EXISTS `inventario`;
CREATE TABLE `inventario`  (
  `id_producto` int NOT NULL COMMENT 'Productocontrolado',
  `id_almacen` int NOT NULL COMMENT 'Almacen donde se encuentra',
  `existencia` decimal(12, 3) NOT NULL COMMENT 'Cantidad disponible',
  `cantidad_en_transito` decimal(12, 3) NOT NULL COMMENT 'Cantidad pedida aun no recibida',
  `punto_reorden` decimal(12, 3) NOT NULL COMMENT 'Umbral que dispara el reabastecimiento',
  `stock_seguridad` decimal(12, 3) NOT NULL COMMENT 'Stock minimo de seguridad',
  `stock_maximo` decimal(12, 3) NOT NULL COMMENT 'Capacidad maxima parametrizada',
  `demanda_diaria_promedio` decimal(12, 3) NOT NULL COMMENT 'Demanda usada para calcular el pedido',
  `fecha_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Ultima actualizacion del saldo',
  PRIMARY KEY (`id_producto`, `id_almacen`) USING BTREE,
  INDEX `idx_inv_stock`(`existencia` ASC, `punto_reorden` ASC) USING BTREE,
  INDEX `fk_inventario_id_almacen`(`id_almacen` ASC) USING BTREE,
  CONSTRAINT `fk_inventario_id_almacen` FOREIGN KEY (`id_almacen`) REFERENCES `almacen` (`id_almacen`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_inventario_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Saldo de existencias por producto y almacen' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for lote
-- ----------------------------
DROP TABLE IF EXISTS `lote`;
CREATE TABLE `lote`  (
  `id_lote` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del lote',
  `id_producto` int NOT NULL COMMENT 'Producto al que pertenece el lote',
  `id_almacen` int NOT NULL COMMENT 'Almacen donde se encuentra el lote',
  `numero_lote` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Numero de lote del proveedor',
  `fecha_vencimiento` date NULL DEFAULT NULL COMMENT 'Fecha de vencimiento (perecederos)',
  `cantidad_disponible` decimal(12, 3) NOT NULL COMMENT 'Unidades disponibles del lote',
  `estado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'VIGENTE, VENCIDO, AGOTADO',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que registro el lote',
  `fecha_entrada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de entrada del lote',
  PRIMARY KEY (`id_lote`) USING BTREE,
  UNIQUE INDEX `numero_lote`(`numero_lote` ASC) USING BTREE,
  INDEX `idx_lote_vencimiento`(`fecha_vencimiento` ASC) USING BTREE,
  INDEX `fk_lote_id_producto`(`id_producto` ASC) USING BTREE,
  INDEX `fk_lote_id_almacen`(`id_almacen` ASC) USING BTREE,
  INDEX `fk_lote_id_usuario`(`id_usuario` ASC) USING BTREE,
  CONSTRAINT `fk_lote_id_almacen` FOREIGN KEY (`id_almacen`) REFERENCES `almacen` (`id_almacen`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_lote_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_lote_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 16 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Lote de producto con trazabilidad de vencimiento' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for movimiento
-- ----------------------------
DROP TABLE IF EXISTS `movimiento`;
CREATE TABLE `movimiento`  (
  `id_movimiento` bigint NOT NULL AUTO_INCREMENT COMMENT 'Identificador del movimiento',
  `id_producto` int NOT NULL COMMENT 'Producto afectado',
  `id_almacen` int NOT NULL COMMENT 'Almacen del movimiento',
  `id_lote` int NULL DEFAULT NULL COMMENT 'Lote implicado',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que registro el movimiento',
  `id_orden` int NULL DEFAULT NULL COMMENT 'Orden de compra que origina la recepcion',
  `id_factura` int NULL DEFAULT NULL COMMENT 'Factura asociada',
  `id_produccion` int NULL DEFAULT NULL COMMENT 'Consumo a produccion asociado',
  `id_perdida` int NULL DEFAULT NULL COMMENT 'Perdida o merma asociada',
  `tipo` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'ENTRADA, SALIDA, TRANSFERENCIA, AJUSTE, MERMA, PRODUCCION',
  `cantidad` decimal(12, 3) NOT NULL COMMENT 'Cantidad movida',
  `documento` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Remision, guia o numero de documento',
  `motivo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Motivo del movimiento',
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Notas adicionales',
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora del movimiento',
  PRIMARY KEY (`id_movimiento`) USING BTREE,
  INDEX `idx_mov_fecha`(`fecha` ASC) USING BTREE,
  INDEX `idx_mov_tipo`(`tipo` ASC) USING BTREE,
  INDEX `idx_mov_producto`(`id_producto` ASC, `fecha` ASC) USING BTREE,
  INDEX `fk_movimiento_id_almacen`(`id_almacen` ASC) USING BTREE,
  INDEX `fk_movimiento_id_lote`(`id_lote` ASC) USING BTREE,
  INDEX `fk_movimiento_id_usuario`(`id_usuario` ASC) USING BTREE,
  INDEX `fk_movimiento_id_orden`(`id_orden` ASC) USING BTREE,
  INDEX `fk_movimiento_id_factura`(`id_factura` ASC) USING BTREE,
  INDEX `fk_movimiento_id_produccion`(`id_produccion` ASC) USING BTREE,
  INDEX `fk_movimiento_id_perdida`(`id_perdida` ASC) USING BTREE,
  CONSTRAINT `fk_movimiento_id_almacen` FOREIGN KEY (`id_almacen`) REFERENCES `almacen` (`id_almacen`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_factura` FOREIGN KEY (`id_factura`) REFERENCES `factura` (`id_factura`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_lote` FOREIGN KEY (`id_lote`) REFERENCES `lote` (`id_lote`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_orden` FOREIGN KEY (`id_orden`) REFERENCES `orden_compra` (`id_orden`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_perdida` FOREIGN KEY (`id_perdida`) REFERENCES `perdida` (`id_perdida`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_produccion` FOREIGN KEY (`id_produccion`) REFERENCES `produccion` (`id_produccion`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_movimiento_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 58 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Registro de entradas, salidas, transferencias, mermas y consumo a produccion' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for orden_compra
-- ----------------------------
DROP TABLE IF EXISTS `orden_compra`;
CREATE TABLE `orden_compra`  (
  `id_orden` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la orden',
  `id_proveedor` int NOT NULL COMMENT 'Proveedor seleccionado',
  `id_usuario_crea` int NOT NULL COMMENT 'Usuario que genero la orden',
  `id_usuario_aprueba` int NULL DEFAULT NULL COMMENT 'Usuario que aprobo o rechazo',
  `numero_orden` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Numero de orden legible',
  `estado` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'PENDIENTE, ENVIADA, CONFIRMADA, PARCIALMENTE_RECIBIDA, RECIBIDA, CANCELADA',
  `monto_total` decimal(12, 2) NOT NULL COMMENT 'Monto total de la orden',
  `umbral_aplicado` decimal(12, 2) NOT NULL COMMENT 'Umbral de aprobacion vigente al crearla',
  `motivo_rechazo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Motivo si fue rechazada',
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de generacion',
  `fecha_aprobacion` datetime NULL DEFAULT NULL COMMENT 'Fecha de aprobacion o rechazo',
  `fecha_envio` datetime NULL DEFAULT NULL COMMENT 'Fecha de envio al proveedor',
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Notas de la orden',
  PRIMARY KEY (`id_orden`) USING BTREE,
  UNIQUE INDEX `numero_orden`(`numero_orden` ASC) USING BTREE,
  INDEX `idx_oc_estado`(`estado` ASC) USING BTREE,
  INDEX `idx_oc_proveedor`(`id_proveedor` ASC) USING BTREE,
  INDEX `fk_orden_compra_id_usuario_crea`(`id_usuario_crea` ASC) USING BTREE,
  INDEX `fk_orden_compra_id_usuario_aprueba`(`id_usuario_aprueba` ASC) USING BTREE,
  CONSTRAINT `fk_orden_compra_id_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedor` (`id_proveedor`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_orden_compra_id_usuario_aprueba` FOREIGN KEY (`id_usuario_aprueba`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_orden_compra_id_usuario_crea` FOREIGN KEY (`id_usuario_crea`) REFERENCES `usuario` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Orden de compra generada por el proceso estrategico' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for parametro
-- ----------------------------
DROP TABLE IF EXISTS `parametro`;
CREATE TABLE `parametro`  (
  `id_parametro` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del parametro',
  `nombre` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre logico del parametro',
  `descripcion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Explicacion del parametro',
  `valor` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Valor configurado',
  `tipo_dato` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'NUMERO, TEXTO, BOOLEANO, FECHA',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el parametro esta vigente',
  `id_usuario_modifica` int NULL DEFAULT NULL COMMENT 'Ultimo usuario que modifico el parametro',
  `fecha_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Fecha de ultima modificacion',
  PRIMARY KEY (`id_parametro`) USING BTREE,
  UNIQUE INDEX `nombre`(`nombre` ASC) USING BTREE,
  INDEX `fk_parametro_id_usuario_modifica`(`id_usuario_modifica` ASC) USING BTREE,
  CONSTRAINT `fk_parametro_id_usuario_modifica` FOREIGN KEY (`id_usuario_modifica`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Configuracion global parametrizable de reglas de negocio' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for perdida
-- ----------------------------
DROP TABLE IF EXISTS `perdida`;
CREATE TABLE `perdida`  (
  `id_perdida` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador de la perdida',
  `id_lote` int NOT NULL COMMENT 'Lote afectado',
  `id_movimiento` bigint NULL DEFAULT NULL COMMENT 'Movimiento de merma generado',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que registro la perdida',
  `cantidad` decimal(12, 3) NOT NULL COMMENT 'Cantidad perdida',
  `motivo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Vencimiento, dano, merma, robo',
  `estado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'REGISTRADA, AUTORIZADA, ANULADA',
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Notas de la perdida',
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha del registro',
  PRIMARY KEY (`id_perdida`) USING BTREE,
  INDEX `fk_perdida_id_lote`(`id_lote` ASC) USING BTREE,
  INDEX `fk_perdida_id_movimiento`(`id_movimiento` ASC) USING BTREE,
  INDEX `fk_perdida_id_usuario`(`id_usuario` ASC) USING BTREE,
  CONSTRAINT `fk_perdida_id_lote` FOREIGN KEY (`id_lote`) REFERENCES `lote` (`id_lote`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_perdida_id_movimiento` FOREIGN KEY (`id_movimiento`) REFERENCES `movimiento` (`id_movimiento`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_perdida_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Mermas, vencimientos, danos o perdidas de inventario' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for permiso
-- ----------------------------
DROP TABLE IF EXISTS `permiso`;
CREATE TABLE `permiso`  (
  `id_permiso` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del permiso',
  `codigo` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Codigo modulo.accion, ej. compras.aprobar',
  `descripcion` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Descripcion del permiso',
  `modulo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Modulo funcional al que pertenece',
  PRIMARY KEY (`id_permiso`) USING BTREE,
  UNIQUE INDEX `codigo`(`codigo` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 59 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Permiso granular del sistema (control de acceso RBAC)' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for produccion
-- ----------------------------
DROP TABLE IF EXISTS `produccion`;
CREATE TABLE `produccion`  (
  `id_produccion` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del registro de produccion',
  `id_lote` int NOT NULL COMMENT 'Lote consumido o reservado',
  `id_usuario` int NULL DEFAULT NULL COMMENT 'Usuario que autorizo el consumo',
  `cantidad` decimal(12, 3) NOT NULL COMMENT 'Cantidad enviada a produccion',
  `destino` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Linea, area o proceso destino',
  `orden_produccion` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Numero de orden de produccion',
  `estado` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'RESERVADA, CONSUMIDA, DEVUELTA',
  `observaciones` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Notas del consumo',
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha del registro',
  PRIMARY KEY (`id_produccion`) USING BTREE,
  INDEX `fk_produccion_id_lote`(`id_lote` ASC) USING BTREE,
  INDEX `fk_produccion_id_usuario`(`id_usuario` ASC) USING BTREE,
  CONSTRAINT `fk_produccion_id_lote` FOREIGN KEY (`id_lote`) REFERENCES `lote` (`id_lote`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_produccion_id_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Reserva o consumo de articulos enviados a produccion' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for producto
-- ----------------------------
DROP TABLE IF EXISTS `producto`;
CREATE TABLE `producto`  (
  `id_producto` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del producto',
  `id_categoria` int NOT NULL COMMENT 'Categoria a la que pertenece',
  `codigo` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Codigo interno / SKU',
  `nombre` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre comercial',
  `descripcion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Descripcion del producto',
  `unidad_medida` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Unidad de medida (caja, kg, unidad)',
  `costo_estandar` decimal(10, 2) NOT NULL COMMENT 'Costo estandar para valorizacion',
  `es_perecedero` tinyint(1) NOT NULL COMMENT 'Requiere control de lotes y vencimiento',
  `vida_util_dias` int NULL DEFAULT NULL COMMENT 'Vida util estimada en dias',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el producto esta vigente',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta del registro',
  `precio_venta` decimal(10, 2) NULL DEFAULT NULL,
  `codigo_barra` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `foto_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `impuesto_pct` decimal(5, 2) NOT NULL DEFAULT 18.00,
  `ubicacion` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `id_proveedor_principal` int NULL DEFAULT NULL,
  PRIMARY KEY (`id_producto`) USING BTREE,
  UNIQUE INDEX `codigo`(`codigo` ASC) USING BTREE,
  INDEX `fk_producto_id_categoria`(`id_categoria` ASC) USING BTREE,
  CONSTRAINT `fk_producto_id_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categoria` (`id_categoria`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 31 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Producto del catalogo susceptible de reabastecimiento' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for proveedor
-- ----------------------------
DROP TABLE IF EXISTS `proveedor`;
CREATE TABLE `proveedor`  (
  `id_proveedor` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del proveedor',
  `razon_social` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Razon social del proveedor',
  `rnc` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Registro nacional de contribuyentes',
  `telefono` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Telefono de contacto',
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Correo de contacto',
  `direccion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Direccion fisica',
  `contacto` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Nombre de la persona de contacto',
  `terminos_pago` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Condiciones de pago acordadas',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el proveedor esta habilitado',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de alta del registro',
  `tiempo_entrega_dias` int NULL DEFAULT NULL,
  `condicion_pago` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `balance` decimal(12, 2) NOT NULL DEFAULT 0.00,
  `notas` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL,
  PRIMARY KEY (`id_proveedor`) USING BTREE,
  UNIQUE INDEX `rnc`(`rnc` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Proveedor evaluado para el reabastecimiento' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for proveedor_producto
-- ----------------------------
DROP TABLE IF EXISTS `proveedor_producto`;
CREATE TABLE `proveedor_producto`  (
  `id_proveedor` int NOT NULL COMMENT 'Proveedor que ofrece el producto',
  `id_producto` int NOT NULL COMMENT 'Producto ofrecido',
  `precio_unitario` decimal(10, 2) NOT NULL COMMENT 'Precio unitario vigente',
  `tiempo_entrega_dias` int NOT NULL COMMENT 'Plazo de entrega en dias',
  `cantidad_minima_pedido` decimal(12, 3) NOT NULL COMMENT 'MOQ del proveedor',
  `vigencia_desde` date NOT NULL COMMENT 'Fecha desde la que aplica la condicion',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si la condicion esta vigente',
  PRIMARY KEY (`id_proveedor`, `id_producto`) USING BTREE,
  INDEX `fk_proveedor_producto_id_producto`(`id_producto` ASC) USING BTREE,
  CONSTRAINT `fk_proveedor_producto_id_producto` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_proveedor_producto_id_proveedor` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedor` (`id_proveedor`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Relacion muchos a muchos proveedor-producto con condiciones comerciales' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for rol
-- ----------------------------
DROP TABLE IF EXISTS `rol`;
CREATE TABLE `rol`  (
  `id_rol` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del rol',
  `nombre` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre del rol',
  `descripcion` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Responsabilidades del rol',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si el rol esta vigente',
  PRIMARY KEY (`id_rol`) USING BTREE,
  UNIQUE INDEX `nombre`(`nombre` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Rol funcional del equipo segun entrevista TFEA' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for rol_permiso
-- ----------------------------
DROP TABLE IF EXISTS `rol_permiso`;
CREATE TABLE `rol_permiso`  (
  `id_rol` int NOT NULL COMMENT 'Rol que recibe el permiso',
  `id_permiso` int NOT NULL COMMENT 'Permiso asignado',
  PRIMARY KEY (`id_rol`, `id_permiso`) USING BTREE,
  INDEX `fk_rol_permiso_id_permiso`(`id_permiso` ASC) USING BTREE,
  CONSTRAINT `fk_rol_permiso_id_permiso` FOREIGN KEY (`id_permiso`) REFERENCES `permiso` (`id_permiso`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rol_permiso_id_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Asignacion de permisos a roles' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for settings
-- ----------------------------
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings`  (
  `id_setting` int NOT NULL AUTO_INCREMENT,
  `clave` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `valor` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `tipo` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'string',
  `descripcion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_setting`) USING BTREE,
  UNIQUE INDEX `clave`(`clave` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 20 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for tipo_evento
-- ----------------------------
DROP TABLE IF EXISTS `tipo_evento`;
CREATE TABLE `tipo_evento`  (
  `id_tipo_evento` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del tipo de evento',
  `codigo` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Codigo del evento',
  `descripcion` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Descripcion del evento',
  `modulo` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Modulo funcional relacionado',
  PRIMARY KEY (`id_tipo_evento`) USING BTREE,
  UNIQUE INDEX `codigo`(`codigo` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 27 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Catalogo de tipos de eventos auditables' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Table structure for usuario
-- ----------------------------
DROP TABLE IF EXISTS `usuario`;
CREATE TABLE `usuario`  (
  `id_usuario` int NOT NULL AUTO_INCREMENT COMMENT 'Identificador del usuario',
  `id_rol` int NOT NULL COMMENT 'Rol funcional asignado',
  `id_almacen` int NULL DEFAULT NULL COMMENT 'Almacen por defecto del usuario',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre de usuario para inicio de sesion',
  `nombre` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Nombre del usuario',
  `apellido` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Apellido del usuario',
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Correo institucional',
  `telefono` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Telefono de contacto',
  `contrasena_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'Hash de la contrasena (nunca texto plano)',
  `activo` tinyint(1) NOT NULL COMMENT 'Indica si la cuenta esta activa',
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creacion de la cuenta',
  `ultimo_acceso` datetime NULL DEFAULT NULL COMMENT 'Ultimo inicio de sesion exitoso',
  `intentos_fallidos` smallint NOT NULL COMMENT 'Intentos fallidos consecutivos',
  `bloqueado` tinyint(1) NOT NULL COMMENT 'Indica si la cuenta esta bloqueada',
  `token_recuperacion` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT 'Token de recuperacion de contrasena',
  `token_expira` datetime NULL DEFAULT NULL COMMENT 'Vencimiento del token de recuperacion',
  `sucursal` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `foto_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id_usuario`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE,
  UNIQUE INDEX `email`(`email` ASC) USING BTREE,
  INDEX `fk_usuario_id_rol`(`id_rol` ASC) USING BTREE,
  INDEX `fk_usuario_id_almacen`(`id_almacen` ASC) USING BTREE,
  CONSTRAINT `fk_usuario_id_almacen` FOREIGN KEY (`id_almacen`) REFERENCES `almacen` (`id_almacen`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_usuario_id_rol` FOREIGN KEY (`id_rol`) REFERENCES `rol` (`id_rol`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = 'Usuario del sistema con identidad, contacto, estado de acceso y auditoria' ROW_FORMAT = Dynamic;

-- ----------------------------
-- View structure for v_eventos_recientes
-- ----------------------------
DROP VIEW IF EXISTS `v_eventos_recientes`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `v_eventos_recientes` AS select `e`.`id_evento` AS `id_evento`,`te`.`codigo` AS `tipo_evento`,`u`.`username` AS `usuario`,`e`.`entidad` AS `entidad`,`e`.`entidad_id` AS `entidad_id`,`e`.`accion` AS `accion`,`e`.`descripcion` AS `descripcion`,`e`.`severidad` AS `severidad`,`e`.`fecha_evento` AS `fecha_evento` from ((`evento` `e` left join `usuario` `u` on((`u`.`id_usuario` = `e`.`id_usuario`))) join `tipo_evento` `te` on((`te`.`id_tipo_evento` = `e`.`id_tipo_evento`))) order by `e`.`fecha_evento` desc;

-- ----------------------------
-- View structure for v_ordenes_pendientes
-- ----------------------------
DROP VIEW IF EXISTS `v_ordenes_pendientes`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `v_ordenes_pendientes` AS select `o`.`numero_orden` AS `numero_orden`,`pr`.`razon_social` AS `proveedor`,`o`.`monto_total` AS `monto_total`,`o`.`umbral_aplicado` AS `umbral_aplicado`,`u`.`username` AS `creada_por`,`o`.`fecha_creacion` AS `fecha_creacion`,`o`.`estado` AS `estado` from ((`orden_compra` `o` join `proveedor` `pr` on((`pr`.`id_proveedor` = `o`.`id_proveedor`))) join `usuario` `u` on((`u`.`id_usuario` = `o`.`id_usuario_crea`))) where (`o`.`estado` = 'PENDIENTE');

-- ----------------------------
-- View structure for v_stock_disponible
-- ----------------------------
DROP VIEW IF EXISTS `v_stock_disponible`;
CREATE ALGORITHM = UNDEFINED SQL SECURITY DEFINER VIEW `v_stock_disponible` AS select `p`.`codigo` AS `codigo`,`p`.`nombre` AS `producto`,`a`.`nombre` AS `almacen`,`i`.`existencia` AS `existencia`,`i`.`punto_reorden` AS `punto_reorden`,`i`.`stock_seguridad` AS `stock_seguridad`,(case when (`i`.`existencia` <= `i`.`stock_seguridad`) then 'CRITICO' when (`i`.`existencia` <= `i`.`punto_reorden`) then 'BAJO' else 'NORMAL' end) AS `estado_stock` from ((`inventario` `i` join `producto` `p` on((`p`.`id_producto` = `i`.`id_producto`))) join `almacen` `a` on((`a`.`id_almacen` = `i`.`id_almacen`)));

-- ----------------------------
-- Triggers structure for table inventario
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_aud_inventario_au`;
delimiter ;;
CREATE TRIGGER `trg_aud_inventario_au` AFTER UPDATE ON `inventario` FOR EACH ROW BEGIN
  INSERT INTO EVENTO (id_usuario,id_tipo_evento,entidad,entidad_id,accion,descripcion,datos_anteriores,datos_nuevos,severidad,fecha_evento) VALUES (NULL, CASE WHEN NEW.existencia <= NEW.punto_reorden THEN 15 ELSE 5 END, 'INVENTARIO', NEW.id_producto, 'UPDATE', CONCAT('Stock del producto ',NEW.id_producto,' ahora es ',NEW.existencia), JSON_OBJECT('existencia',OLD.existencia), JSON_OBJECT('existencia',NEW.existencia), CASE WHEN NEW.existencia <= NEW.punto_reorden THEN 'AVISO' ELSE 'INFO' END, NOW());
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table movimiento
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_aud_movimiento_ai`;
delimiter ;;
CREATE TRIGGER `trg_aud_movimiento_ai` AFTER INSERT ON `movimiento` FOR EACH ROW BEGIN
  INSERT INTO EVENTO (id_usuario,id_tipo_evento,entidad,entidad_id,accion,descripcion,datos_nuevos,severidad,fecha_evento) VALUES (NEW.id_usuario, CASE NEW.tipo WHEN 'ENTRADA' THEN 4 WHEN 'SALIDA' THEN 5 WHEN 'MERMA' THEN 7 WHEN 'PRODUCCION' THEN 8 ELSE 5 END, 'MOVIMIENTO', NEW.id_movimiento, 'INSERT', CONCAT('Movimiento ',NEW.tipo,' de ',NEW.cantidad,' del producto ',NEW.id_producto), JSON_OBJECT('id_movimiento',NEW.id_movimiento,'tipo',NEW.tipo,'cantidad',NEW.cantidad), 'INFO', NOW());
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table orden_compra
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_aud_orden_au`;
delimiter ;;
CREATE TRIGGER `trg_aud_orden_au` AFTER UPDATE ON `orden_compra` FOR EACH ROW BEGIN
  INSERT INTO EVENTO (id_usuario,id_tipo_evento,entidad,entidad_id,accion,descripcion,datos_anteriores,datos_nuevos,severidad,fecha_evento) VALUES (NEW.id_usuario_aprueba, CASE NEW.estado WHEN 'ENVIADA' THEN 13 WHEN 'CONFIRMADA' THEN 14 WHEN 'CANCELADA' THEN 12 ELSE 11 END, 'ORDEN_COMPRA', NEW.id_orden, 'UPDATE', CONCAT('Orden ',NEW.numero_orden,' cambio a ',NEW.estado), JSON_OBJECT('estado',OLD.estado,'monto',OLD.monto_total), JSON_OBJECT('estado',NEW.estado,'monto',NEW.monto_total), CASE WHEN NEW.estado='CANCELADA' THEN 'AVISO' ELSE 'INFO' END, NOW());
END
;;
delimiter ;

-- ----------------------------
-- Triggers structure for table parametro
-- ----------------------------
DROP TRIGGER IF EXISTS `trg_aud_parametro_au`;
delimiter ;;
CREATE TRIGGER `trg_aud_parametro_au` AFTER UPDATE ON `parametro` FOR EACH ROW BEGIN
  INSERT INTO EVENTO (id_usuario,id_tipo_evento,entidad,entidad_id,accion,descripcion,datos_anteriores,datos_nuevos,severidad,fecha_evento) VALUES (NEW.id_usuario_modifica,16,'PARAMETRO',NEW.id_parametro,'UPDATE', CONCAT('Parametro ',NEW.nombre,' cambiado de ',OLD.valor,' a ',NEW.valor), JSON_OBJECT('valor',OLD.valor), JSON_OBJECT('valor',NEW.valor), 'AVISO', NOW());
END
;;
delimiter ;

SET FOREIGN_KEY_CHECKS = 1;
