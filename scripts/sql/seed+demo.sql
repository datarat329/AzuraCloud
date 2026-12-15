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

 Date: 07/12/2026 14:16:46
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
-- Records of almacen
-- ----------------------------
INSERT INTO `almacen` VALUES (1, 'Almacen Central Isneli', 'Santiago, Republica Dominicana', 'Emmanuel del Rosario', 1, '2026-12-05 22:18:01');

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
-- Records of categoria
-- ----------------------------
INSERT INTO `categoria` VALUES (1, 'Abarrotes', 'Productos de consumo general', 1, '2026-12-05 22:18:01');
INSERT INTO `categoria` VALUES (2, 'Bebidas', 'Bebidas frias y calientes', 1, '2026-12-05 22:18:01');
INSERT INTO `categoria` VALUES (3, 'Lacteos', 'Leche, queso y derivados', 1, '2026-12-05 22:18:01');
INSERT INTO `categoria` VALUES (4, 'Panaderia', 'Panes y postres de Isneli', 1, '2026-12-05 22:18:01');
INSERT INTO `categoria` VALUES (5, 'Granos', 'Categoría Granos', 1, '2026-12-06 19:58:35');
INSERT INTO `categoria` VALUES (6, 'Aceites', 'Categoría Aceites', 1, '2026-12-06 19:58:35');
INSERT INTO `categoria` VALUES (7, 'Enlatados', 'Categoría Enlatados', 1, '2026-12-06 19:58:35');
INSERT INTO `categoria` VALUES (8, 'Limpieza', 'Categoría Limpieza', 1, '2026-12-06 19:58:35');
INSERT INTO `categoria` VALUES (9, 'Snacks', 'Categoría Snacks', 1, '2026-12-06 19:58:35');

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
-- Records of cliente
-- ----------------------------
INSERT INTO `cliente` VALUES (1, '101777777', 'Colmado Central', '809-555-0303', NULL, 'Santiago', 1, '2026-12-05 22:18:01', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (2, '102888888', 'Supermercado Isneli', '809-555-0404', NULL, 'Santiago', 1, '2026-12-05 22:18:01', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (3, '131000111', 'Colmado San Miguel', '809-555-1001', 'colmado.sanmiguel@cliente.do', 'Santiago', 1, '2026-12-06 19:19:24', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (4, '131000222', 'Supermercado La Economía', '809-555-1002', 'laeconomia@cliente.do', 'Santo Domingo', 1, '2026-12-06 19:19:24', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (5, '131000333', 'Panadería Dulce Hogar', '809-555-1003', 'dulcehogar@cliente.do', 'La Vega', 1, '2026-12-06 19:19:24', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (6, '131000444', 'Cafetería El Punto', '809-555-1004', 'elpunto@cliente.do', 'Moca', 1, '2026-12-06 19:19:24', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (7, '131100001', 'Colmado La Esperanza', '809-555-3001', 'laesperanza@mail.com', 'Santo Domingo Norte', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (8, '131100002', 'Mini Market Los Primos', '809-555-3002', 'losprimos@mail.com', 'Santiago', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (9, '131100003', 'Comedor Doña Ana', '809-555-3003', 'donaana@mail.com', 'San Cristóbal', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (10, '131100004', 'Supermercado Mi Pueblo', '809-555-3004', 'mipueblo@mail.com', 'La Vega', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (11, '131100005', 'Cafetería Central', '809-555-3005', 'cafecentral@mail.com', 'Moca', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (12, '131100006', 'Hotel Vista Mar', '809-555-3006', 'compras@vistamar.do', 'Puerto Plata', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (13, '131100007', 'Restaurante El Sabor', '809-555-3007', 'elsabor@mail.com', 'Bonao', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (14, '131100008', 'Bodega Don Pedro', '809-555-3008', 'donpedro@mail.com', 'San Francisco', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (15, '131100009', 'Colmado 24 Horas', '809-555-3009', '24horas@mail.com', 'Santo Domingo', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (16, '131100010', 'Panadería La Delicia', '809-555-3010', 'ladelicia@mail.com', 'Los Alcarrizos', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (17, '131100011', 'Tienda Santa Rosa', '809-555-3011', 'santarosa@mail.com', 'Higuey', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (18, '131100012', 'Empacadora del Este', '809-555-3012', 'empacadora@mail.com', 'La Romana', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (19, '131100013', 'Servicios Empresariales JR', '809-555-3013', 'jrservicios@mail.com', 'Santo Domingo', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (20, '131100014', 'Fundación Buen Vivir', '809-555-3014', 'buenvivir@mail.com', 'San Juan', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);
INSERT INTO `cliente` VALUES (21, '131100015', 'Comedor Escolar Luz', '809-555-3015', 'comedorluz@mail.com', 'Barahona', 1, '2026-12-06 19:58:47', 'Persona', NULL, NULL, NULL, NULL, NULL, 0.00, 0.00, 'Regular', NULL);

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
-- Records of detalle_factura
-- ----------------------------
INSERT INTO `detalle_factura` VALUES (1, 1, 1, NULL, 10.000, 180.00, 1800.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (2, 2, 2, NULL, 5.000, 600.00, 3000.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (3, 3, 3, NULL, 12.000, 250.00, 3000.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (4, 4, 4, NULL, 8.000, 1100.00, 8800.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (5, 5, 1, NULL, 15.000, 185.00, 2775.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (6, 6, 3, NULL, 20.000, 260.00, 5200.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (7, 7, 2, NULL, 7.000, 620.00, 4340.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (8, 8, 4, NULL, 6.000, 1150.00, 6900.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (9, 9, 3, NULL, 18.000, 255.00, 4590.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (10, 10, 1, NULL, 25.000, 190.00, 4750.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (11, 11, 2, NULL, 9.000, 610.00, 5490.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (12, 12, 4, NULL, 4.000, 1200.00, 4800.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (13, 13, 5, NULL, 1.000, 513.00, 513.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (14, 14, 6, NULL, 2.000, 567.00, 1134.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (15, 15, 3, NULL, 3.000, 243.00, 729.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (16, 16, 7, NULL, 4.000, 60.75, 243.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (17, 17, 8, NULL, 5.000, 351.00, 1755.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (18, 18, 2, NULL, 1.000, 114.75, 114.75, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (19, 19, 9, NULL, 2.000, 128.25, 256.50, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (20, 20, 10, NULL, 3.000, 101.25, 303.75, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (21, 21, 11, NULL, 4.000, 47.25, 189.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (22, 22, 12, NULL, 5.000, 283.50, 1417.50, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (23, 23, 13, NULL, 1.000, 74.25, 74.25, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (24, 24, 14, NULL, 2.000, 87.75, 175.50, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (25, 25, 15, NULL, 3.000, 121.50, 364.50, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (26, 26, 16, NULL, 4.000, 148.50, 594.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (27, 27, 17, NULL, 5.000, 236.25, 1181.25, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (28, 28, 18, NULL, 1.000, 195.75, 195.75, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (29, 29, 19, NULL, 2.000, 216.00, 432.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (30, 30, 20, NULL, 3.000, 175.50, 526.50, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (31, 31, 4, NULL, 4.000, 128.25, 513.00, 0.00, NULL, 0, NULL, NULL);
INSERT INTO `detalle_factura` VALUES (32, 32, 21, NULL, 5.000, 47.25, 236.25, 0.00, NULL, 0, NULL, NULL);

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
-- Records of detalle_orden
-- ----------------------------
INSERT INTO `detalle_orden` VALUES (1, 1, 1, 100.000, 120.00, 12000.00);
INSERT INTO `detalle_orden` VALUES (2, 2, 2, 60.000, 450.00, 27000.00);
INSERT INTO `detalle_orden` VALUES (3, 3, 3, 80.000, 180.00, 14400.00);
INSERT INTO `detalle_orden` VALUES (4, 4, 4, 40.000, 800.00, 32000.00);
INSERT INTO `detalle_orden` VALUES (5, 5, 1, 120.000, 125.00, 15000.00);
INSERT INTO `detalle_orden` VALUES (6, 6, 2, 90.000, 440.00, 39600.00);
INSERT INTO `detalle_orden` VALUES (7, 7, 3, 70.000, 185.00, 12950.00);
INSERT INTO `detalle_orden` VALUES (8, 8, 4, 55.000, 790.00, 43450.00);
INSERT INTO `detalle_orden` VALUES (9, 9, 1, 150.000, 130.00, 19500.00);
INSERT INTO `detalle_orden` VALUES (10, 10, 2, 75.000, 460.00, 34500.00);
INSERT INTO `detalle_orden` VALUES (11, 11, 3, 95.000, 190.00, 18050.00);
INSERT INTO `detalle_orden` VALUES (12, 12, 4, 65.000, 820.00, 53300.00);
INSERT INTO `detalle_orden` VALUES (13, 13, 5, 40.000, 361.00, 14440.00);
INSERT INTO `detalle_orden` VALUES (14, 14, 6, 30.000, 399.00, 11970.00);
INSERT INTO `detalle_orden` VALUES (15, 15, 3, 50.000, 171.00, 8550.00);
INSERT INTO `detalle_orden` VALUES (16, 16, 26, 50.000, 70.00, 3500.00);
INSERT INTO `detalle_orden` VALUES (17, 17, 5, 75.000, 380.00, 28500.00);
INSERT INTO `detalle_orden` VALUES (18, 17, 10, 128.000, 75.00, 9600.00);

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
-- Records of evaluacion
-- ----------------------------
INSERT INTO `evaluacion` VALUES (1, 1, 1, 0.35, 0.25, 0.16, 0.09, 0.85, '2026-08-09 13:30:00');
INSERT INTO `evaluacion` VALUES (2, 2, 2, 0.37, 0.28, 0.18, 0.09, 0.88, '2026-08-22 13:30:00');
INSERT INTO `evaluacion` VALUES (3, 3, 1, 0.39, 0.25, 0.16, 0.09, 0.91, '2026-09-06 13:30:00');
INSERT INTO `evaluacion` VALUES (4, 4, 2, 0.35, 0.28, 0.18, 0.09, 0.94, '2026-09-19 13:30:00');
INSERT INTO `evaluacion` VALUES (5, 5, 1, 0.37, 0.25, 0.16, 0.09, 0.85, '2026-10-02 13:30:00');
INSERT INTO `evaluacion` VALUES (6, 7, 1, 0.35, 0.25, 0.16, 0.09, 0.91, '2026-10-16 13:30:00');
INSERT INTO `evaluacion` VALUES (7, 8, 2, 0.37, 0.28, 0.18, 0.09, 0.94, '2026-10-29 13:30:00');
INSERT INTO `evaluacion` VALUES (8, 9, 1, 0.39, 0.25, 0.16, 0.09, 0.85, '2026-11-07 13:30:00');
INSERT INTO `evaluacion` VALUES (9, 10, 2, 0.35, 0.28, 0.18, 0.09, 0.88, '2026-11-14 13:30:00');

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
-- Records of evento
-- ----------------------------
INSERT INTO `evento` VALUES (1, NULL, 1, 'SISTEMA', 'AZURACLOUD', 'INIT', 'Base de datos azuracloud inicializada correctamente', NULL, NULL, NULL, 'INFO', '2026-12-05 22:18:01');
INSERT INTO `evento` VALUES (2, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 115.000', '{\"existencia\": 15.000}', '{\"existencia\": 115.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (3, 4, 4, 'MOVIMIENTO', '1', 'INSERT', 'Movimiento ENTRADA de 100.000 del producto 1', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 100.000, \"id_movimiento\": 1}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (4, 3, 10, 'orden_compra', '1', 'INSERT', 'Orden OC-2026-0001 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-05 13:30:00');
INSERT INTO `evento` VALUES (5, 2, 11, 'orden_compra', '1', 'APROBAR', 'Orden OC-2026-0001 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-05 14:30:00');
INSERT INTO `evento` VALUES (6, 4, 14, 'orden_compra', '1', 'RECEPCION', 'Recepción completa de OC-2026-0001 (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-08 13:30:00');
INSERT INTO `evento` VALUES (7, NULL, 5, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 68.000', '{\"existencia\": 8.000}', '{\"existencia\": 68.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (8, 4, 4, 'MOVIMIENTO', '2', 'INSERT', 'Movimiento ENTRADA de 60.000 del producto 2', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 60.000, \"id_movimiento\": 2}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (9, 3, 10, 'orden_compra', '2', 'INSERT', 'Orden OC-2026-0002 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-18 13:30:00');
INSERT INTO `evento` VALUES (10, 2, 11, 'orden_compra', '2', 'APROBAR', 'Orden OC-2026-0002 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-18 14:30:00');
INSERT INTO `evento` VALUES (11, 4, 14, 'orden_compra', '2', 'RECEPCION', 'Recepción completa de OC-2026-0002 (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-21 13:30:00');
INSERT INTO `evento` VALUES (12, NULL, 5, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 200.000', '{\"existencia\": 120.000}', '{\"existencia\": 200.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (13, 4, 4, 'MOVIMIENTO', '3', 'INSERT', 'Movimiento ENTRADA de 80.000 del producto 3', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 80.000, \"id_movimiento\": 3}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (14, 3, 10, 'orden_compra', '3', 'INSERT', 'Orden OC-2026-0003 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-02 13:30:00');
INSERT INTO `evento` VALUES (15, 2, 11, 'orden_compra', '3', 'APROBAR', 'Orden OC-2026-0003 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-02 14:30:00');
INSERT INTO `evento` VALUES (16, 4, 14, 'orden_compra', '3', 'RECEPCION', 'Recepción completa de OC-2026-0003 (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-05 13:30:00');
INSERT INTO `evento` VALUES (17, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 100.000', '{\"existencia\": 60.000}', '{\"existencia\": 100.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (18, 4, 4, 'MOVIMIENTO', '4', 'INSERT', 'Movimiento ENTRADA de 40.000 del producto 4', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 40.000, \"id_movimiento\": 4}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (19, 3, 10, 'orden_compra', '4', 'INSERT', 'Orden OC-2026-0004 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-15 13:30:00');
INSERT INTO `evento` VALUES (20, 2, 11, 'orden_compra', '4', 'APROBAR', 'Orden OC-2026-0004 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-15 14:30:00');
INSERT INTO `evento` VALUES (21, 4, 14, 'orden_compra', '4', 'RECEPCION', 'Recepción completa de OC-2026-0004 (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-18 13:30:00');
INSERT INTO `evento` VALUES (22, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 235.000', '{\"existencia\": 115.000}', '{\"existencia\": 235.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (23, 4, 4, 'MOVIMIENTO', '5', 'INSERT', 'Movimiento ENTRADA de 120.000 del producto 1', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 120.000, \"id_movimiento\": 5}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (24, 3, 10, 'orden_compra', '5', 'INSERT', 'Orden OC-2026-0005 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-28 13:30:00');
INSERT INTO `evento` VALUES (25, 2, 11, 'orden_compra', '5', 'APROBAR', 'Orden OC-2026-0005 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-28 14:30:00');
INSERT INTO `evento` VALUES (26, 4, 14, 'orden_compra', '5', 'RECEPCION', 'Recepción completa de OC-2026-0005 (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-01 13:30:00');
INSERT INTO `evento` VALUES (27, 3, 10, 'orden_compra', '6', 'INSERT', 'Orden OC-2026-0006 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-06 13:30:00');
INSERT INTO `evento` VALUES (28, 2, 11, 'orden_compra', '6', 'RECHAZAR', 'Orden OC-2026-0006 rechazada (histórico)', NULL, NULL, NULL, 'AVISO', '2026-10-06 14:30:00');
INSERT INTO `evento` VALUES (29, NULL, 5, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 270.000', '{\"existencia\": 200.000}', '{\"existencia\": 270.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (30, 4, 4, 'MOVIMIENTO', '6', 'INSERT', 'Movimiento ENTRADA de 70.000 del producto 3', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 70.000, \"id_movimiento\": 6}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (31, 3, 10, 'orden_compra', '7', 'INSERT', 'Orden OC-2026-0007 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-12 13:30:00');
INSERT INTO `evento` VALUES (32, 2, 11, 'orden_compra', '7', 'APROBAR', 'Orden OC-2026-0007 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-12 14:30:00');
INSERT INTO `evento` VALUES (33, 4, 14, 'orden_compra', '7', 'RECEPCION', 'Recepción completa de OC-2026-0007 (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-15 13:30:00');
INSERT INTO `evento` VALUES (34, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 155.000', '{\"existencia\": 100.000}', '{\"existencia\": 155.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (35, 4, 4, 'MOVIMIENTO', '7', 'INSERT', 'Movimiento ENTRADA de 55.000 del producto 4', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 55.000, \"id_movimiento\": 7}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (36, 3, 10, 'orden_compra', '8', 'INSERT', 'Orden OC-2026-0008 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-25 13:30:00');
INSERT INTO `evento` VALUES (37, 2, 11, 'orden_compra', '8', 'APROBAR', 'Orden OC-2026-0008 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-25 14:30:00');
INSERT INTO `evento` VALUES (38, 4, 14, 'orden_compra', '8', 'RECEPCION', 'Recepción completa de OC-2026-0008 (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-28 13:30:00');
INSERT INTO `evento` VALUES (39, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 385.000', '{\"existencia\": 235.000}', '{\"existencia\": 385.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (40, 4, 4, 'MOVIMIENTO', '8', 'INSERT', 'Movimiento ENTRADA de 150.000 del producto 1', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 150.000, \"id_movimiento\": 8}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (41, 3, 10, 'orden_compra', '9', 'INSERT', 'Orden OC-2026-0009 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-03 13:30:00');
INSERT INTO `evento` VALUES (42, 2, 11, 'orden_compra', '9', 'APROBAR', 'Orden OC-2026-0009 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-03 14:30:00');
INSERT INTO `evento` VALUES (43, 4, 14, 'orden_compra', '9', 'RECEPCION', 'Recepción completa de OC-2026-0009 (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-06 13:30:00');
INSERT INTO `evento` VALUES (44, NULL, 5, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 143.000', '{\"existencia\": 68.000}', '{\"existencia\": 143.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (45, 4, 4, 'MOVIMIENTO', '9', 'INSERT', 'Movimiento ENTRADA de 75.000 del producto 2', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 75.000, \"id_movimiento\": 9}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (46, 3, 10, 'orden_compra', '10', 'INSERT', 'Orden OC-2026-0010 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-10 13:30:00');
INSERT INTO `evento` VALUES (47, 2, 11, 'orden_compra', '10', 'APROBAR', 'Orden OC-2026-0010 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-10 14:30:00');
INSERT INTO `evento` VALUES (48, 4, 14, 'orden_compra', '10', 'RECEPCION', 'Recepción completa de OC-2026-0010 (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-13 13:30:00');
INSERT INTO `evento` VALUES (49, 3, 10, 'orden_compra', '11', 'INSERT', 'Orden OC-2026-0011 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-18 13:30:00');
INSERT INTO `evento` VALUES (50, 2, 11, 'orden_compra', '11', 'APROBAR', 'Orden OC-2026-0011 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-18 14:30:00');
INSERT INTO `evento` VALUES (51, 3, 10, 'orden_compra', '12', 'INSERT', 'Orden OC-2026-0012 creada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-25 13:30:00');
INSERT INTO `evento` VALUES (52, 2, 11, 'orden_compra', '12', 'APROBAR', 'Orden OC-2026-0012 aprobada (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-25 14:30:00');
INSERT INTO `evento` VALUES (53, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 375.000', '{\"existencia\": 385.000}', '{\"existencia\": 375.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (54, 1, 5, 'MOVIMIENTO', '10', 'INSERT', 'Movimiento SALIDA de 10.000 del producto 1', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 10.000, \"id_movimiento\": 10}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (55, 1, 9, 'factura', '1', 'INSERT', 'Factura FAC-2026-0001 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-07 18:00:00');
INSERT INTO `evento` VALUES (56, NULL, 5, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 138.000', '{\"existencia\": 143.000}', '{\"existencia\": 138.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (57, 1, 5, 'MOVIMIENTO', '11', 'INSERT', 'Movimiento SALIDA de 5.000 del producto 2', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 5.000, \"id_movimiento\": 11}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (58, 1, 9, 'factura', '2', 'INSERT', 'Factura FAC-2026-0002 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-08-20 18:00:00');
INSERT INTO `evento` VALUES (59, NULL, 5, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 258.000', '{\"existencia\": 270.000}', '{\"existencia\": 258.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (60, 1, 5, 'MOVIMIENTO', '12', 'INSERT', 'Movimiento SALIDA de 12.000 del producto 3', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 12.000, \"id_movimiento\": 12}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (61, 1, 9, 'factura', '3', 'INSERT', 'Factura FAC-2026-0003 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-05 18:00:00');
INSERT INTO `evento` VALUES (62, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 147.000', '{\"existencia\": 155.000}', '{\"existencia\": 147.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (63, 1, 5, 'MOVIMIENTO', '13', 'INSERT', 'Movimiento SALIDA de 8.000 del producto 4', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 8.000, \"id_movimiento\": 13}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (64, 1, 9, 'factura', '4', 'INSERT', 'Factura FAC-2026-0004 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-09-18 18:00:00');
INSERT INTO `evento` VALUES (65, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 360.000', '{\"existencia\": 375.000}', '{\"existencia\": 360.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (66, 1, 5, 'MOVIMIENTO', '14', 'INSERT', 'Movimiento SALIDA de 15.000 del producto 1', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 15.000, \"id_movimiento\": 14}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (67, 1, 9, 'factura', '5', 'INSERT', 'Factura FAC-2026-0005 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-02 18:00:00');
INSERT INTO `evento` VALUES (68, NULL, 5, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 238.000', '{\"existencia\": 258.000}', '{\"existencia\": 238.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (69, 1, 5, 'MOVIMIENTO', '15', 'INSERT', 'Movimiento SALIDA de 20.000 del producto 3', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 20.000, \"id_movimiento\": 15}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (70, 1, 9, 'factura', '6', 'INSERT', 'Factura FAC-2026-0006 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-16 18:00:00');
INSERT INTO `evento` VALUES (71, NULL, 5, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 131.000', '{\"existencia\": 138.000}', '{\"existencia\": 131.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (72, 1, 5, 'MOVIMIENTO', '16', 'INSERT', 'Movimiento SALIDA de 7.000 del producto 2', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 7.000, \"id_movimiento\": 16}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (73, 1, 9, 'factura', '7', 'INSERT', 'Factura FAC-2026-0007 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-10-29 18:00:00');
INSERT INTO `evento` VALUES (74, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 141.000', '{\"existencia\": 147.000}', '{\"existencia\": 141.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (75, 1, 5, 'MOVIMIENTO', '17', 'INSERT', 'Movimiento SALIDA de 6.000 del producto 4', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 6.000, \"id_movimiento\": 17}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (76, 1, 9, 'factura', '8', 'INSERT', 'Factura FAC-2026-0008 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-06 18:00:00');
INSERT INTO `evento` VALUES (77, NULL, 5, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 220.000', '{\"existencia\": 238.000}', '{\"existencia\": 220.000}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (78, 1, 5, 'MOVIMIENTO', '18', 'INSERT', 'Movimiento SALIDA de 18.000 del producto 3', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 18.000, \"id_movimiento\": 18}', NULL, 'INFO', '2026-12-06 15:19:24');
INSERT INTO `evento` VALUES (79, 1, 9, 'factura', '9', 'INSERT', 'Factura FAC-2026-0009 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-14 18:00:00');
INSERT INTO `evento` VALUES (80, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 335.000', '{\"existencia\": 360.000}', '{\"existencia\": 335.000}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (81, 1, 5, 'MOVIMIENTO', '19', 'INSERT', 'Movimiento SALIDA de 25.000 del producto 1', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 25.000, \"id_movimiento\": 19}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (82, 1, 9, 'factura', '10', 'INSERT', 'Factura FAC-2026-0010 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-22 18:00:00');
INSERT INTO `evento` VALUES (83, NULL, 5, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 122.000', '{\"existencia\": 131.000}', '{\"existencia\": 122.000}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (84, 1, 5, 'MOVIMIENTO', '20', 'INSERT', 'Movimiento SALIDA de 9.000 del producto 2', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 9.000, \"id_movimiento\": 20}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (85, 1, 9, 'factura', '11', 'INSERT', 'Factura FAC-2026-0011 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-11-28 18:00:00');
INSERT INTO `evento` VALUES (86, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 137.000', '{\"existencia\": 141.000}', '{\"existencia\": 137.000}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (87, 1, 5, 'MOVIMIENTO', '21', 'INSERT', 'Movimiento SALIDA de 4.000 del producto 4', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 4.000, \"id_movimiento\": 21}', NULL, 'INFO', '2026-12-06 15:19:25');
INSERT INTO `evento` VALUES (88, 1, 9, 'factura', '12', 'INSERT', 'Factura FAC-2026-0012 emitida (histórico)', NULL, NULL, NULL, 'INFO', '2026-12-02 18:00:00');
INSERT INTO `evento` VALUES (89, NULL, 15, 'INVENTARIO', '5', 'UPDATE', 'Stock del producto 5 ahora es 5.000', '{\"existencia\": 5.000}', '{\"existencia\": 5.000}', NULL, 'AVISO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (90, NULL, 15, 'INVENTARIO', '3', 'UPDATE', 'Stock del producto 3 ahora es 8.000', '{\"existencia\": 220.000}', '{\"existencia\": 8.000}', NULL, 'AVISO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (91, NULL, 15, 'INVENTARIO', '2', 'UPDATE', 'Stock del producto 2 ahora es 10.000', '{\"existencia\": 122.000}', '{\"existencia\": 10.000}', NULL, 'AVISO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (92, NULL, 5, 'INVENTARIO', '4', 'UPDATE', 'Stock del producto 4 ahora es 80.000', '{\"existencia\": 137.000}', '{\"existencia\": 80.000}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (93, NULL, 5, 'INVENTARIO', '1', 'UPDATE', 'Stock del producto 1 ahora es 45.000', '{\"existencia\": 335.000}', '{\"existencia\": 45.000}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (94, 1, 5, 'MOVIMIENTO', '22', 'INSERT', 'Movimiento SALIDA de 1.000 del producto 5', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 1.000, \"id_movimiento\": 22}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (95, 1, 5, 'MOVIMIENTO', '23', 'INSERT', 'Movimiento SALIDA de 2.000 del producto 6', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 2.000, \"id_movimiento\": 23}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (96, 1, 5, 'MOVIMIENTO', '24', 'INSERT', 'Movimiento SALIDA de 3.000 del producto 3', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 3.000, \"id_movimiento\": 24}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (97, 1, 5, 'MOVIMIENTO', '25', 'INSERT', 'Movimiento SALIDA de 4.000 del producto 7', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 4.000, \"id_movimiento\": 25}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (98, 1, 5, 'MOVIMIENTO', '26', 'INSERT', 'Movimiento SALIDA de 5.000 del producto 8', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 5.000, \"id_movimiento\": 26}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (99, 1, 5, 'MOVIMIENTO', '27', 'INSERT', 'Movimiento SALIDA de 1.000 del producto 2', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 1.000, \"id_movimiento\": 27}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (100, 1, 5, 'MOVIMIENTO', '28', 'INSERT', 'Movimiento SALIDA de 2.000 del producto 9', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 2.000, \"id_movimiento\": 28}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (101, 1, 5, 'MOVIMIENTO', '29', 'INSERT', 'Movimiento SALIDA de 3.000 del producto 10', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 3.000, \"id_movimiento\": 29}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (102, 1, 5, 'MOVIMIENTO', '30', 'INSERT', 'Movimiento SALIDA de 4.000 del producto 11', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 4.000, \"id_movimiento\": 30}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (103, 1, 5, 'MOVIMIENTO', '31', 'INSERT', 'Movimiento SALIDA de 5.000 del producto 12', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 5.000, \"id_movimiento\": 31}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (104, 1, 5, 'MOVIMIENTO', '32', 'INSERT', 'Movimiento SALIDA de 1.000 del producto 13', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 1.000, \"id_movimiento\": 32}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (105, 1, 5, 'MOVIMIENTO', '33', 'INSERT', 'Movimiento SALIDA de 2.000 del producto 14', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 2.000, \"id_movimiento\": 33}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (106, 1, 5, 'MOVIMIENTO', '34', 'INSERT', 'Movimiento SALIDA de 3.000 del producto 15', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 3.000, \"id_movimiento\": 34}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (107, 1, 5, 'MOVIMIENTO', '35', 'INSERT', 'Movimiento SALIDA de 4.000 del producto 16', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 4.000, \"id_movimiento\": 35}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (108, 1, 5, 'MOVIMIENTO', '36', 'INSERT', 'Movimiento SALIDA de 5.000 del producto 17', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 5.000, \"id_movimiento\": 36}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (109, 1, 5, 'MOVIMIENTO', '37', 'INSERT', 'Movimiento SALIDA de 1.000 del producto 18', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 1.000, \"id_movimiento\": 37}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (110, 1, 5, 'MOVIMIENTO', '38', 'INSERT', 'Movimiento SALIDA de 2.000 del producto 19', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 2.000, \"id_movimiento\": 38}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (111, 1, 5, 'MOVIMIENTO', '39', 'INSERT', 'Movimiento SALIDA de 3.000 del producto 20', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 3.000, \"id_movimiento\": 39}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (112, 1, 5, 'MOVIMIENTO', '40', 'INSERT', 'Movimiento SALIDA de 4.000 del producto 4', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 4.000, \"id_movimiento\": 40}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (113, 1, 5, 'MOVIMIENTO', '41', 'INSERT', 'Movimiento SALIDA de 5.000 del producto 21', NULL, '{\"tipo\": \"SALIDA\", \"cantidad\": 5.000, \"id_movimiento\": 41}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (114, 4, 4, 'MOVIMIENTO', '42', 'INSERT', 'Movimiento ENTRADA de 20.000 del producto 5', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 20.000, \"id_movimiento\": 42}', NULL, 'INFO', '2026-12-06 15:58:46');
INSERT INTO `evento` VALUES (115, 4, 4, 'MOVIMIENTO', '43', 'INSERT', 'Movimiento ENTRADA de 22.000 del producto 6', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 22.000, \"id_movimiento\": 43}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (116, 4, 4, 'MOVIMIENTO', '44', 'INSERT', 'Movimiento ENTRADA de 24.000 del producto 3', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 24.000, \"id_movimiento\": 44}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (117, 4, 4, 'MOVIMIENTO', '45', 'INSERT', 'Movimiento ENTRADA de 26.000 del producto 7', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 26.000, \"id_movimiento\": 45}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (118, 4, 4, 'MOVIMIENTO', '46', 'INSERT', 'Movimiento ENTRADA de 28.000 del producto 8', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 28.000, \"id_movimiento\": 46}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (119, 4, 4, 'MOVIMIENTO', '47', 'INSERT', 'Movimiento ENTRADA de 30.000 del producto 2', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 30.000, \"id_movimiento\": 47}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (120, 4, 4, 'MOVIMIENTO', '48', 'INSERT', 'Movimiento ENTRADA de 32.000 del producto 9', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 32.000, \"id_movimiento\": 48}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (121, 4, 4, 'MOVIMIENTO', '49', 'INSERT', 'Movimiento ENTRADA de 34.000 del producto 10', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 34.000, \"id_movimiento\": 49}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (122, 4, 4, 'MOVIMIENTO', '50', 'INSERT', 'Movimiento ENTRADA de 36.000 del producto 11', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 36.000, \"id_movimiento\": 50}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (123, 4, 4, 'MOVIMIENTO', '51', 'INSERT', 'Movimiento ENTRADA de 38.000 del producto 12', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 38.000, \"id_movimiento\": 51}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (124, 4, 4, 'MOVIMIENTO', '52', 'INSERT', 'Movimiento ENTRADA de 15.000 del producto 6', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 15.000, \"id_movimiento\": 52}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (125, NULL, 5, 'INVENTARIO', '6', 'UPDATE', 'Stock del producto 6 ahora es 18.000', '{\"existencia\": 3.000}', '{\"existencia\": 18.000}', NULL, 'INFO', '2026-12-06 15:58:47');
INSERT INTO `evento` VALUES (126, 2, 24, 'usuario', '4', 'UPDATE', 'Usuario almacen desactivado', NULL, NULL, NULL, 'INFO', '2026-12-06 21:00:10');
INSERT INTO `evento` VALUES (127, 2, 24, 'usuario', '4', 'UPDATE', 'Usuario almacen activado', NULL, NULL, NULL, 'INFO', '2026-12-06 21:00:11');
INSERT INTO `evento` VALUES (128, NULL, 15, 'INVENTARIO', '26', 'UPDATE', 'Stock del producto 26 ahora es 0.000', '{\"existencia\": 0.000}', '{\"existencia\": 0.000}', NULL, 'AVISO', '2026-12-06 18:09:26');
INSERT INTO `evento` VALUES (129, 3, 10, 'orden_compra', '16', 'INSERT', 'Orden OC-2026-0016 creada (ENVIADA) por monto RD$ 3500.00', NULL, '{\"monto\": 3500, \"estado\": \"ENVIADA\", \"numero\": \"OC-2026-0016\"}', NULL, 'INFO', '2026-12-06 22:09:27');
INSERT INTO `evento` VALUES (130, NULL, 5, 'INVENTARIO', '26', 'UPDATE', 'Stock del producto 26 ahora es 50.000', '{\"existencia\": 0.000}', '{\"existencia\": 50.000}', NULL, 'INFO', '2026-12-06 18:41:07');
INSERT INTO `evento` VALUES (131, 3, 4, 'MOVIMIENTO', '53', 'INSERT', 'Movimiento ENTRADA de 50.000 del producto 26', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 50.000, \"id_movimiento\": 53}', NULL, 'INFO', '2026-12-06 18:41:07');
INSERT INTO `evento` VALUES (132, NULL, 11, 'ORDEN_COMPRA', '16', 'UPDATE', 'Orden OC-2026-0016 cambio a RECIBIDA', '{\"monto\": 3500.00, \"estado\": \"ENVIADA\"}', '{\"monto\": 3500.00, \"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 18:41:07');
INSERT INTO `evento` VALUES (133, 3, 23, 'orden_compra', '16', 'RECEPCION', 'Recepción registrada para OC-2026-0016. Estado: RECIBIDA', '{\"estado\": \"ENVIADA\"}', '{\"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 22:41:08');
INSERT INTO `evento` VALUES (134, 3, 1, 'proveedor', '2', 'UPDATE', 'Proveedor actualizado', '{\"rnc\": \"102666666\", \"email\": \"contacto@sumisur.com\", \"notas\": null, \"activo\": true, \"balance\": 0, \"contacto\": null, \"telefono\": \"809-555-0202\", \"direccion\": null, \"id_proveedor\": 2, \"razon_social\": \"Suministros del Sur SA\", \"terminos_pago\": null, \"condicion_pago\": null, \"fecha_registro\": \"2026-12-05T22:18:01.000Z\", \"tiempo_entrega_dias\": null}', NULL, NULL, 'INFO', '2026-12-06 22:41:54');
INSERT INTO `evento` VALUES (135, 3, 1, 'proveedor', '2', 'UPDATE', 'Proveedor actualizado', '{\"rnc\": \"102666666\", \"email\": \"contacto@sumisur.com\", \"notas\": null, \"activo\": true, \"balance\": 0, \"contacto\": null, \"telefono\": \"809-555-0202\", \"direccion\": null, \"id_proveedor\": 2, \"razon_social\": \"Suministros del Sur SA\", \"terminos_pago\": null, \"condicion_pago\": \"7\", \"fecha_registro\": \"2026-12-05T22:18:01.000Z\", \"tiempo_entrega_dias\": null}', NULL, NULL, 'INFO', '2026-12-06 22:42:04');
INSERT INTO `evento` VALUES (136, NULL, 5, 'INVENTARIO', '6', 'UPDATE', 'Stock del producto 6 ahora es 43.000', '{\"existencia\": 18.000}', '{\"existencia\": 43.000}', NULL, 'INFO', '2026-12-06 18:52:33');
INSERT INTO `evento` VALUES (137, 3, 4, 'MOVIMIENTO', '54', 'INSERT', 'Movimiento ENTRADA de 25.000 del producto 6', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 25.000, \"id_movimiento\": 54}', NULL, 'INFO', '2026-12-06 18:52:33');
INSERT INTO `evento` VALUES (138, 2, 11, 'ORDEN_COMPRA', '14', 'UPDATE', 'Orden OC-2026-0014 cambio a PARCIALMENTE_RECIBIDA', '{\"monto\": 11970.00, \"estado\": \"PARCIALMENTE_RECIBIDA\"}', '{\"monto\": 11970.00, \"estado\": \"PARCIALMENTE_RECIBIDA\"}', NULL, 'INFO', '2026-12-06 18:52:33');
INSERT INTO `evento` VALUES (139, 3, 23, 'orden_compra', '14', 'RECEPCION', 'Recepción registrada para OC-2026-0014. Estado: PARCIALMENTE_RECIBIDA', '{\"estado\": \"PARCIALMENTE_RECIBIDA\"}', '{\"estado\": \"PARCIALMENTE_RECIBIDA\"}', NULL, 'INFO', '2026-12-06 22:52:34');
INSERT INTO `evento` VALUES (140, NULL, 5, 'INVENTARIO', '6', 'UPDATE', 'Stock del producto 6 ahora es 73.000', '{\"existencia\": 43.000}', '{\"existencia\": 73.000}', NULL, 'INFO', '2026-12-06 18:52:48');
INSERT INTO `evento` VALUES (141, 3, 4, 'MOVIMIENTO', '55', 'INSERT', 'Movimiento ENTRADA de 30.000 del producto 6', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 30.000, \"id_movimiento\": 55}', NULL, 'INFO', '2026-12-06 18:52:48');
INSERT INTO `evento` VALUES (142, 2, 11, 'ORDEN_COMPRA', '14', 'UPDATE', 'Orden OC-2026-0014 cambio a RECIBIDA', '{\"monto\": 11970.00, \"estado\": \"PARCIALMENTE_RECIBIDA\"}', '{\"monto\": 11970.00, \"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 18:52:48');
INSERT INTO `evento` VALUES (143, 3, 23, 'orden_compra', '14', 'RECEPCION', 'Recepción registrada para OC-2026-0014. Estado: RECIBIDA', '{\"estado\": \"PARCIALMENTE_RECIBIDA\"}', '{\"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 22:52:49');
INSERT INTO `evento` VALUES (144, NULL, 15, 'INVENTARIO', '5', 'UPDATE', 'Stock del producto 5 ahora es 5.000', '{\"existencia\": 5.000}', '{\"existencia\": 5.000}', NULL, 'AVISO', '2026-12-06 19:02:20');
INSERT INTO `evento` VALUES (145, NULL, 15, 'INVENTARIO', '10', 'UPDATE', 'Stock del producto 10 ahora es 12.000', '{\"existencia\": 12.000}', '{\"existencia\": 12.000}', NULL, 'AVISO', '2026-12-06 19:02:20');
INSERT INTO `evento` VALUES (146, 3, 10, 'orden_compra', '17', 'INSERT', 'Orden OC-2026-0017 creada (ENVIADA) con 2 producto(s) por RD$ 38100.00', NULL, '{\"items\": 2, \"monto\": 38100, \"estado\": \"ENVIADA\", \"numero\": \"OC-2026-0017\"}', NULL, 'INFO', '2026-12-06 23:02:21');
INSERT INTO `evento` VALUES (147, NULL, 14, 'ORDEN_COMPRA', '17', 'UPDATE', 'Orden OC-2026-0017 cambio a CONFIRMADA', '{\"monto\": 38100.00, \"estado\": \"ENVIADA\"}', '{\"monto\": 38100.00, \"estado\": \"CONFIRMADA\"}', NULL, 'INFO', '2026-12-06 19:02:39');
INSERT INTO `evento` VALUES (148, 3, 21, 'orden_compra', '17', 'CONFIRMAR', 'Orden OC-2026-0017 confirmada por proveedor', '{\"estado\": \"ENVIADA\"}', '{\"estado\": \"CONFIRMADA\"}', NULL, 'INFO', '2026-12-06 23:02:39');
INSERT INTO `evento` VALUES (149, NULL, 5, 'INVENTARIO', '5', 'UPDATE', 'Stock del producto 5 ahora es 80.000', '{\"existencia\": 5.000}', '{\"existencia\": 80.000}', NULL, 'INFO', '2026-12-06 19:02:54');
INSERT INTO `evento` VALUES (150, 3, 4, 'MOVIMIENTO', '56', 'INSERT', 'Movimiento ENTRADA de 75.000 del producto 5', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 75.000, \"id_movimiento\": 56}', NULL, 'INFO', '2026-12-06 19:02:54');
INSERT INTO `evento` VALUES (151, NULL, 5, 'INVENTARIO', '10', 'UPDATE', 'Stock del producto 10 ahora es 140.000', '{\"existencia\": 12.000}', '{\"existencia\": 140.000}', NULL, 'INFO', '2026-12-06 19:02:54');
INSERT INTO `evento` VALUES (152, 3, 4, 'MOVIMIENTO', '57', 'INSERT', 'Movimiento ENTRADA de 128.000 del producto 10', NULL, '{\"tipo\": \"ENTRADA\", \"cantidad\": 128.000, \"id_movimiento\": 57}', NULL, 'INFO', '2026-12-06 19:02:54');
INSERT INTO `evento` VALUES (153, NULL, 11, 'ORDEN_COMPRA', '17', 'UPDATE', 'Orden OC-2026-0017 cambio a RECIBIDA', '{\"monto\": 38100.00, \"estado\": \"CONFIRMADA\"}', '{\"monto\": 38100.00, \"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 19:02:54');
INSERT INTO `evento` VALUES (154, 3, 23, 'orden_compra', '17', 'RECEPCION', 'Recepción registrada para OC-2026-0017. Estado: RECIBIDA', '{\"estado\": \"CONFIRMADA\"}', '{\"estado\": \"RECIBIDA\"}', NULL, 'INFO', '2026-12-06 23:02:54');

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
-- Records of factura
-- ----------------------------
INSERT INTO `factura` VALUES (1, 'FAC-2026-0001', NULL, 1, 1, 1, '2026-08-07 18:00:00', NULL, 1800.00, 324.00, 2124.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (2, 'FAC-2026-0002', NULL, 2, 1, 1, '2026-08-20 18:00:00', NULL, 3000.00, 540.00, 3540.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (3, 'FAC-2026-0003', NULL, 3, 1, 1, '2026-09-05 18:00:00', NULL, 3000.00, 540.00, 3540.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (4, 'FAC-2026-0004', NULL, 4, 1, 1, '2026-09-18 18:00:00', NULL, 8800.00, 1584.00, 10384.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (5, 'FAC-2026-0005', NULL, 1, 1, 1, '2026-10-02 18:00:00', NULL, 2775.00, 499.50, 3274.50, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (6, 'FAC-2026-0006', NULL, 2, 1, 1, '2026-10-16 18:00:00', NULL, 5200.00, 936.00, 6136.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (7, 'FAC-2026-0007', NULL, 3, 1, 1, '2026-10-29 18:00:00', NULL, 4340.00, 781.20, 5121.20, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (8, 'FAC-2026-0008', NULL, 4, 1, 1, '2026-11-06 18:00:00', NULL, 6900.00, 1242.00, 8142.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (9, 'FAC-2026-0009', NULL, 1, 1, 1, '2026-11-14 18:00:00', NULL, 4590.00, 826.20, 5416.20, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (10, 'FAC-2026-0010', NULL, 2, 1, 1, '2026-11-22 18:00:00', NULL, 4750.00, 855.00, 5605.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (11, 'FAC-2026-0011', NULL, 3, 1, 1, '2026-11-28 18:00:00', NULL, 5490.00, 988.20, 6478.20, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (12, 'FAC-2026-0012', NULL, 4, 1, 1, '2026-12-02 18:00:00', NULL, 4800.00, 864.00, 5664.00, 'PAGADA', 'Venta histórica', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (13, 'FAC-2026-0013', NULL, 1, 1, 1, '2026-12-06 16:00:00', NULL, 513.00, 92.34, 605.34, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (14, 'FAC-2026-0014', NULL, 2, 1, 1, '2026-12-05 22:00:00', NULL, 1134.00, 204.12, 1338.12, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (15, 'FAC-2026-0015', NULL, 3, 1, 1, '2026-12-05 04:00:00', NULL, 729.00, 131.22, 860.22, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (16, 'FAC-2026-0016', NULL, 4, 1, 1, '2026-12-03 10:00:00', NULL, 243.00, 43.74, 286.74, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (17, 'FAC-2026-0017', NULL, 5, 1, 1, '2026-12-02 16:00:00', NULL, 1755.00, 315.90, 2070.90, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (18, 'FAC-2026-0018', NULL, 6, 1, 1, '2026-12-01 22:00:00', NULL, 114.75, 20.66, 135.41, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (19, 'FAC-2026-0019', NULL, 7, 1, 1, '2026-11-30 04:00:00', NULL, 256.50, 46.17, 302.67, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (20, 'FAC-2026-0020', NULL, 8, 1, 1, '2026-11-29 10:00:00', NULL, 303.75, 54.68, 358.43, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (21, 'FAC-2026-0021', NULL, 9, 1, 1, '2026-11-28 16:00:00', NULL, 189.00, 34.02, 223.02, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (22, 'FAC-2026-0022', NULL, 10, 1, 1, '2026-11-26 22:00:00', NULL, 1417.50, 255.15, 1672.65, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (23, 'FAC-2026-0023', NULL, 11, 1, 1, '2026-11-26 04:00:00', NULL, 74.25, 13.37, 87.61, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (24, 'FAC-2026-0024', NULL, 12, 1, 1, '2026-11-25 10:00:00', NULL, 175.50, 31.59, 207.09, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (25, 'FAC-2026-0025', NULL, 13, 1, 1, '2026-11-23 16:00:00', NULL, 364.50, 65.61, 430.11, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (26, 'FAC-2026-0026', NULL, 14, 1, 1, '2026-11-22 22:00:00', NULL, 594.00, 106.92, 700.92, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (27, 'FAC-2026-0027', NULL, 15, 1, 1, '2026-11-22 04:00:00', NULL, 1181.25, 212.63, 1393.88, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (28, 'FAC-2026-0028', NULL, 16, 1, 1, '2026-11-20 10:00:00', NULL, 195.75, 35.24, 230.99, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (29, 'FAC-2026-0029', NULL, 17, 1, 1, '2026-11-19 16:00:00', NULL, 432.00, 77.76, 509.76, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (30, 'FAC-2026-0030', NULL, 18, 1, 1, '2026-11-18 22:00:00', NULL, 526.50, 94.77, 621.27, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (31, 'FAC-2026-0031', NULL, 19, 1, 1, '2026-11-17 04:00:00', NULL, 513.00, 92.34, 605.34, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);
INSERT INTO `factura` VALUES (32, 'FAC-2026-0032', NULL, 20, 1, 1, '2026-11-16 10:00:00', NULL, 236.25, 42.53, 278.78, 'PAGADA', 'Venta demostración', 'CONSUMIDOR_FINAL', NULL, 'EFECTIVO', NULL, NULL, 0.00, NULL, NULL);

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
-- Records of inventario
-- ----------------------------
INSERT INTO `inventario` VALUES (1, 1, 45.000, 0.000, 10.000, 3.000, 60.000, 1.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (2, 1, 10.000, 0.000, 40.000, 12.000, 150.000, 6.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (3, 1, 8.000, 0.000, 25.000, 8.000, 100.000, 4.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (4, 1, 80.000, 10.000, 20.000, 6.000, 120.000, 3.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (5, 1, 80.000, 0.000, 20.000, 6.000, 80.000, 3.000, '2026-12-06 23:02:54');
INSERT INTO `inventario` VALUES (6, 1, 73.000, 0.000, 15.000, 5.000, 60.000, 2.000, '2026-12-06 22:52:48');
INSERT INTO `inventario` VALUES (7, 1, 2.000, 0.000, 30.000, 9.000, 120.000, 4.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (8, 1, 4.000, 1.000, 18.000, 5.000, 70.000, 3.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (9, 1, 6.000, 4.000, 25.000, 8.000, 90.000, 4.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (10, 1, 140.000, 0.000, 35.000, 11.000, 140.000, 5.000, '2026-12-06 23:02:54');
INSERT INTO `inventario` VALUES (11, 1, 7.000, 0.000, 50.000, 15.000, 200.000, 7.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (12, 1, 1.000, 0.000, 12.000, 4.000, 50.000, 2.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (13, 1, 22.000, 0.000, 20.000, 6.000, 100.000, 3.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (14, 1, 18.000, 0.000, 15.000, 5.000, 80.000, 2.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (15, 1, 16.000, 2.000, 15.000, 5.000, 75.000, 2.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (16, 1, 14.000, 0.000, 12.000, 4.000, 60.000, 2.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (17, 1, 13.000, 0.000, 10.000, 3.000, 50.000, 1.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (18, 1, 21.000, 0.000, 18.000, 5.000, 90.000, 3.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (19, 1, 11.000, 0.000, 10.000, 3.000, 45.000, 1.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (20, 1, 17.000, 0.000, 15.000, 5.000, 60.000, 2.000, '2026-12-06 19:58:46');
INSERT INTO `inventario` VALUES (21, 1, 150.000, 0.000, 40.000, 12.000, 200.000, 6.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (22, 1, 60.000, 0.000, 15.000, 5.000, 80.000, 2.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (23, 1, 100.000, 0.000, 20.000, 6.000, 150.000, 3.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (24, 1, 70.000, 0.000, 15.000, 5.000, 100.000, 2.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (25, 1, 55.000, 5.000, 15.000, 5.000, 80.000, 2.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (26, 1, 50.000, 0.000, 10.000, 3.000, 50.000, 1.000, '2026-12-06 22:41:08');
INSERT INTO `inventario` VALUES (27, 1, 0.000, 0.000, 8.000, 2.000, 40.000, 1.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (28, 1, 0.000, 0.000, 12.000, 4.000, 60.000, 2.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (29, 1, 0.000, 0.000, 30.000, 9.000, 120.000, 4.000, '2026-12-06 19:58:47');
INSERT INTO `inventario` VALUES (30, 1, 0.000, 0.000, 20.000, 6.000, 100.000, 3.000, '2026-12-06 19:58:47');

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
-- Records of lote
-- ----------------------------
INSERT INTO `lote` VALUES (1, 1, 1, 'LOTE-PAN-2601', '2026-11-30', 15.000, 'VIGENTE', 4, '2026-11-20 08:00:00');
INSERT INTO `lote` VALUES (2, 2, 1, 'LOTE-LEC-2601', '2026-11-28', 8.000, 'VIGENTE', 4, '2026-11-20 08:30:00');
INSERT INTO `lote` VALUES (3, 1, 1, 'LOT-HIST-1-1', NULL, 100.000, 'VIGENTE', 4, '2026-08-08 13:30:00');
INSERT INTO `lote` VALUES (4, 2, 1, 'LOT-HIST-2-2', NULL, 60.000, 'VIGENTE', 4, '2026-08-21 13:30:00');
INSERT INTO `lote` VALUES (5, 3, 1, 'LOT-HIST-3-3', NULL, 80.000, 'VIGENTE', 4, '2026-09-05 13:30:00');
INSERT INTO `lote` VALUES (6, 4, 1, 'LOT-HIST-4-4', NULL, 40.000, 'VIGENTE', 4, '2026-09-18 13:30:00');
INSERT INTO `lote` VALUES (7, 1, 1, 'LOT-HIST-5-1', NULL, 120.000, 'VIGENTE', 4, '2026-10-01 13:30:00');
INSERT INTO `lote` VALUES (8, 3, 1, 'LOT-HIST-7-3', NULL, 70.000, 'VIGENTE', 4, '2026-10-15 13:30:00');
INSERT INTO `lote` VALUES (9, 4, 1, 'LOT-HIST-8-4', NULL, 55.000, 'VIGENTE', 4, '2026-10-28 13:30:00');
INSERT INTO `lote` VALUES (10, 1, 1, 'LOT-HIST-9-1', NULL, 150.000, 'VIGENTE', 4, '2026-11-06 13:30:00');
INSERT INTO `lote` VALUES (11, 2, 1, 'LOT-HIST-10-2', NULL, 75.000, 'VIGENTE', 4, '2026-11-13 13:30:00');
INSERT INTO `lote` VALUES (12, 6, 1, 'LOT-OC-2026-0014-6', NULL, 70.000, 'VIGENTE', 4, '2026-12-06 19:58:47');
INSERT INTO `lote` VALUES (13, 26, 1, 'LOT-OC-2026-0016-26', NULL, 50.000, 'VIGENTE', 3, '2026-12-06 22:41:08');
INSERT INTO `lote` VALUES (14, 5, 1, 'LOT-OC-2026-0017-5', NULL, 75.000, 'VIGENTE', 3, '2026-12-06 23:02:54');
INSERT INTO `lote` VALUES (15, 10, 1, 'LOT-OC-2026-0017-10', NULL, 128.000, 'VIGENTE', 3, '2026-12-06 23:02:54');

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
-- Records of movimiento
-- ----------------------------
INSERT INTO `movimiento` VALUES (1, 1, 1, 3, 4, 1, NULL, NULL, NULL, 'ENTRADA', 100.000, 'OC-2026-0001', 'Recepción histórica', NULL, '2026-08-08 13:30:00');
INSERT INTO `movimiento` VALUES (2, 2, 1, 4, 4, 2, NULL, NULL, NULL, 'ENTRADA', 60.000, 'OC-2026-0002', 'Recepción histórica', NULL, '2026-08-21 13:30:00');
INSERT INTO `movimiento` VALUES (3, 3, 1, 5, 4, 3, NULL, NULL, NULL, 'ENTRADA', 80.000, 'OC-2026-0003', 'Recepción histórica', NULL, '2026-09-05 13:30:00');
INSERT INTO `movimiento` VALUES (4, 4, 1, 6, 4, 4, NULL, NULL, NULL, 'ENTRADA', 40.000, 'OC-2026-0004', 'Recepción histórica', NULL, '2026-09-18 13:30:00');
INSERT INTO `movimiento` VALUES (5, 1, 1, 7, 4, 5, NULL, NULL, NULL, 'ENTRADA', 120.000, 'OC-2026-0005', 'Recepción histórica', NULL, '2026-10-01 13:30:00');
INSERT INTO `movimiento` VALUES (6, 3, 1, 8, 4, 7, NULL, NULL, NULL, 'ENTRADA', 70.000, 'OC-2026-0007', 'Recepción histórica', NULL, '2026-10-15 13:30:00');
INSERT INTO `movimiento` VALUES (7, 4, 1, 9, 4, 8, NULL, NULL, NULL, 'ENTRADA', 55.000, 'OC-2026-0008', 'Recepción histórica', NULL, '2026-10-28 13:30:00');
INSERT INTO `movimiento` VALUES (8, 1, 1, 10, 4, 9, NULL, NULL, NULL, 'ENTRADA', 150.000, 'OC-2026-0009', 'Recepción histórica', NULL, '2026-11-06 13:30:00');
INSERT INTO `movimiento` VALUES (9, 2, 1, 11, 4, 10, NULL, NULL, NULL, 'ENTRADA', 75.000, 'OC-2026-0010', 'Recepción histórica', NULL, '2026-11-13 13:30:00');
INSERT INTO `movimiento` VALUES (10, 1, 1, NULL, 1, NULL, 1, NULL, NULL, 'SALIDA', 10.000, 'FAC-2026-0001', 'Venta histórica', NULL, '2026-08-07 18:00:00');
INSERT INTO `movimiento` VALUES (11, 2, 1, NULL, 1, NULL, 2, NULL, NULL, 'SALIDA', 5.000, 'FAC-2026-0002', 'Venta histórica', NULL, '2026-08-20 18:00:00');
INSERT INTO `movimiento` VALUES (12, 3, 1, NULL, 1, NULL, 3, NULL, NULL, 'SALIDA', 12.000, 'FAC-2026-0003', 'Venta histórica', NULL, '2026-09-05 18:00:00');
INSERT INTO `movimiento` VALUES (13, 4, 1, NULL, 1, NULL, 4, NULL, NULL, 'SALIDA', 8.000, 'FAC-2026-0004', 'Venta histórica', NULL, '2026-09-18 18:00:00');
INSERT INTO `movimiento` VALUES (14, 1, 1, NULL, 1, NULL, 5, NULL, NULL, 'SALIDA', 15.000, 'FAC-2026-0005', 'Venta histórica', NULL, '2026-10-02 18:00:00');
INSERT INTO `movimiento` VALUES (15, 3, 1, NULL, 1, NULL, 6, NULL, NULL, 'SALIDA', 20.000, 'FAC-2026-0006', 'Venta histórica', NULL, '2026-10-16 18:00:00');
INSERT INTO `movimiento` VALUES (16, 2, 1, NULL, 1, NULL, 7, NULL, NULL, 'SALIDA', 7.000, 'FAC-2026-0007', 'Venta histórica', NULL, '2026-10-29 18:00:00');
INSERT INTO `movimiento` VALUES (17, 4, 1, NULL, 1, NULL, 8, NULL, NULL, 'SALIDA', 6.000, 'FAC-2026-0008', 'Venta histórica', NULL, '2026-11-06 18:00:00');
INSERT INTO `movimiento` VALUES (18, 3, 1, NULL, 1, NULL, 9, NULL, NULL, 'SALIDA', 18.000, 'FAC-2026-0009', 'Venta histórica', NULL, '2026-11-14 18:00:00');
INSERT INTO `movimiento` VALUES (19, 1, 1, NULL, 1, NULL, 10, NULL, NULL, 'SALIDA', 25.000, 'FAC-2026-0010', 'Venta histórica', NULL, '2026-11-22 18:00:00');
INSERT INTO `movimiento` VALUES (20, 2, 1, NULL, 1, NULL, 11, NULL, NULL, 'SALIDA', 9.000, 'FAC-2026-0011', 'Venta histórica', NULL, '2026-11-28 18:00:00');
INSERT INTO `movimiento` VALUES (21, 4, 1, NULL, 1, NULL, 12, NULL, NULL, 'SALIDA', 4.000, 'FAC-2026-0012', 'Venta histórica', NULL, '2026-12-02 18:00:00');
INSERT INTO `movimiento` VALUES (22, 5, 1, NULL, 1, NULL, 13, NULL, NULL, 'SALIDA', 1.000, 'FAC-2026-0013', 'Venta demostración', NULL, '2026-12-06 16:00:00');
INSERT INTO `movimiento` VALUES (23, 6, 1, NULL, 1, NULL, 14, NULL, NULL, 'SALIDA', 2.000, 'FAC-2026-0014', 'Venta demostración', NULL, '2026-12-05 22:00:00');
INSERT INTO `movimiento` VALUES (24, 3, 1, NULL, 1, NULL, 15, NULL, NULL, 'SALIDA', 3.000, 'FAC-2026-0015', 'Venta demostración', NULL, '2026-12-05 04:00:00');
INSERT INTO `movimiento` VALUES (25, 7, 1, NULL, 1, NULL, 16, NULL, NULL, 'SALIDA', 4.000, 'FAC-2026-0016', 'Venta demostración', NULL, '2026-12-03 10:00:00');
INSERT INTO `movimiento` VALUES (26, 8, 1, NULL, 1, NULL, 17, NULL, NULL, 'SALIDA', 5.000, 'FAC-2026-0017', 'Venta demostración', NULL, '2026-12-02 16:00:00');
INSERT INTO `movimiento` VALUES (27, 2, 1, NULL, 1, NULL, 18, NULL, NULL, 'SALIDA', 1.000, 'FAC-2026-0018', 'Venta demostración', NULL, '2026-12-01 22:00:00');
INSERT INTO `movimiento` VALUES (28, 9, 1, NULL, 1, NULL, 19, NULL, NULL, 'SALIDA', 2.000, 'FAC-2026-0019', 'Venta demostración', NULL, '2026-11-30 04:00:00');
INSERT INTO `movimiento` VALUES (29, 10, 1, NULL, 1, NULL, 20, NULL, NULL, 'SALIDA', 3.000, 'FAC-2026-0020', 'Venta demostración', NULL, '2026-11-29 10:00:00');
INSERT INTO `movimiento` VALUES (30, 11, 1, NULL, 1, NULL, 21, NULL, NULL, 'SALIDA', 4.000, 'FAC-2026-0021', 'Venta demostración', NULL, '2026-11-28 16:00:00');
INSERT INTO `movimiento` VALUES (31, 12, 1, NULL, 1, NULL, 22, NULL, NULL, 'SALIDA', 5.000, 'FAC-2026-0022', 'Venta demostración', NULL, '2026-11-26 22:00:00');
INSERT INTO `movimiento` VALUES (32, 13, 1, NULL, 1, NULL, 23, NULL, NULL, 'SALIDA', 1.000, 'FAC-2026-0023', 'Venta demostración', NULL, '2026-11-26 04:00:00');
INSERT INTO `movimiento` VALUES (33, 14, 1, NULL, 1, NULL, 24, NULL, NULL, 'SALIDA', 2.000, 'FAC-2026-0024', 'Venta demostración', NULL, '2026-11-25 10:00:00');
INSERT INTO `movimiento` VALUES (34, 15, 1, NULL, 1, NULL, 25, NULL, NULL, 'SALIDA', 3.000, 'FAC-2026-0025', 'Venta demostración', NULL, '2026-11-23 16:00:00');
INSERT INTO `movimiento` VALUES (35, 16, 1, NULL, 1, NULL, 26, NULL, NULL, 'SALIDA', 4.000, 'FAC-2026-0026', 'Venta demostración', NULL, '2026-11-22 22:00:00');
INSERT INTO `movimiento` VALUES (36, 17, 1, NULL, 1, NULL, 27, NULL, NULL, 'SALIDA', 5.000, 'FAC-2026-0027', 'Venta demostración', NULL, '2026-11-22 04:00:00');
INSERT INTO `movimiento` VALUES (37, 18, 1, NULL, 1, NULL, 28, NULL, NULL, 'SALIDA', 1.000, 'FAC-2026-0028', 'Venta demostración', NULL, '2026-11-20 10:00:00');
INSERT INTO `movimiento` VALUES (38, 19, 1, NULL, 1, NULL, 29, NULL, NULL, 'SALIDA', 2.000, 'FAC-2026-0029', 'Venta demostración', NULL, '2026-11-19 16:00:00');
INSERT INTO `movimiento` VALUES (39, 20, 1, NULL, 1, NULL, 30, NULL, NULL, 'SALIDA', 3.000, 'FAC-2026-0030', 'Venta demostración', NULL, '2026-11-18 22:00:00');
INSERT INTO `movimiento` VALUES (40, 4, 1, NULL, 1, NULL, 31, NULL, NULL, 'SALIDA', 4.000, 'FAC-2026-0031', 'Venta demostración', NULL, '2026-11-17 04:00:00');
INSERT INTO `movimiento` VALUES (41, 21, 1, NULL, 1, NULL, 32, NULL, NULL, 'SALIDA', 5.000, 'FAC-2026-0032', 'Venta demostración', NULL, '2026-11-16 10:00:00');
INSERT INTO `movimiento` VALUES (42, 5, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 20.000, 'AJ-2026-100', 'Ajuste de entrada / carga inicial', NULL, '2026-11-16 16:00:00');
INSERT INTO `movimiento` VALUES (43, 6, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 22.000, 'AJ-2026-101', 'Ajuste de entrada / carga inicial', NULL, '2026-11-17 16:00:00');
INSERT INTO `movimiento` VALUES (44, 3, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 24.000, 'AJ-2026-102', 'Ajuste de entrada / carga inicial', NULL, '2026-11-18 16:00:00');
INSERT INTO `movimiento` VALUES (45, 7, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 26.000, 'AJ-2026-103', 'Ajuste de entrada / carga inicial', NULL, '2026-11-19 16:00:00');
INSERT INTO `movimiento` VALUES (46, 8, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 28.000, 'AJ-2026-104', 'Ajuste de entrada / carga inicial', NULL, '2026-11-20 16:00:00');
INSERT INTO `movimiento` VALUES (47, 2, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 30.000, 'AJ-2026-105', 'Ajuste de entrada / carga inicial', NULL, '2026-11-21 16:00:00');
INSERT INTO `movimiento` VALUES (48, 9, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 32.000, 'AJ-2026-106', 'Ajuste de entrada / carga inicial', NULL, '2026-11-22 16:00:00');
INSERT INTO `movimiento` VALUES (49, 10, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 34.000, 'AJ-2026-107', 'Ajuste de entrada / carga inicial', NULL, '2026-11-23 16:00:00');
INSERT INTO `movimiento` VALUES (50, 11, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 36.000, 'AJ-2026-108', 'Ajuste de entrada / carga inicial', NULL, '2026-11-24 16:00:00');
INSERT INTO `movimiento` VALUES (51, 12, 1, NULL, 4, NULL, NULL, NULL, NULL, 'ENTRADA', 38.000, 'AJ-2026-109', 'Ajuste de entrada / carga inicial', NULL, '2026-11-25 16:00:00');
INSERT INTO `movimiento` VALUES (52, 6, 1, 12, 4, 14, NULL, NULL, NULL, 'ENTRADA', 15.000, 'OC-2026-0014', 'Recepción parcial demostración', NULL, '2026-12-06 19:58:47');
INSERT INTO `movimiento` VALUES (53, 26, 1, 13, 3, 16, NULL, NULL, NULL, 'ENTRADA', 50.000, 'OC-2026-0016', 'Recepción de orden de compra', 'Lote LOT-OC-2026-0016-26', '2026-12-06 22:41:08');
INSERT INTO `movimiento` VALUES (54, 6, 1, 12, 3, 14, NULL, NULL, NULL, 'ENTRADA', 25.000, 'OC-2026-0014', 'Recepción de orden de compra', 'Lote LOT-OC-2026-0014-6', '2026-12-06 22:52:34');
INSERT INTO `movimiento` VALUES (55, 6, 1, 12, 3, 14, NULL, NULL, NULL, 'ENTRADA', 30.000, 'OC-2026-0014', 'Recepción de orden de compra', 'Lote LOT-OC-2026-0014-6', '2026-12-06 22:52:48');
INSERT INTO `movimiento` VALUES (56, 5, 1, 14, 3, 17, NULL, NULL, NULL, 'ENTRADA', 75.000, 'OC-2026-0017', 'Recepción de orden de compra', 'Lote LOT-OC-2026-0017-5', '2026-12-06 23:02:54');
INSERT INTO `movimiento` VALUES (57, 10, 1, 15, 3, 17, NULL, NULL, NULL, 'ENTRADA', 128.000, 'OC-2026-0017', 'Recepción de orden de compra', 'Lote LOT-OC-2026-0017-10', '2026-12-06 23:02:54');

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
-- Records of orden_compra
-- ----------------------------
INSERT INTO `orden_compra` VALUES (1, 1, 3, 2, 'OC-2026-0001', 'RECIBIDA', 12000.00, 50000.00, NULL, '2026-08-05 13:30:00', '2026-08-05 14:30:00', '2026-08-05 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (2, 2, 3, 2, 'OC-2026-0002', 'RECIBIDA', 27000.00, 50000.00, NULL, '2026-08-18 13:30:00', '2026-08-18 14:30:00', '2026-08-18 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (3, 1, 3, 2, 'OC-2026-0003', 'RECIBIDA', 14400.00, 50000.00, NULL, '2026-09-02 13:30:00', '2026-09-02 14:30:00', '2026-09-02 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (4, 2, 3, 2, 'OC-2026-0004', 'RECIBIDA', 32000.00, 50000.00, NULL, '2026-09-15 13:30:00', '2026-09-15 14:30:00', '2026-09-15 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (5, 1, 3, 2, 'OC-2026-0005', 'RECIBIDA', 15000.00, 50000.00, NULL, '2026-09-28 13:30:00', '2026-09-28 14:30:00', '2026-09-28 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (6, 2, 3, 2, 'OC-2026-0006', 'CANCELADA', 39600.00, 50000.00, 'Precio fuera de presupuesto del periodo', '2026-10-06 13:30:00', '2026-10-06 14:30:00', NULL, 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (7, 1, 3, 2, 'OC-2026-0007', 'RECIBIDA', 12950.00, 50000.00, NULL, '2026-10-12 13:30:00', '2026-10-12 14:30:00', '2026-10-12 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (8, 2, 3, 2, 'OC-2026-0008', 'RECIBIDA', 43450.00, 50000.00, NULL, '2026-10-25 13:30:00', '2026-10-25 14:30:00', '2026-10-25 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (9, 1, 3, 2, 'OC-2026-0009', 'RECIBIDA', 19500.00, 50000.00, NULL, '2026-11-03 13:30:00', '2026-11-03 14:30:00', '2026-11-03 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (10, 2, 3, 2, 'OC-2026-0010', 'RECIBIDA', 34500.00, 50000.00, NULL, '2026-11-10 13:30:00', '2026-11-10 14:30:00', '2026-11-10 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (11, 1, 3, 2, 'OC-2026-0011', 'CONFIRMADA', 18050.00, 50000.00, NULL, '2026-11-18 13:30:00', '2026-11-18 14:30:00', '2026-11-18 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (12, 2, 3, 2, 'OC-2026-0012', 'ENVIADA', 53300.00, 50000.00, NULL, '2026-11-25 13:30:00', '2026-11-25 14:30:00', '2026-11-25 15:30:00', 'Orden histórica de operación');
INSERT INTO `orden_compra` VALUES (13, 3, 3, 2, 'OC-2026-0013', 'CONFIRMADA', 14440.00, 50000.00, NULL, '2026-12-01 16:00:00', '2026-12-01 17:00:00', '2026-12-01 18:00:00', 'Orden de demostración');
INSERT INTO `orden_compra` VALUES (14, 4, 3, 2, 'OC-2026-0014', 'RECIBIDA', 11970.00, 50000.00, NULL, '2026-12-02 16:00:00', '2026-12-02 17:00:00', '2026-12-02 18:00:00', 'Orden de demostración');
INSERT INTO `orden_compra` VALUES (15, 5, 3, NULL, 'OC-2026-0015', 'PENDIENTE', 8550.00, 50000.00, NULL, '2026-12-03 16:00:00', NULL, '2026-12-03 18:00:00', 'Orden de demostración');
INSERT INTO `orden_compra` VALUES (16, 2, 3, NULL, 'OC-2026-0016', 'RECIBIDA', 3500.00, 50000.00, NULL, '2026-12-06 22:09:27', NULL, '2026-12-06 22:09:27', NULL);
INSERT INTO `orden_compra` VALUES (17, 2, 3, NULL, 'OC-2026-0017', 'RECIBIDA', 38100.00, 50000.00, NULL, '2026-12-06 23:02:21', NULL, '2026-12-06 23:02:21', NULL);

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
-- Records of parametro
-- ----------------------------
INSERT INTO `parametro` VALUES (1, 'umbral_aprobacion', 'Monto a partir del cual la orden requiere aprobacion', '50000', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (2, 'peso_precio', 'Ponderacion del precio en la seleccion', '40', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (3, 'peso_cumplimiento', 'Ponderacion del cumplimiento del proveedor', '30', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (4, 'peso_tiempo', 'Ponderacion del tiempo de entrega', '20', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (5, 'peso_calidad', 'Ponderacion de la calidad', '10', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (6, 'dias_confirmacion', 'Plazo para que el proveedor confirme la orden', '3', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (7, 'stock_seguridad_global', 'Stock de seguridad aplicado por defecto', '0', 'NUMERO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (8, 'email_notificacion', 'Correo para alertas de reabastecimiento', 'compras@azuracloud.com', 'TEXTO', 1, NULL, '2026-12-05 22:18:01');
INSERT INTO `parametro` VALUES (9, 'umbral_aprobacion_monto', 'Monto a partir del cual la orden requiere aprobación', '50000', 'NUMERO', 1, 1, '2026-12-06 19:19:24');
INSERT INTO `parametro` VALUES (10, 'dias_alerta_confirmacion', 'Días sin confirmación antes de alertar seguimiento', '3', 'NUMERO', 1, 1, '2026-12-06 19:19:24');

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
-- Records of perdida
-- ----------------------------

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
-- Records of permiso
-- ----------------------------
INSERT INTO `permiso` VALUES (1, 'catalogo.leer', 'Consultar catalogo de productos', 'Catalogos');
INSERT INTO `permiso` VALUES (2, 'catalogo.escribir', 'Mantener productos y categorias', 'Catalogos');
INSERT INTO `permiso` VALUES (3, 'inventario.leer', 'Consultar existencias', 'Inventario');
INSERT INTO `permiso` VALUES (4, 'inventario.escribir', 'Registrar movimientos', 'Inventario');
INSERT INTO `permiso` VALUES (5, 'compras.leer', 'Consultar ordenes y evaluaciones', 'Compras');
INSERT INTO `permiso` VALUES (6, 'compras.crear', 'Generar ordenes de compra', 'Compras');
INSERT INTO `permiso` VALUES (7, 'compras.aprobar', 'Aprobar o rechazar ordenes', 'Compras');
INSERT INTO `permiso` VALUES (8, 'proveedores.evaluar', 'Ejecutar seleccion de proveedor', 'Compras');
INSERT INTO `permiso` VALUES (9, 'facturacion.leer', 'Consultar facturas', 'Facturacion');
INSERT INTO `permiso` VALUES (10, 'facturacion.emitir', 'Emitir facturas', 'Facturacion');
INSERT INTO `permiso` VALUES (11, 'produccion.registrar', 'Registrar consumo a produccion', 'Produccion');
INSERT INTO `permiso` VALUES (12, 'parametros.escribir', 'Modificar parametros globales', 'Configuracion');
INSERT INTO `permiso` VALUES (13, 'auditoria.leer', 'Consultar bitacora de eventos', 'Seguridad');
INSERT INTO `permiso` VALUES (14, 'reportes.ver', 'Ver reportes', 'reportes');
INSERT INTO `permiso` VALUES (15, 'ordenes.ver', 'Ver órdenes de compra', 'ordenes');
INSERT INTO `permiso` VALUES (16, 'ordenes.crear', 'Crear órdenes de compra', 'ordenes');
INSERT INTO `permiso` VALUES (17, 'ordenes.aprobar', 'Aprobar o rechazar órdenes', 'ordenes');
INSERT INTO `permiso` VALUES (18, 'ordenes.confirmar', 'Confirmar orden con proveedor', 'ordenes');
INSERT INTO `permiso` VALUES (19, 'ordenes.recibir', 'Recibir mercancía', 'ordenes');
INSERT INTO `permiso` VALUES (20, 'ordenes.cancelar', 'Cancelar orden', 'ordenes');
INSERT INTO `permiso` VALUES (21, 'ventas.ver', 'Ver ventas y facturas', 'ventas');
INSERT INTO `permiso` VALUES (22, 'ventas.crear', 'Crear/facturar ventas', 'ventas');
INSERT INTO `permiso` VALUES (23, 'ventas.anular', 'Anular ventas', 'ventas');
INSERT INTO `permiso` VALUES (24, 'inventario.ver', 'Ver inventario', 'inventario');
INSERT INTO `permiso` VALUES (25, 'inventario.ajustar', 'Ajustar inventario', 'inventario');
INSERT INTO `permiso` VALUES (26, 'productos.ver', 'Ver productos', 'productos');
INSERT INTO `permiso` VALUES (27, 'productos.editar', 'Crear/editar productos', 'productos');
INSERT INTO `permiso` VALUES (28, 'clientes.ver', 'Ver clientes', 'clientes');
INSERT INTO `permiso` VALUES (29, 'clientes.editar', 'Crear/editar clientes', 'clientes');
INSERT INTO `permiso` VALUES (30, 'proveedores.ver', 'Ver proveedores', 'proveedores');
INSERT INTO `permiso` VALUES (31, 'proveedores.editar', 'Crear/editar proveedores', 'proveedores');
INSERT INTO `permiso` VALUES (32, 'usuarios.ver', 'Ver usuarios', 'usuarios');
INSERT INTO `permiso` VALUES (33, 'usuarios.administrar', 'Administrar usuarios y roles', 'usuarios');
INSERT INTO `permiso` VALUES (34, 'config.ver', 'Ver configuración', 'config');
INSERT INTO `permiso` VALUES (35, 'config.editar', 'Editar configuración', 'config');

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
-- Records of produccion
-- ----------------------------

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
-- Records of producto
-- ----------------------------
INSERT INTO `producto` VALUES (1, 4, 'PAN-001', 'Pan de Molde', NULL, 'Paquete', 120.00, 1, 3, 1, '2026-12-05 22:18:01', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (2, 3, 'LEC-001', 'Leche Evaporada 410g', NULL, 'Lata', 85.00, 1, 5, 1, '2026-12-05 22:18:01', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (3, 5, 'AZU-001', 'Azúcar Refinada 5lb', NULL, 'Bolsa', 180.00, 0, NULL, 1, '2026-12-05 22:18:01', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (4, 2, 'REF-001', 'Refresco Cola 2L', NULL, 'Botella', 95.00, 0, NULL, 1, '2026-12-05 22:18:01', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (5, 5, 'ARZ-001', 'Arroz Premium 10lb', NULL, 'Saco', 380.00, 0, NULL, 1, '2026-12-06 19:58:35', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (6, 6, 'ACE-001', 'Aceite Vegetal 1gal', NULL, 'Galón', 420.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (7, 5, 'SAL-001', 'Sal Molida 2lb', NULL, 'Paquete', 45.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (8, 2, 'CAF-001', 'Café Molido 1lb', NULL, 'Paquete', 260.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (9, 5, 'HAR-001', 'Harina de Trigo 2lb', NULL, 'Paquete', 95.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (10, 7, 'ATU-001', 'Atún en Lata 140g', NULL, 'Lata', 75.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (11, 8, 'JAB-001', 'Jabón de Lavar Barra', NULL, 'Unidad', 35.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (12, 8, 'DET-001', 'Detergente 2kg', NULL, 'Bolsa', 210.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (13, 5, 'PAS-001', 'Pasta Espagueti 1lb', NULL, 'Paquete', 55.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (14, 7, 'SAL-002', 'Salsa de Tomate 400g', NULL, 'Lata', 65.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (15, 9, 'GAL-001', 'Galletas Surtidas', NULL, 'Paquete', 90.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (16, 2, 'JUG-001', 'Jugo de Naranja 1L', NULL, 'Caja', 110.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (17, 3, 'MAN-001', 'Mantequilla 1lb', NULL, 'Unidad', 175.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (18, 8, 'PAP-001', 'Papel Higiénico 4u', NULL, 'Paquete', 145.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (19, 9, 'CER-001', 'Cereal Maíz 300g', NULL, 'Caja', 160.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (20, 7, 'MAY-001', 'Mayonesa 14oz', NULL, 'Frasco', 130.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (21, 2, 'AGU-001', 'Agua Purificada 1.5L', NULL, 'Botella', 35.00, 0, NULL, 1, '2026-12-06 19:58:46', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (22, 3, 'HUE-001', 'Huevos 30u', NULL, 'Cartón', 220.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (23, 5, 'PLT-001', 'Plátanos (lb)', NULL, 'Libra', 25.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (24, 5, 'CEB-001', 'Cebolla (lb)', NULL, 'Libra', 40.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (25, 8, 'LIM-001', 'Limpiador Multiuso 1L', NULL, 'Botella', 150.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (26, 7, 'VIN-001', 'Vinagre 16oz', NULL, 'Botella', 70.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (27, 2, 'TEA-001', 'Té de Manzanilla 20u', NULL, 'Caja', 85.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (28, 2, 'CHO-001', 'Chocolate en Polvo 200g', NULL, 'Bolsa', 140.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (29, 7, 'SOP-001', 'Sopa Instantánea', NULL, 'Sobre', 45.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);
INSERT INTO `producto` VALUES (30, 8, 'FOS-001', 'Fósforos Caja', NULL, 'Caja', 20.00, 0, NULL, 1, '2026-12-06 19:58:47', NULL, NULL, NULL, 18.00, NULL, NULL);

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
-- Records of proveedor
-- ----------------------------
INSERT INTO `proveedor` VALUES (1, 'Distribuidora Norte SRL', '101555555', '809-555-0101', 'ventas@disnorte.com', NULL, NULL, NULL, 1, '2026-12-05 22:18:01', NULL, NULL, 0.00, NULL);
INSERT INTO `proveedor` VALUES (2, 'Suministros del Sur SA', '102666666', '809-555-0202', 'contacto@sumisur.com', NULL, NULL, NULL, 1, '2026-12-05 22:18:01', NULL, '7 dias', 0.00, NULL);
INSERT INTO `proveedor` VALUES (3, 'Distribuidora del Caribe SRL', '130111001', '809-555-2001', 'ventas@caribe.do', 'Santo Domingo Este', 'Luis Pérez', '30 días', 1, '2026-12-06 19:58:35', NULL, NULL, 0.00, NULL);
INSERT INTO `proveedor` VALUES (4, 'Suplidora Nacional SA', '130222002', '809-555-2002', 'ventas@suplidoranacional.do', 'Santiago', 'María Gómez', '15 días', 1, '2026-12-06 19:58:35', NULL, NULL, 0.00, NULL);
INSERT INTO `proveedor` VALUES (5, 'Almacenes La Fuente', '130333003', '809-555-2003', 'contacto@lafuente.do', 'Santo Domingo', 'José Martínez', 'Contado', 1, '2026-12-06 19:58:35', NULL, NULL, 0.00, NULL);
INSERT INTO `proveedor` VALUES (6, 'Comercial El Progreso', '130444004', '809-555-2004', 'pedidos@elprogreso.do', 'La Vega', 'Ana Rodríguez', '30 días', 1, '2026-12-06 19:58:35', NULL, NULL, 0.00, NULL);
INSERT INTO `proveedor` VALUES (7, 'Importadora Antillana', '130555005', '809-555-2005', 'info@antillana.do', 'Puerto Plata', 'Carlos Díaz', '45 días', 1, '2026-12-06 19:58:35', NULL, NULL, 0.00, NULL);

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
-- Records of proveedor_producto
-- ----------------------------
INSERT INTO `proveedor_producto` VALUES (1, 1, 50.00, 2, 20.000, '2026-01-01', 1);
INSERT INTO `proveedor_producto` VALUES (1, 3, 38.00, 3, 50.000, '2026-01-01', 1);
INSERT INTO `proveedor_producto` VALUES (2, 2, 65.00, 1, 24.000, '2026-01-01', 1);
INSERT INTO `proveedor_producto` VALUES (2, 4, 75.00, 2, 12.000, '2026-01-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 1, 114.00, 3, 5.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 4, 90.25, 6, 10.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 5, 361.00, 3, 10.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 6, 399.00, 4, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 8, 247.00, 7, 9.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 9, 90.25, 4, 13.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 11, 33.25, 6, 25.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 13, 52.25, 3, 10.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 15, 85.50, 5, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 17, 166.25, 7, 5.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 19, 152.00, 4, 5.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 23, 23.75, 5, 10.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 25, 142.50, 7, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 27, 80.75, 4, 5.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (3, 29, 42.75, 6, 15.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 2, 80.75, 3, 20.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 3, 171.00, 5, 13.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 7, 42.75, 6, 15.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 10, 71.25, 5, 18.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 12, 199.50, 7, 6.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 14, 61.75, 4, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 16, 104.50, 6, 6.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 18, 137.75, 3, 9.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 20, 123.50, 5, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 21, 33.25, 7, 20.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 22, 209.00, 4, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 24, 38.00, 6, 8.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 26, 66.50, 3, 5.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 28, 133.00, 5, 6.000, '2026-08-01', 1);
INSERT INTO `proveedor_producto` VALUES (4, 30, 19.00, 7, 10.000, '2026-08-01', 1);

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
-- Records of rol
-- ----------------------------
INSERT INTO `rol` VALUES (1, 'ADMINISTRADOR', 'Acceso total al sistema y parametrizacion', 1);
INSERT INTO `rol` VALUES (2, 'GERENTE GENERAL', 'Aprueba o rechaza ordenes sobre el umbral', 1);
INSERT INTO `rol` VALUES (3, 'JEFE DE COMPRAS', 'Selecciona proveedores y gestiona ordenes', 1);
INSERT INTO `rol` VALUES (4, 'ALMACENISTA', 'Registra entradas, salidas y recepciones', 1);
INSERT INTO `rol` VALUES (5, 'CONTADOR', 'Consulta facturas y control interno', 1);
INSERT INTO `rol` VALUES (6, 'SUPERVISOR', 'Informa demanda y estacionalidad', 1);
INSERT INTO `rol` VALUES (7, 'AUDITOR', 'Solo lectura de bitacora y reportes', 1);
INSERT INTO `rol` VALUES (8, 'CAJERO', 'Registra ventas y facturaci├│n', 1);
INSERT INTO `rol` VALUES (9, 'MESERO', 'Toma pedidos y registra ventas', 1);
INSERT INTO `rol` VALUES (10, 'COCINA', 'Consulta productos y preparaci├│n', 1);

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
-- Records of rol_permiso
-- ----------------------------
INSERT INTO `rol_permiso` VALUES (1, 1);
INSERT INTO `rol_permiso` VALUES (2, 1);
INSERT INTO `rol_permiso` VALUES (3, 1);
INSERT INTO `rol_permiso` VALUES (4, 1);
INSERT INTO `rol_permiso` VALUES (5, 1);
INSERT INTO `rol_permiso` VALUES (6, 1);
INSERT INTO `rol_permiso` VALUES (1, 2);
INSERT INTO `rol_permiso` VALUES (2, 2);
INSERT INTO `rol_permiso` VALUES (1, 3);
INSERT INTO `rol_permiso` VALUES (2, 3);
INSERT INTO `rol_permiso` VALUES (3, 3);
INSERT INTO `rol_permiso` VALUES (4, 3);
INSERT INTO `rol_permiso` VALUES (6, 3);
INSERT INTO `rol_permiso` VALUES (1, 4);
INSERT INTO `rol_permiso` VALUES (2, 4);
INSERT INTO `rol_permiso` VALUES (4, 4);
INSERT INTO `rol_permiso` VALUES (1, 5);
INSERT INTO `rol_permiso` VALUES (2, 5);
INSERT INTO `rol_permiso` VALUES (3, 5);
INSERT INTO `rol_permiso` VALUES (1, 6);
INSERT INTO `rol_permiso` VALUES (2, 6);
INSERT INTO `rol_permiso` VALUES (3, 6);
INSERT INTO `rol_permiso` VALUES (1, 7);
INSERT INTO `rol_permiso` VALUES (2, 7);
INSERT INTO `rol_permiso` VALUES (1, 8);
INSERT INTO `rol_permiso` VALUES (2, 8);
INSERT INTO `rol_permiso` VALUES (3, 8);
INSERT INTO `rol_permiso` VALUES (1, 9);
INSERT INTO `rol_permiso` VALUES (2, 9);
INSERT INTO `rol_permiso` VALUES (5, 9);
INSERT INTO `rol_permiso` VALUES (1, 10);
INSERT INTO `rol_permiso` VALUES (2, 10);
INSERT INTO `rol_permiso` VALUES (1, 11);
INSERT INTO `rol_permiso` VALUES (2, 11);
INSERT INTO `rol_permiso` VALUES (4, 11);
INSERT INTO `rol_permiso` VALUES (1, 12);
INSERT INTO `rol_permiso` VALUES (2, 12);
INSERT INTO `rol_permiso` VALUES (1, 13);
INSERT INTO `rol_permiso` VALUES (2, 13);
INSERT INTO `rol_permiso` VALUES (7, 13);
INSERT INTO `rol_permiso` VALUES (1, 14);
INSERT INTO `rol_permiso` VALUES (2, 14);
INSERT INTO `rol_permiso` VALUES (3, 14);
INSERT INTO `rol_permiso` VALUES (4, 14);
INSERT INTO `rol_permiso` VALUES (5, 14);
INSERT INTO `rol_permiso` VALUES (6, 14);
INSERT INTO `rol_permiso` VALUES (7, 14);
INSERT INTO `rol_permiso` VALUES (1, 15);
INSERT INTO `rol_permiso` VALUES (2, 15);
INSERT INTO `rol_permiso` VALUES (3, 15);
INSERT INTO `rol_permiso` VALUES (4, 15);
INSERT INTO `rol_permiso` VALUES (1, 16);
INSERT INTO `rol_permiso` VALUES (2, 16);
INSERT INTO `rol_permiso` VALUES (3, 16);
INSERT INTO `rol_permiso` VALUES (1, 17);
INSERT INTO `rol_permiso` VALUES (2, 17);
INSERT INTO `rol_permiso` VALUES (1, 18);
INSERT INTO `rol_permiso` VALUES (2, 18);
INSERT INTO `rol_permiso` VALUES (3, 18);
INSERT INTO `rol_permiso` VALUES (1, 19);
INSERT INTO `rol_permiso` VALUES (2, 19);
INSERT INTO `rol_permiso` VALUES (3, 19);
INSERT INTO `rol_permiso` VALUES (4, 19);
INSERT INTO `rol_permiso` VALUES (1, 20);
INSERT INTO `rol_permiso` VALUES (2, 20);
INSERT INTO `rol_permiso` VALUES (1, 21);
INSERT INTO `rol_permiso` VALUES (2, 21);
INSERT INTO `rol_permiso` VALUES (3, 21);
INSERT INTO `rol_permiso` VALUES (4, 21);
INSERT INTO `rol_permiso` VALUES (8, 21);
INSERT INTO `rol_permiso` VALUES (9, 21);
INSERT INTO `rol_permiso` VALUES (1, 22);
INSERT INTO `rol_permiso` VALUES (2, 22);
INSERT INTO `rol_permiso` VALUES (8, 22);
INSERT INTO `rol_permiso` VALUES (9, 22);
INSERT INTO `rol_permiso` VALUES (1, 23);
INSERT INTO `rol_permiso` VALUES (2, 23);
INSERT INTO `rol_permiso` VALUES (1, 24);
INSERT INTO `rol_permiso` VALUES (2, 24);
INSERT INTO `rol_permiso` VALUES (3, 24);
INSERT INTO `rol_permiso` VALUES (4, 24);
INSERT INTO `rol_permiso` VALUES (10, 24);
INSERT INTO `rol_permiso` VALUES (1, 25);
INSERT INTO `rol_permiso` VALUES (2, 25);
INSERT INTO `rol_permiso` VALUES (4, 25);
INSERT INTO `rol_permiso` VALUES (1, 26);
INSERT INTO `rol_permiso` VALUES (2, 26);
INSERT INTO `rol_permiso` VALUES (3, 26);
INSERT INTO `rol_permiso` VALUES (4, 26);
INSERT INTO `rol_permiso` VALUES (8, 26);
INSERT INTO `rol_permiso` VALUES (9, 26);
INSERT INTO `rol_permiso` VALUES (10, 26);
INSERT INTO `rol_permiso` VALUES (1, 27);
INSERT INTO `rol_permiso` VALUES (2, 27);
INSERT INTO `rol_permiso` VALUES (1, 28);
INSERT INTO `rol_permiso` VALUES (2, 28);
INSERT INTO `rol_permiso` VALUES (3, 28);
INSERT INTO `rol_permiso` VALUES (8, 28);
INSERT INTO `rol_permiso` VALUES (9, 28);
INSERT INTO `rol_permiso` VALUES (1, 29);
INSERT INTO `rol_permiso` VALUES (2, 29);
INSERT INTO `rol_permiso` VALUES (8, 29);
INSERT INTO `rol_permiso` VALUES (1, 30);
INSERT INTO `rol_permiso` VALUES (2, 30);
INSERT INTO `rol_permiso` VALUES (3, 30);
INSERT INTO `rol_permiso` VALUES (1, 31);
INSERT INTO `rol_permiso` VALUES (2, 31);
INSERT INTO `rol_permiso` VALUES (1, 32);
INSERT INTO `rol_permiso` VALUES (2, 32);
INSERT INTO `rol_permiso` VALUES (1, 33);
INSERT INTO `rol_permiso` VALUES (2, 33);
INSERT INTO `rol_permiso` VALUES (1, 34);
INSERT INTO `rol_permiso` VALUES (2, 34);
INSERT INTO `rol_permiso` VALUES (1, 35);
INSERT INTO `rol_permiso` VALUES (2, 35);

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
-- Records of settings
-- ----------------------------
INSERT INTO `settings` VALUES (1, 'empresa_nombre', 'AzuraCloud', 'string', 'Nombre empresa', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (2, 'empresa_rnc', '', 'string', 'RNC empresa', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (3, 'empresa_telefono', '', 'string', 'Telefono empresa', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (4, 'empresa_email', '', 'string', 'Email empresa', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (5, 'empresa_direccion', '', 'string', 'Direccion empresa', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (6, 'empresa_logo_url', '', 'string', 'Logo URL', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (7, 'empresa_moneda', 'DOP', 'string', 'Moneda', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (8, 'empresa_zona_horaria', 'America/Santo_Domingo', 'string', 'Zona horaria', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (9, 'factura_itbis_default', '18', 'number', 'ITBIS por defecto', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (10, 'factura_nota_pie', 'Gracias por su compra.', 'string', 'Nota al pie factura', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (11, 'factura_secuencia_consumidor', '1', 'number', 'Secuencia consumidor final', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (12, 'factura_secuencia_fiscal', '1', 'number', 'Secuencia comprobante fiscal', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (13, 'factura_prefijo_consumidor', 'B02', 'string', 'Prefijo NCF consumidor', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (14, 'factura_prefijo_fiscal', 'B01', 'string', 'Prefijo NCF fiscal', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (15, 'reorden_dias_cobertura', '7', 'number', 'Dias cobertura inventario', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (16, 'reorden_nivel_alerta_amarillo', '1.25', 'number', 'Multiplicador alerta amarilla', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (17, 'reorden_modo', 'minimo', 'string', 'Modo de reorden', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (18, 'ventas_margen_minimo_bajo_costo', '0', 'number', 'Margen minimo bajo costo', '2026-12-06 17:12:15');
INSERT INTO `settings` VALUES (19, 'caja_monto_apertura_default', '0', 'number', 'Monto apertura caja por defecto', '2026-12-06 17:12:15');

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
-- Records of tipo_evento
-- ----------------------------
INSERT INTO `tipo_evento` VALUES (1, 'LOGIN', 'Inicio de sesion exitoso', 'Seguridad');
INSERT INTO `tipo_evento` VALUES (2, 'LOGOUT', 'Cierre de sesion', 'Seguridad');
INSERT INTO `tipo_evento` VALUES (3, 'LOGIN_FALLIDO', 'Intento de inicio de sesion fallido', 'Seguridad');
INSERT INTO `tipo_evento` VALUES (4, 'ENTRADA', 'Entrada de mercancia al almacen', 'Inventario');
INSERT INTO `tipo_evento` VALUES (5, 'SALIDA', 'Salida de mercancia del almacen', 'Inventario');
INSERT INTO `tipo_evento` VALUES (6, 'TRANSFERENCIA', 'Transferencia entre almacenes', 'Inventario');
INSERT INTO `tipo_evento` VALUES (7, 'MERMA', 'Registro de perdida o merma', 'Inventario');
INSERT INTO `tipo_evento` VALUES (8, 'PRODUCCION', 'Articulos enviados a produccion', 'Produccion');
INSERT INTO `tipo_evento` VALUES (9, 'FACTURA_EMITIDA', 'Emision de factura', 'Facturacion');
INSERT INTO `tipo_evento` VALUES (10, 'ORDEN_CREADA', 'Orden de compra generada', 'Compras');
INSERT INTO `tipo_evento` VALUES (11, 'ORDEN_APROBADA', 'Orden aprobada por gerencia', 'Compras');
INSERT INTO `tipo_evento` VALUES (12, 'ORDEN_RECHAZADA', 'Orden rechazada por gerencia', 'Compras');
INSERT INTO `tipo_evento` VALUES (13, 'ORDEN_ENVIADA', 'Orden enviada al proveedor', 'Compras');
INSERT INTO `tipo_evento` VALUES (14, 'RECEPCION', 'Recepcion verificada de mercancia', 'Compras');
INSERT INTO `tipo_evento` VALUES (15, 'STOCK_BAJO', 'Alerta de stock en punto de reorden', 'Inventario');
INSERT INTO `tipo_evento` VALUES (16, 'CAMBIO_PARAMETRO', 'Modificacion de parametro global', 'Configuracion');
INSERT INTO `tipo_evento` VALUES (17, 'PRODUCTO_CREADO', 'Producto creado', 'CATALOGO');
INSERT INTO `tipo_evento` VALUES (18, 'PRODUCTO_ACTUALIZADO', 'Producto actualizado', 'CATALOGO');
INSERT INTO `tipo_evento` VALUES (19, 'CLIENTE_CREADO', 'Cliente creado', 'VENTAS');
INSERT INTO `tipo_evento` VALUES (20, 'PROVEEDOR_CREADO', 'Proveedor creado', 'COMPRAS');
INSERT INTO `tipo_evento` VALUES (21, 'ORDEN_CONFIRMADA', 'Orden confirmada por proveedor', 'COMPRAS');
INSERT INTO `tipo_evento` VALUES (22, 'ORDEN_CANCELADA', 'Orden cancelada', 'COMPRAS');
INSERT INTO `tipo_evento` VALUES (23, 'RECEPCION_MERCANCIA', 'Recepción de mercancía registrada', 'ALMACEN');
INSERT INTO `tipo_evento` VALUES (24, 'CONFIG_ACTUALIZADA', 'Configuración actualizada', 'SISTEMA');
INSERT INTO `tipo_evento` VALUES (25, 'FACTURA_CREADA', 'Factura creada', 'VENTAS');
INSERT INTO `tipo_evento` VALUES (26, 'FACTURA_ANULADA', 'Factura anulada', 'VENTAS');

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
-- Records of usuario
-- ----------------------------
INSERT INTO `usuario` VALUES (1, 1, 1, 'admin', 'Emmanuel', 'del Rosario', 'admin@azuracloud.com', NULL, '$2b$10$eo5DdGn78GGBoWPBYrKL5.rJ.bzObeZ/BGdLfRRyYTqBSGqvP75pe', 1, '2026-12-05 22:18:01', '2026-12-07 13:07:26', 0, 0, NULL, NULL, NULL, NULL);
INSERT INTO `usuario` VALUES (2, 2, NULL, 'gerente', 'Isneli', 'Gerencia', 'gerente@azuracloud.com', NULL, '$2b$10$eo5DdGn78GGBoWPBYrKL5.rJ.bzObeZ/BGdLfRRyYTqBSGqvP75pe', 1, '2026-12-05 22:18:01', '2026-12-06 19:33:18', 0, 0, NULL, NULL, NULL, NULL);
INSERT INTO `usuario` VALUES (3, 3, NULL, 'compras', 'Jefe', 'de Compras', 'compras@azuracloud.com', NULL, '$2b$10$eo5DdGn78GGBoWPBYrKL5.rJ.bzObeZ/BGdLfRRyYTqBSGqvP75pe', 1, '2026-12-05 22:18:01', '2026-12-06 21:01:44', 0, 0, NULL, NULL, NULL, NULL);
INSERT INTO `usuario` VALUES (4, 4, 1, 'almacen', 'Almacenista', 'Central', 'almacen@azuracloud.com', NULL, '$2b$10$eo5DdGn78GGBoWPBYrKL5.rJ.bzObeZ/BGdLfRRyYTqBSGqvP75pe', 1, '2026-12-05 22:18:01', NULL, 0, 0, NULL, NULL, NULL, NULL);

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
