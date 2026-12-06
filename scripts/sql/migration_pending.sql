-- AzuraCloud migration: settings, roles, permisos, entity fields
CREATE TABLE IF NOT EXISTS settings (
  id_setting INT AUTO_INCREMENT PRIMARY KEY,
  clave VARCHAR(100) NOT NULL UNIQUE,
  valor TEXT NULL,
  tipo VARCHAR(30) NOT NULL DEFAULT 'string',
  descripcion VARCHAR(255) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- roles extra
INSERT INTO rol (nombre, descripcion, activo)
SELECT 'CAJERO', 'Registra ventas y facturación', 1
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre='CAJERO');
INSERT INTO rol (nombre, descripcion, activo)
SELECT 'MESERO', 'Toma pedidos y registra ventas', 1
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre='MESERO');
INSERT INTO rol (nombre, descripcion, activo)
SELECT 'COCINA', 'Consulta productos y preparación', 1
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE nombre='COCINA');

-- permisos base
INSERT INTO permiso (codigo, descripcion, modulo) VALUES
('ordenes.ver','Ver órdenes de compra','ordenes'),
('ordenes.crear','Crear órdenes de compra','ordenes'),
('ordenes.aprobar','Aprobar o rechazar órdenes','ordenes'),
('ordenes.confirmar','Confirmar orden con proveedor','ordenes'),
('ordenes.recibir','Recibir mercancía','ordenes'),
('ordenes.cancelar','Cancelar orden','ordenes'),
('ventas.ver','Ver ventas y facturas','ventas'),
('ventas.crear','Crear/facturar ventas','ventas'),
('ventas.anular','Anular ventas','ventas'),
('inventario.ver','Ver inventario','inventario'),
('inventario.ajustar','Ajustar inventario','inventario'),
('productos.ver','Ver productos','productos'),
('productos.editar','Crear/editar productos','productos'),
('clientes.ver','Ver clientes','clientes'),
('clientes.editar','Crear/editar clientes','clientes'),
('proveedores.ver','Ver proveedores','proveedores'),
('proveedores.editar','Crear/editar proveedores','proveedores'),
('usuarios.ver','Ver usuarios','usuarios'),
('usuarios.administrar','Administrar usuarios y roles','usuarios'),
('config.ver','Ver configuración','config'),
('config.editar','Editar configuración','config'),
('reportes.ver','Ver reportes','reportes')
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion), modulo=VALUES(modulo);

-- assign all permisos to ADMINISTRADOR and GERENTE GENERAL
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p WHERE r.nombre IN ('ADMINISTRADOR','GERENTE GENERAL');

-- JEFE DE COMPRAS
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre='JEFE DE COMPRAS' AND p.codigo IN ('ordenes.ver','ordenes.crear','ordenes.confirmar','ordenes.recibir','ventas.ver','inventario.ver','productos.ver','proveedores.ver','clientes.ver','reportes.ver');

-- ALMACENISTA
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre='ALMACENISTA' AND p.codigo IN ('ordenes.ver','ordenes.recibir','inventario.ver','inventario.ajustar','productos.ver','ventas.ver','reportes.ver');

-- CAJERO
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre='CAJERO' AND p.codigo IN ('ventas.ver','ventas.crear','productos.ver','clientes.ver','clientes.editar');

-- MESERO
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre='MESERO' AND p.codigo IN ('ventas.ver','ventas.crear','productos.ver','clientes.ver');

-- COCINA
INSERT IGNORE INTO rol_permiso (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso FROM rol r JOIN permiso p
WHERE r.nombre='COCINA' AND p.codigo IN ('productos.ver','inventario.ver');

-- entity fields: producto
ALTER TABLE producto
  ADD COLUMN IF NOT EXISTS precio_venta DECIMAL(10,2) NULL,
  ADD COLUMN IF NOT EXISTS codigo_barra VARCHAR(60) NULL,
  ADD COLUMN IF NOT EXISTS foto_url VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS impuesto_pct DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  ADD COLUMN IF NOT EXISTS ubicacion VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS id_proveedor_principal INT NULL;

-- entity fields: cliente
ALTER TABLE cliente
  ADD COLUMN IF NOT EXISTS tipo VARCHAR(20) NOT NULL DEFAULT 'Persona',
  ADD COLUMN IF NOT EXISTS cedula VARCHAR(30) NULL,
  ADD COLUMN IF NOT EXISTS whatsapp VARCHAR(25) NULL,
  ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS sector VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS fecha_nacimiento DATE NULL,
  ADD COLUMN IF NOT EXISTS limite_credito DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS tipo_cliente VARCHAR(30) NOT NULL DEFAULT 'Regular',
  ADD COLUMN IF NOT EXISTS notas TEXT NULL;

-- entity fields: proveedor
ALTER TABLE proveedor
  ADD COLUMN IF NOT EXISTS tiempo_entrega_dias INT NULL,
  ADD COLUMN IF NOT EXISTS condicion_pago VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS notas TEXT NULL;

-- entity fields: usuario
ALTER TABLE usuario
  ADD COLUMN IF NOT EXISTS sucursal VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS foto_url VARCHAR(500) NULL;

-- factura / POS fields
ALTER TABLE factura
  ADD COLUMN IF NOT EXISTS tipo_comprobante VARCHAR(40) NOT NULL DEFAULT 'CONSUMIDOR_FINAL',
  ADD COLUMN IF NOT EXISTS ncf VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS metodo_pago VARCHAR(30) NOT NULL DEFAULT 'EFECTIVO',
  ADD COLUMN IF NOT EXISTS monto_recibido DECIMAL(12,2) NULL,
  ADD COLUMN IF NOT EXISTS cambio DECIMAL(12,2) NULL,
  ADD COLUMN IF NOT EXISTS descuento DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS nota_pie VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS pago_detalle JSON NULL;

-- detalle_factura audit
ALTER TABLE detalle_factura
  ADD COLUMN IF NOT EXISTS descuento DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS precio_original DECIMAL(10,2) NULL,
  ADD COLUMN IF NOT EXISTS precio_modificado TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS modificado_por INT NULL,
  ADD COLUMN IF NOT EXISTS motivo_cambio_precio VARCHAR(255) NULL;

-- default settings
INSERT INTO settings (clave, valor, tipo, descripcion) VALUES
('empresa_nombre','AzuraCloud','string','Nombre empresa'),
('empresa_rnc','','string','RNC empresa'),
('empresa_telefono','','string','Telefono empresa'),
('empresa_email','','string','Email empresa'),
('empresa_direccion','','string','Direccion empresa'),
('empresa_logo_url','','string','Logo URL'),
('empresa_moneda','DOP','string','Moneda'),
('empresa_zona_horaria','America/Santo_Domingo','string','Zona horaria'),
('factura_itbis_default','18','number','ITBIS por defecto'),
('factura_nota_pie','Gracias por su compra.','string','Nota al pie factura'),
('factura_secuencia_consumidor','1','number','Secuencia consumidor final'),
('factura_secuencia_fiscal','1','number','Secuencia comprobante fiscal'),
('factura_prefijo_consumidor','B02','string','Prefijo NCF consumidor'),
('factura_prefijo_fiscal','B01','string','Prefijo NCF fiscal'),
('reorden_dias_cobertura','7','number','Dias cobertura inventario'),
('reorden_nivel_alerta_amarillo','1.25','number','Multiplicador alerta amarilla'),
('reorden_modo','minimo','string','Modo de reorden'),
('ventas_margen_minimo_bajo_costo','0','number','Margen minimo bajo costo'),
('caja_monto_apertura_default','0','number','Monto apertura caja por defecto')
ON DUPLICATE KEY UPDATE descripcion=VALUES(descripcion);

