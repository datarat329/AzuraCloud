-- AzuraCloud: Migración de motor de criterios y evaluación transparente de suplidores

-- 1. Jerarquía de subcategorías en categoria
ALTER TABLE categoria
  ADD COLUMN IF NOT EXISTS parent_id INT NULL,
  ADD INDEX IF NOT EXISTS idx_categoria_parent (parent_id);

-- 2. Catálogo configurable de criterios de evaluación
CREATE TABLE IF NOT EXISTS criterio_evaluacion (
  id_criterio INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NULL,
  escala_min DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  escala_max DECIMAL(10, 2) NOT NULL DEFAULT 100.00,
  unidad VARCHAR(30) NULL,
  direccion VARCHAR(20) NOT NULL DEFAULT 'MAYOR_MEJOR',
  tipo_origen VARCHAR(20) NOT NULL DEFAULT 'MANUAL',
  campo_auto VARCHAR(40) NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Criterios asignados a categoría/subcategoría
CREATE TABLE IF NOT EXISTS categoria_criterio (
  id_categoria_criterio INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  id_criterio INT NOT NULL,
  peso DECIMAL(5, 2) NOT NULL,
  nivel VARCHAR(20) NOT NULL DEFAULT 'MEDIO',
  obligatorio TINYINT(1) NOT NULL DEFAULT 0,
  valor_minimo_aceptable DECIMAL(10, 2) NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_categoria_criterio (id_categoria, id_criterio),
  CONSTRAINT fk_cat_crit_categoria FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cat_crit_criterio FOREIGN KEY (id_criterio) REFERENCES criterio_evaluacion(id_criterio) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. Criterios específicos / sobrescritos / excluidos por producto
CREATE TABLE IF NOT EXISTS producto_criterio (
  id_producto_criterio INT AUTO_INCREMENT PRIMARY KEY,
  id_producto INT NOT NULL,
  id_criterio INT NOT NULL,
  peso DECIMAL(5, 2) NOT NULL,
  nivel VARCHAR(20) NOT NULL DEFAULT 'MEDIO',
  obligatorio TINYINT(1) NOT NULL DEFAULT 0,
  valor_minimo_aceptable DECIMAL(10, 2) NULL,
  excluir TINYINT(1) NOT NULL DEFAULT 0,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_producto_criterio (id_producto, id_criterio),
  CONSTRAINT fk_prod_crit_producto FOREIGN KEY (id_producto) REFERENCES producto(id_producto) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_prod_crit_criterio FOREIGN KEY (id_criterio) REFERENCES criterio_evaluacion(id_criterio) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 5. Valores de evaluación por proveedor, producto y criterio
CREATE TABLE IF NOT EXISTS proveedor_producto_criterio (
  id_valor INT AUTO_INCREMENT PRIMARY KEY,
  id_proveedor INT NOT NULL,
  id_producto INT NOT NULL,
  id_criterio INT NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  fuente VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
  nota VARCHAR(255) NULL,
  id_usuario INT NULL,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_prov_prod_crit (id_proveedor, id_producto, id_criterio),
  CONSTRAINT fk_ppc_oferta FOREIGN KEY (id_proveedor, id_producto) REFERENCES proveedor_producto(id_proveedor, id_producto) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ppc_criterio FOREIGN KEY (id_criterio) REFERENCES criterio_evaluacion(id_criterio) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ppc_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE SET NULL ON UPDATE CASCADE
);

-- 6. Evolución de evaluacion + evaluacion_detalle + snapshot en orden_compra
ALTER TABLE orden_compra
  ADD COLUMN IF NOT EXISTS evaluacion_seleccion JSON NULL;

ALTER TABLE evaluacion
  MODIFY COLUMN id_orden INT NULL,
  MODIFY COLUMN puntaje_precio DECIMAL(6, 2) NULL,
  MODIFY COLUMN puntaje_cumplimiento DECIMAL(6, 2) NULL,
  MODIFY COLUMN puntaje_tiempo DECIMAL(6, 2) NULL,
  MODIFY COLUMN puntaje_calidad DECIMAL(6, 2) NULL,
  ADD COLUMN IF NOT EXISTS id_producto INT NULL,
  ADD COLUMN IF NOT EXISTS tipo VARCHAR(20) NOT NULL DEFAULT 'ORDEN',
  ADD COLUMN IF NOT EXISTS estado VARCHAR(30) NOT NULL DEFAULT 'COMPLETA',
  ADD COLUMN IF NOT EXISTS regla_resumen VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS observaciones VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS snapshot_json JSON NULL;

CREATE TABLE IF NOT EXISTS evaluacion_detalle (
  id_evaluacion_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_evaluacion INT NOT NULL,
  id_criterio INT NULL,
  id_producto INT NULL,
  criterio_nombre VARCHAR(100) NOT NULL,
  direccion VARCHAR(20) NOT NULL,
  peso DECIMAL(5, 2) NOT NULL,
  nivel VARCHAR(20) NOT NULL,
  obligatorio TINYINT(1) NOT NULL DEFAULT 0,
  valor_bruto DECIMAL(12, 2) NULL,
  valor_normalizado DECIMAL(6, 2) NOT NULL,
  aporte DECIMAL(6, 2) NOT NULL,
  fuente VARCHAR(80) NOT NULL,
  faltante TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_eval_det_evaluacion FOREIGN KEY (id_evaluacion) REFERENCES evaluacion(id_evaluacion) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eval_det_criterio FOREIGN KEY (id_criterio) REFERENCES criterio_evaluacion(id_criterio) ON DELETE SET NULL ON UPDATE CASCADE
);

-- 7. Permisos y tipos de evento para criterios, categorías y evaluación
INSERT INTO permiso (codigo, descripcion, modulo) VALUES
('criterios.ver', 'Ver catálogo y configuración de criterios', 'criterios'),
('criterios.editar', 'Crear/editar criterios y asignar pesos por categoría/producto', 'criterios'),
('categorias.editar', 'Crear/editar categorías y subcategorías', 'productos'),
('proveedores.evaluar', 'Registrar evaluación de criterios por proveedor y producto', 'proveedores')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), modulo = VALUES(modulo);

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre IN ('ADMINISTRADOR', 'GERENTE GENERAL')
  AND p.codigo IN ('criterios.ver', 'criterios.editar', 'categorias.editar', 'proveedores.evaluar');

INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre = 'JEFE DE COMPRAS'
  AND p.codigo IN ('criterios.ver', 'criterios.editar', 'proveedores.evaluar');

INSERT INTO tipo_evento (codigo, descripcion, modulo) VALUES
('CRITERIO_ACTUALIZADO', 'Criterio o configuración de evaluación modificada', 'criterios'),
('EVALUACION_REGISTRADA', 'Evaluación de proveedor registrada', 'proveedores')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), modulo = VALUES(modulo);
