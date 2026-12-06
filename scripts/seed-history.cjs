const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function d(s) { return new Date(s); }
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

async function main() {
  const users = await prisma.usuario.findMany();
  const admin = users.find(u=>u.username==='admin') || users[0];
  const compras = users.find(u=>u.username==='compras') || users[0];
  const gerente = users.find(u=>u.username==='gerente') || users[0];
  const almacen = users.find(u=>u.username==='almacen') || users[0];

  const productos = await prisma.producto.findMany();
  const proveedores = await prisma.proveedor.findMany();
  const clientes = await prisma.cliente.findMany();
  const almacenes = await prisma.almacen.findMany();
  const almacenId = almacenes[0]?.id_almacen || 1;

  // ensure extra clients
  const extraClients = [
    { razon_social:'Colmado San Miguel', rnc:'131000111', telefono:'809-555-1001', email:'colmado.sanmiguel@cliente.do', direccion:'Santiago', activo:true },
    { razon_social:'Supermercado La Economía', rnc:'131000222', telefono:'809-555-1002', email:'laeconomia@cliente.do', direccion:'Santo Domingo', activo:true },
    { razon_social:'Panadería Dulce Hogar', rnc:'131000333', telefono:'809-555-1003', email:'dulcehogar@cliente.do', direccion:'La Vega', activo:true },
    { razon_social:'Cafetería El Punto', rnc:'131000444', telefono:'809-555-1004', email:'elpunto@cliente.do', direccion:'Moca', activo:true },
  ];
  for (const c of extraClients) {
    await prisma.cliente.upsert({ where: { rnc: c.rnc }, update: {}, create: c }).catch(()=>{});
  }
  const allClients = await prisma.cliente.findMany();

  // ensure parametro
  await prisma.parametro.upsert({ where:{nombre:'umbral_aprobacion_monto'}, update:{valor:'50000'}, create:{nombre:'umbral_aprobacion_monto', valor:'50000', tipo_dato:'NUMERO', descripcion:'Monto a partir del cual la orden requiere aprobación', activo:true, id_usuario_modifica:admin.id_usuario}});
  await prisma.parametro.upsert({ where:{nombre:'dias_alerta_confirmacion'}, update:{valor:'3'}, create:{nombre:'dias_alerta_confirmacion', valor:'3', tipo_dato:'NUMERO', descripcion:'Días sin confirmación antes de alertar seguimiento', activo:true, id_usuario_modifica:admin.id_usuario}});

  const tipoOrdenCreada = await prisma.tipo_evento.findUnique({where:{codigo:'ORDEN_CREADA'}});
  const tipoAprobada = await prisma.tipo_evento.findUnique({where:{codigo:'ORDEN_APROBADA'}});
  const tipoEnviada = await prisma.tipo_evento.findUnique({where:{codigo:'ORDEN_ENVIADA'}});
  const tipoRecepcion = await prisma.tipo_evento.findUnique({where:{codigo:'RECEPCION'}}) || await prisma.tipo_evento.findFirst();
  const tipoFactura = await prisma.tipo_evento.findUnique({where:{codigo:'FACTURA_EMITIDA'}}) || await prisma.tipo_evento.findFirst();
  const tipoStock = await prisma.tipo_evento.findUnique({where:{codigo:'STOCK_BAJO'}}) || await prisma.tipo_evento.findFirst();
  const tipoEntrada = await prisma.tipo_evento.findUnique({where:{codigo:'ENTRADA'}}) || await prisma.tipo_evento.findFirst();
  const tipoSalida = await prisma.tipo_evento.findUnique({where:{codigo:'SALIDA'}}) || await prisma.tipo_evento.findFirst();

  // Historical purchase orders (Aug-Nov 2026) - 12 orders
  const orderSpecs = [
    {month:'2026-08-05', prov:0, prod:0, qty:100, price:120, status:'RECIBIDA'},
    {month:'2026-08-18', prov:1, prod:1, qty:60,  price:450, status:'RECIBIDA'},
    {month:'2026-09-02', prov:0, prod:2, qty:80,  price:180, status:'RECIBIDA'},
    {month:'2026-09-15', prov:1, prod:3, qty:40,  price:800, status:'RECIBIDA'},
    {month:'2026-09-28', prov:0, prod:0, qty:120, price:125, status:'RECIBIDA'},
    {month:'2026-10-06', prov:1, prod:1, qty:90,  price:440, status:'CANCELADA'},
    {month:'2026-10-12', prov:0, prod:2, qty:70,  price:185, status:'RECIBIDA'},
    {month:'2026-10-25', prov:1, prod:3, qty:55,  price:790, status:'RECIBIDA'},
    {month:'2026-11-03', prov:0, prod:0, qty:150, price:130, status:'RECIBIDA'},
    {month:'2026-11-10', prov:1, prod:1, qty:75,  price:460, status:'RECIBIDA'},
    {month:'2026-11-18', prov:0, prod:2, qty:95,  price:190, status:'CONFIRMADA'},
    {month:'2026-11-25', prov:1, prod:3, qty:65,  price:820, status:'ENVIADA'},
  ];

  let createdOrders = 0;
  for (let i=0;i<orderSpecs.length;i++) {
    const s = orderSpecs[i];
    const prov = proveedores[s.prov % proveedores.length];
    const prod = productos[s.prod % productos.length];
    if (!prov || !prod) continue;
    const count = await prisma.orden_compra.count();
    const numero = `OC-2026-${String(count+1).padStart(4,'0')}`;
    const exists = await prisma.orden_compra.findUnique({where:{numero_orden:numero}}).catch(()=>null);
    // avoid duplicate by checking date+product+provider combo roughly
    const monto = s.qty * s.price;
    const fecha = d(s.month + 'T09:30:00');
    const estado = s.status;
    const oc = await prisma.orden_compra.create({ data: {
      id_proveedor: prov.id_proveedor,
      id_usuario_crea: compras.id_usuario,
      id_usuario_aprueba: estado !== 'PENDIENTE' ? gerente.id_usuario : null,
      numero_orden: numero,
      estado,
      monto_total: monto,
      umbral_aplicado: 50000,
      motivo_rechazo: estado === 'CANCELADA' ? 'Precio fuera de presupuesto del periodo' : null,
      fecha_creacion: fecha,
      fecha_aprobacion: estado !== 'PENDIENTE' ? new Date(fecha.getTime()+3600000) : null,
      fecha_envio: ['ENVIADA','CONFIRMADA','PARCIALMENTE_RECIBIDA','RECIBIDA'].includes(estado) ? new Date(fecha.getTime()+7200000) : null,
      observaciones: 'Orden histórica de operación',
    }});
    await prisma.detalle_orden.create({ data: { id_orden: oc.id_orden, id_producto: prod.id_producto, cantidad: s.qty, precio_unitario: s.price, subtotal: monto } });
    createdOrders++;

    // movements / inventory for received orders
    if (estado === 'RECIBIDA') {
      const inv = await prisma.inventario.findFirst({ where: { id_producto: prod.id_producto } });
      const alm = inv?.id_almacen || almacenId;
      const loteNum = `LOT-HIST-${oc.id_orden}-${prod.id_producto}`;
      const lote = await prisma.lote.create({ data: { id_producto: prod.id_producto, id_almacen: alm, numero_lote: loteNum, cantidad_disponible: s.qty, estado: 'VIGENTE', id_usuario: almacen.id_usuario, fecha_entrada: new Date(fecha.getTime()+86400000*3) } }).catch(async()=>{
        return prisma.lote.findUnique({where:{numero_lote:loteNum}});
      });
      if (inv) {
        await prisma.inventario.update({ where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } }, data: { existencia: { increment: s.qty } } });
      }
      await prisma.movimiento.create({ data: { id_producto: prod.id_producto, id_almacen: alm, id_lote: lote?.id_lote, id_usuario: almacen.id_usuario, id_orden: oc.id_orden, tipo:'ENTRADA', cantidad: s.qty, documento: numero, motivo:'Recepción histórica', fecha: new Date(fecha.getTime()+86400000*3) } });
      // evaluation
      await prisma.evaluacion.create({ data: { id_orden: oc.id_orden, id_proveedor: prov.id_proveedor, puntaje_precio: 0.35 + (i%3)*0.02, puntaje_cumplimiento: 0.25 + (i%2)*0.03, puntaje_tiempo: 0.16 + (i%2)*0.02, puntaje_calidad: 0.09, puntaje_total: 0.85 + (i%4)*0.03, fecha_evaluacion: new Date(fecha.getTime()+86400000*4) } }).catch(()=>{});
    }

    // events
    if (tipoOrdenCreada) await prisma.evento.create({ data: { id_usuario: compras.id_usuario, id_tipo_evento: tipoOrdenCreada.id_tipo_evento, entidad:'orden_compra', entidad_id:String(oc.id_orden), accion:'INSERT', descripcion:`Orden ${numero} creada (histórico)`, severidad:'INFO', fecha_evento: fecha } });
    if (estado !== 'PENDIENTE' && tipoAprobada) await prisma.evento.create({ data: { id_usuario: gerente.id_usuario, id_tipo_evento: tipoAprobada.id_tipo_evento, entidad:'orden_compra', entidad_id:String(oc.id_orden), accion: estado==='CANCELADA'?'RECHAZAR':'APROBAR', descripcion:`Orden ${numero} ${estado==='CANCELADA'?'rechazada':'aprobada'} (histórico)`, severidad: estado==='CANCELADA'?'AVISO':'INFO', fecha_evento: new Date(fecha.getTime()+3600000) } });
    if (estado === 'RECIBIDA' && tipoRecepcion) await prisma.evento.create({ data: { id_usuario: almacen.id_usuario, id_tipo_evento: tipoRecepcion.id_tipo_evento, entidad:'orden_compra', entidad_id:String(oc.id_orden), accion:'RECEPCION', descripcion:`Recepción completa de ${numero} (histórico)`, severidad:'INFO', fecha_evento: new Date(fecha.getTime()+86400000*3) } });
  }

  // Historical sales/facturas (Aug-Nov 2026)
  const saleSpecs = [
    {date:'2026-08-07', c:0, p:0, qty:10, price:180},
    {date:'2026-08-20', c:1, p:1, qty:5, price:600},
    {date:'2026-09-05', c:2, p:2, qty:12, price:250},
    {date:'2026-09-18', c:3, p:3, qty:8, price:1100},
    {date:'2026-10-02', c:0, p:0, qty:15, price:185},
    {date:'2026-10-16', c:1, p:2, qty:20, price:260},
    {date:'2026-10-29', c:2, p:1, qty:7, price:620},
    {date:'2026-11-06', c:3, p:3, qty:6, price:1150},
    {date:'2026-11-14', c:0, p:2, qty:18, price:255},
    {date:'2026-11-22', c:1, p:0, qty:25, price:190},
    {date:'2026-11-28', c:2, p:1, qty:9, price:610},
    {date:'2026-12-02', c:3, p:3, qty:4, price:1200},
  ];

  let createdSales = 0;
  for (let i=0;i<saleSpecs.length;i++) {
    const s = saleSpecs[i];
    const cli = allClients[s.c % allClients.length];
    const prod = productos[s.p % productos.length];
    if (!cli || !prod) continue;
    const count = await prisma.factura.count();
    const numero = `FAC-2026-${String(count+1).padStart(4,'0')}`;
    const subtotal = s.qty * s.price;
    const impuesto = subtotal * 0.18;
    const total = subtotal + impuesto;
    const fecha = d(s.date + 'T14:00:00');
    const fac = await prisma.factura.create({ data: { numero_factura: numero, id_cliente: cli.id_cliente, id_almacen: almacenId, id_usuario: admin.id_usuario, fecha_emision: fecha, subtotal, impuesto, total, estado: 'PAGADA', observaciones: 'Venta histórica' } });
    await prisma.detalle_factura.create({ data: { id_factura: fac.id_factura, id_producto: prod.id_producto, cantidad: s.qty, precio_unitario: s.price, subtotal } });
    // movement salida
    const inv = await prisma.inventario.findFirst({ where: { id_producto: prod.id_producto } });
    if (inv) {
      await prisma.inventario.update({ where: { id_producto_id_almacen: { id_producto: inv.id_producto, id_almacen: inv.id_almacen } }, data: { existencia: { decrement: s.qty } } });
      await prisma.movimiento.create({ data: { id_producto: prod.id_producto, id_almacen: inv.id_almacen, id_usuario: admin.id_usuario, id_factura: fac.id_factura, tipo:'SALIDA', cantidad: s.qty, documento: numero, motivo:'Venta histórica', fecha } });
    }
    if (tipoFactura) await prisma.evento.create({ data: { id_usuario: admin.id_usuario, id_tipo_evento: tipoFactura.id_tipo_evento, entidad:'factura', entidad_id:String(fac.id_factura), accion:'INSERT', descripcion:`Factura ${numero} emitida (histórico)`, severidad:'INFO', fecha_evento: fecha } });
    createdSales++;
  }

  console.log(JSON.stringify({createdOrders, createdSales, clients: allClients.length}));
}

main().catch(e=>{ console.error(e); process.exit(1); }).finally(()=>prisma.$disconnect());
