import { prisma } from "@/lib/db";
import { ClientesClient } from "./clientes-client";

export const dynamic = "force-dynamic";

export default async function ClientesPage() {
  const clientes = await prisma.cliente.findMany({ orderBy: { razon_social: "asc" } });
  return (
    <ClientesClient
      clientes={clientes.map((c) => ({
        id_cliente: c.id_cliente,
        rnc: c.rnc,
        razon_social: c.razon_social,
        telefono: c.telefono,
        email: c.email,
        direccion: c.direccion,
        activo: c.activo,
        tipo: c.tipo,
        cedula: c.cedula,
        whatsapp: c.whatsapp,
        ciudad: c.ciudad,
        sector: c.sector,
        fecha_nacimiento: c.fecha_nacimiento ? c.fecha_nacimiento.toISOString().slice(0, 10) : null,
        limite_credito: Number(c.limite_credito),
        balance: Number(c.balance),
        tipo_cliente: c.tipo_cliente,
        notas: c.notas,
      }))}
    />
  );
}
