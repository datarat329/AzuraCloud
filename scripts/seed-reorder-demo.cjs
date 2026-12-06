const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  // 10 CRITICAL / Por Reordenar (disponible <= punto_reorden)
  { codigo:'ARZ-001', nombre:'Arroz Premium 10lb', categoria:'Granos', costo:380, unidad:'Saco', existencia:5,  transito:0,  reorden:20, max:80, proveedor:0 },
  { codigo:'ACE-001', nombre:'Aceite Vegetal 1gal', categoria:'Aceites', costo:420, unidad:'Galón', existencia:3,  transito:2,  reorden:15, max:60, proveedor:0 },
  { codigo:'AZU-001', nombre:'Azúcar Refinada 5lb', categoria:'Granos', costo:180, unidad:'Bolsa', existencia:8,  transito:0,  reorden:25, max:100, proveedor:1 },
  { codigo:'SAL-001', nombre:'Sal Molida 2lb', categoria:'Granos', costo:45, unidad:'Paquete', existencia:2,  transito:0,  reorden:30, max:120, proveedor:1 },
  { codigo:'CAF-001', nombre:'Café Molido 1lb', categoria:'Bebidas', costo:260, unidad:'Paquete', existencia:4,  transito:1,  reorden:18, max:70, proveedor:0 },
  { codigo:'LEC-001', nombre:'Leche Evaporada 410g', categoria:'Lácteos', costo:85, unidad:'Lata', existencia:10, transito:0,  reorden:40, max:150, proveedor:1 },
  { codigo:'HAR-001', nombre:'Harina de Trigo 2lb', categoria:'Granos', costo:95, unidad:'Paquete', existencia:6,  transito:4,  reorden:25, max:90, proveedor:0 },
  { codigo:'ATU-001', nombre:'Atún en Lata 140g', categoria:'Enlatados', costo:75, unidad:'Lata', existencia:12, transito:0,  reorden:35, max:140, proveedor:1 },
  { codigo:'JAB-001', nombre:'Jabón de Lavar Barra', categoria:'Limpieza', costo:35, unidad:'Unidad', existencia:7,  transito:0,  reorden:50, max:200, proveedor:0 },
  { codigo:'DET-001', nombre:'Detergente 2kg', categoria:'Limpieza', costo:210, unidad:'Bolsa', existencia:1,  transito:0,  reorden:12, max:50, proveedor:1 },

  // 8 ALERTA AMARILLA (cerca del punto de reorden: disponible entre reorden+1 y reorden+5)
  { codigo:'PAS-001', nombre:'Pasta Espagueti 1lb', categoria:'Granos', costo:55, unidad:'Paquete', existencia:22, transito:0, reorden:20, max:100, proveedor:0 },
  { codigo:'SAL-002', nombre:'Salsa de Tomate 400g', categoria:'Enlatados', costo:65, unidad:'Lata', existencia:18, transito:0, reorden:15, max:80, proveedor:1 },
  { codigo:'GAL-001', nombre:'Galletas Surtidas', categoria:'Snacks', costo:90, unidad:'Paquete', existencia:16, transito:2, reorden:15, max:75, proveedor:0 },
  { codigo:'JUG-001', nombre:'Jugo de Naranja 1L', categoria:'Bebidas', costo:110, unidad:'Caja', existencia:14, transito:0, reorden:12, max:60, proveedor:1 },
  { codigo:'MAN-001', nombre:'Mantequilla 1lb', categoria:'Lácteos', costo:175, unidad:'Unidad', existencia:13, transito:0, reorden:10, max:50, proveedor:0 },
  { codigo:'PAP-001', nombre:'Papel Higiénico 4u', categoria:'Limpieza', costo:145, unidad:'Paquete', existencia:21, transito:0, reorden:18, max:90, proveedor:1 },
  { codigo:'CER-001', nombre:'Cereal Maíz 300g', categoria:'Snacks', costo:160, unidad:'Caja', existencia:11, transito:0, reorden:10, max:45, proveedor:0 },
  { codigo:'MAY-001', nombre:'Mayonesa 14oz', categoria:'Enlatados', costo:130, unidad:'Frasco', existencia:17, transito:0, reorden:15, max:60, proveedor:1 },

  // 7 OK
  { codigo:'REF-001', nombre:'Refresco Cola 2L', categoria:'Bebidas', costo:95, unidad:'Botella', existencia:80, transito:10, reorden:20, max:120, proveedor:0 },
  { codigo:'AGU-001', nombre:'Agua Purificada 1.5L', categoria:'Bebidas', costo:35, unidad:'Botella', existencia:150, transito:0, reorden:40, max:200, proveedor:1 },
  { codigo:'PAN-001', nombre:'Pan de Molde', categoria:'Panadería', costo:120, unidad:'Paquete', existencia:45, transito:0, reorden:10, max:60, proveedor:0 },
  { codigo:'HUE-001', nombre:'Huevos 30u', categoria:'Lácteos', costo:220, unidad:'Cartón', existencia:60, transito:0, reorden:15, max:80, proveedor:1 },
  { codigo:'PLT-001', nombre:'Plátanos (lb)', categoria:'Granos', costo:25, unidad:'Libra', existencia:100, transito:0, reorden:20, max:150, proveedor:0 },
  { codigo:'CEB-001', nombre:'Cebolla (lb)', categoria:'Granos', costo:40, unidad:'Libra', existencia:70, transito:0, reorden:15, max:100, proveedor:1 },
  { codigo:'LIM-001', nombre:'Limpiador Multiuso 1L', categoria:'Limpieza', costo:150, unidad:'Botella', existencia:55, transito:5, reorden:15, max:80, proveedor:0 },

  // 5 AGOTADOS
  { codigo:'VIN-001', nombre:'Vinagre 16oz', categoria:'Enlatados', costo:70, unidad:'Botella', existencia:0, transito:0, reorden:10, max:50, proveedor:1 },
  { codigo:'TEA-001', nombre:'Té de Manzanilla 20u', categoria:'Bebidas', costo:85, unidad:'Caja', existencia:0, transito:0, reorden:8, max:40, proveedor:0 },
  { codigo:'CHO-001', nombre:'Chocolate en Polvo 200g', categoria:'Bebidas', costo:140, unidad:'Bolsa', existencia:0, transito:0, reorden:12, max:60, proveedor:1 },
  { codigo:'SOP-001', nombre:'Sopa Instantánea', categoria:'Enlatados', costo:45, unidad:'Sobre', existencia:0, transito:0, reorden:30, max:120, proveedor:0 },
  { codigo:'FOS-001', nombre:'Fósforos Caja', categoria:'Limpieza', costo:20, unidad:'Caja', existencia:0, transito:0, reorden:20, max:100, proveedor:1 },
];

const suppliers = [
  { razon_social:'Distribuidora del Caribe SRL', rnc:'130111001', telefono:'809-555-2001', email:'ventas@caribe.do', direccion:'Santo Domingo Este', contacto:'Luis Pérez', terminos_pago:'30 días' },
  { razon_social:'Suplidora Nacional SA', rnc:'130222002', telefono:'809-555-2002', email:'ventas@suplidoranacional.do', direccion:'Santiago', contacto:'María Gómez', terminos_pago:'15 días' },
  { razon_social:'Almacenes La Fuente', rnc:'130333003', telefono:'809-555-2003', email:'contacto@lafuente.do', direccion:'Santo Domingo', contacto:'José Martínez', terminos_pago:'Contado' },
  { razon_social:'Comercial El Progreso', rnc:'130444004', telefono:'809-555-2004', email:'pedidos@elprogreso.do', direccion:'La Vega', contacto:'Ana Rodríguez', terminos_pago:'30 días' },
  { razon_social:'Importadora Antillana', rnc:'130555005', telefono:'809-555-2005', email:'info@antillana.do', direccion:'Puerto Plata', contacto:'Carlos Díaz', terminos_pago:'45 días' },
];

const clients = [
  { razon_social:'Colmado La Esperanza', rnc:'131100001', telefono:'809-555-3001', email:'laesperanza@mail.com', direccion:'Santo Domingo Norte' },
  { razon_social:'Mini Market Los Primos', rnc:'131100002', telefono:'809-555-3002', email:'losprimos@mail.com', direccion:'Santiago' },
  { razon_social:'Comedor Doña Ana', rnc:'131100003', telefono:'809-555-3003', email:'donaana@mail.com', direccion:'San Cristóbal' },
  { razon_social:'Supermercado Mi Pueblo', rnc:'131100004', telefono:'809-555-3004', email:'mipueblo@mail.com', direccion:'La Vega' },
  { razon_social:'Cafetería Central', rnc:'131100005', telefono:'809-555-3005', email:'cafecentral@mail.com', direccion:'Moca' },
  { razon_social:'Hotel Vista Mar', rnc:'131100006', telefono:'809-555-3006', email:'compras@vistamar.do', direccion:'Puerto Plata' },
  { razon_social:'Restaurante El Sabor', rnc:'131100007', telefono:'809-555-3007', email:'elsabor@mail.com', direccion:'Bonao' },
  { razon_social:'Bodega Don Pedro', rnc:'131100008', telefono:'809-555-3008', email:'donpedro@mail.com', direccion:'San Francisco' },
  { razon_social:'Colmado 24 Horas', rnc:'131100009', telefono:'809-555-3009', email:'24horas@mail.com', direccion:'Santo Domingo' },
  { razon_social:'Panadería La Delicia', rnc:'131100010', telefono:'809-555-3010', email:'ladelicia@mail.com', direccion:'Los Alcarrizos' },
  { razon_social:'Tienda Santa Rosa', rnc:'131100011', telefono:'809-555-3011', email:'santarosa@mail.com', direccion:'Higuey' },
  { razon_social:'Empacadora del Este', rnc:'131100012', telefono:'809-555-3012', email:'empacadora@mail.com', direccion:'La Romana' },
  { razon_social:'Servicios Empresariales JR', rnc:'131100013', telefono:'809-555-3013', email:'jrservicios@mail.com', direccion:'Santo Domingo' },
  { razon_social:'Fundación Buen Vivir', rnc:'131100014', telefono:'809-555-3014', email:'buenvivir@mail.com', direccion:'San Juan' },
  { razon_social:'Comedor Escolar Luz', rnc:'131100015', telefono:'809-555-3015', email:'comedorluz@mail.com', direccion:'Barahona' },
];

async function main() {
  const almacenes = await prisma.almacen.findMany();
  const almacenId = almacenes[0]?.id_almacen || 1;
  const users = await prisma.usuario.findMany();
  const admin = users.find(u=>u.username==='admin') || users[0];
  const compras = users.find(u=>u.username==='compras') || users[0];
  const gerente = users.find(u=>u.username==='gerente') || users[0];
  const almacenUser = users.find(u=>u.username==='almacen') || users[0];

  // suppliers
  const supplierIds = [];
  for (const s of suppliers) {
    const row = await prisma.proveedor.upsert({
      where: { rnc: s.rnc },
      update: { razon_social: s.razon_social, telefono: s.telefono, email: s.email, direccion: s.direccion, contacto: s.contacto, terminos_pago: s.terminos_pago, activo: true },
      create: { ...s, activo: true },
    });
    supplierIds.push(row.id_proveedor);
  }

  // categories
  const catNames = [...new Set(products.map(p=>p.categoria))];
  const catMap = {};
  for (const name of catNames) {
    const c = await prisma.categoria.upsert({ where: { nombre: name }, update: {}, create: { nombre: name, descripcion: `Categoría ${name}`, activo: true } });
    catMap[name] = c.id_categoria;
  }

  // products + inventory
  const productIds = [];
  for (let i=0;i<products.length;i++) {
    const p = products[i];
    const prod = await prisma.producto.upsert({
      where: { codigo: p.codigo },
      update: { nombre: p.nombre, id_categoria: catMap[p.categoria], unidad_medida: p.unidad, costo_estandar: p.costo, activo: true },
      create: { codigo: p.codigo, nombre: p.nombre, id_categoria: catMap[p.categoria], unidad_medida: p.unidad, costo_estandar: p.costo, activo: true, es_perecedero: false },
    });
    productIds.push(prod.id_producto);
    await prisma.inventario.upsert({
      where: { id_producto_id_almacen: { id_producto: prod.id_producto, id_almacen: almacenId } },
      update: { existencia: p.existencia, cantidad_en_transito: p.transito, punto_reorden: p.reorden, stock_maximo: p.max, stock_seguridad: Math.max(1, Math.round(p.reorden*0.3)), demanda_diaria_promedio: Math.max(1, Math.round(p.reorden/7)), fecha_actualizacion: new Date() },
      create: { id_producto: prod.id_producto, id_almacen: almacenId, existencia: p.existencia, cantidad_en_transito: p.transito, punto_reorden: p.reorden, stock_maximo: p.max, stock_seguridad: Math.max(1, Math.round(p.reorden*0.3)), demanda_diaria_promedio: Math.max(1, Math.round(p.reorden/7)) },
    });
    // proveedor_producto
    const provId = supplierIds[p.proveedor % supplierIds.length];
    await prisma.proveedor_producto.upsert({
      where: { id_proveedor_id_producto: { id_proveedor: provId, id_producto: prod.id_producto } },
      update: { precio_unitario: p.costo * 0.95, tiempo_entrega_dias: 3 + (i%5), cantidad_minima_pedido: Math.max(5, Math.round(p.reorden/2)), activo: true },
      create: { id_proveedor: provId, id_producto: prod.id_producto, precio_unitario: p.costo * 0.95, tiempo_entrega_dias: 3 + (i%5), cantidad_minima_pedido: Math.max(5, Math.round(p.reorden/2)), activo: true, vigencia_desde: new Date('2026-08-01') },
    });
  }

  // clients
  for (const c of clients) {
    await prisma.cliente.upsert({
      where: { rnc: c.rnc },
      update: { razon_social: c.razon_social, telefono: c.telefono, email: c.email, direccion: c.direccion, activo: true },
      create: { ...c, activo: true },
    });
  }
  const allClients = await prisma.cliente.findMany({ orderBy: { id_cliente: 'asc' } });

  // 20 sales in last 15 days
  const now = new Date('2026-12-06T12:00:00');
  for (let i=0;i<20;i++) {
    const prod = await prisma.producto.findUnique({ where: { codigo: products[i % products.length].codigo } });
    const cli = allClients[i % allClients.length];
    if (!prod || !cli) continue;
    const count = await prisma.factura.count();
    const numero = `FAC-2026-${String(count+1).padStart(4,'0')}`;
    const qty = 1 + (i%5);
    const price = Number(prod.costo_estandar) * 1.35;
    const subtotal = qty * price;
    const impuesto = subtotal * 0.18;
    const total = subtotal + impuesto;
    const fecha = new Date(now.getTime() - (i * 18 * 3600 * 1000) - (Math.floor(i/3) * 86400000));
    const fac = await prisma.factura.create({ data: { numero_factura: numero, id_cliente: cli.id_cliente, id_almacen: almacenId, id_usuario: admin.id_usuario, fecha_emision: fecha, subtotal, impuesto, total, estado: 'PAGADA', observaciones: 'Venta demostración' } });
    await prisma.detalle_factura.create({ data: { id_factura: fac.id_factura, id_producto: prod.id_producto, cantidad: qty, precio_unitario: price, subtotal } });
    await prisma.movimiento.create({ data: { id_producto: prod.id_producto, id_almacen: almacenId, id_usuario: admin.id_usuario, id_factura: fac.id_factura, tipo: 'SALIDA', cantidad: qty, documento: numero, motivo: 'Venta demostración', fecha } }).catch(()=>{});
  }

  // inventory movements (entradas/salidas extra)
  for (let i=0;i<10;i++) {
    const prod = await prisma.producto.findUnique({ where: { codigo: products[i].codigo } });
    if (!prod) continue;
    await prisma.movimiento.create({ data: { id_producto: prod.id_producto, id_almacen: almacenId, id_usuario: almacenUser.id_usuario, tipo:'ENTRADA', cantidad: 20 + i*2, documento:`AJ-2026-${100+i}`, motivo:'Ajuste de entrada / carga inicial', fecha: new Date(now.getTime() - (20-i)*86400000) } }).catch(()=>{});
  }

  // 3 purchase orders: 1 confirmed, 1 partially received, 1 pending
  const demoOrders = [
    { estado:'CONFIRMADA', provIdx:0, prodIdx:0, qty:40, priceFactor:0.95, motivo:null },
    { estado:'PARCIALMENTE_RECIBIDA', provIdx:1, prodIdx:1, qty:30, priceFactor:0.95, motivo:null },
    { estado:'PENDIENTE', provIdx:2, prodIdx:2, qty:50, priceFactor:0.95, motivo:null },
  ];
  for (let i=0;i<demoOrders.length;i++) {
    const s = demoOrders[i];
    const provId = supplierIds[s.provIdx % supplierIds.length];
    const prod = await prisma.producto.findUnique({ where: { codigo: products[s.prodIdx].codigo } });
    if (!prod) continue;
    const count = await prisma.orden_compra.count();
    const numero = `OC-2026-${String(count+1).padStart(4,'0')}`;
    const precio = Number(prod.costo_estandar) * s.priceFactor;
    const monto = s.qty * precio;
    const fecha = new Date(now.getTime() - (5-i)*86400000);
    const oc = await prisma.orden_compra.create({ data: {
      id_proveedor: provId,
      id_usuario_crea: compras.id_usuario,
      id_usuario_aprueba: s.estado !== 'PENDIENTE' ? gerente.id_usuario : null,
      numero_orden: numero,
      estado: s.estado,
      monto_total: monto,
      umbral_aplicado: 50000,
      motivo_rechazo: s.motivo,
      fecha_creacion: fecha,
      fecha_aprobacion: s.estado !== 'PENDIENTE' ? new Date(fecha.getTime()+3600000) : null,
      fecha_envio: new Date(fecha.getTime()+7200000),
      observaciones: 'Orden de demostración',
    }});
    await prisma.detalle_orden.create({ data: { id_orden: oc.id_orden, id_producto: prod.id_producto, cantidad: s.qty, precio_unitario: precio, subtotal: monto } });
    if (s.estado === 'PARCIALMENTE_RECIBIDA') {
      // receive half
      const half = Math.floor(s.qty/2);
      const loteNum = `LOT-${numero}-${prod.id_producto}`;
      const lote = await prisma.lote.create({ data: { id_producto: prod.id_producto, id_almacen: almacenId, numero_lote: loteNum, cantidad_disponible: half, estado:'VIGENTE', id_usuario: almacenUser.id_usuario } }).catch(()=>prisma.lote.findUnique({where:{numero_lote:loteNum}}));
      await prisma.movimiento.create({ data: { id_producto: prod.id_producto, id_almacen: almacenId, id_lote: lote?.id_lote, id_usuario: almacenUser.id_usuario, id_orden: oc.id_orden, tipo:'ENTRADA', cantidad: half, documento: numero, motivo:'Recepción parcial demostración' } });
      await prisma.inventario.updateMany({ where: { id_producto: prod.id_producto, id_almacen: almacenId }, data: { existencia: { increment: half } } });
    }
    if (s.estado === 'PENDIENTE') {
      // add in-transit for pending? no, pending not emitted; but for demo keeps visible
    } else {
      // mark in-transit bump was not needed; keep simple
    }
  }

  console.log('seed-reorder-demo ok');
}

main().catch(e=>{ console.error(e); process.exit(1); }).finally(()=>prisma.$disconnect());

