import { prisma } from "./db";

export async function getSettings() {
  const rows = await prisma.settings.findMany();
  const map: Record<string, string> = {};
  for (const r of rows) map[r.clave] = r.valor ?? "";
  return map;
}

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.settings.findUnique({ where: { clave: key } });
  return row?.valor ?? fallback;
}

export async function setSettings(entries: { clave: string; valor: string; tipo?: string; descripcion?: string }[]) {
  for (const e of entries) {
    await prisma.settings.upsert({
      where: { clave: e.clave },
      update: { valor: e.valor, ...(e.tipo ? { tipo: e.tipo } : {}), ...(e.descripcion ? { descripcion: e.descripcion } : {}) },
      create: { clave: e.clave, valor: e.valor, tipo: e.tipo || "string", descripcion: e.descripcion || null },
    });
  }
}
