import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

export type SessionUser = {
  id: number;
  username: string;
  nombre: string;
  apellido: string;
  rol: string;
  rolId: number;
  idAlmacen: number | null;
};

const COOKIE = "azura_session";

export async function login(username: string, password: string) {
  const user = await prisma.usuario.findUnique({
    where: { username },
    include: { rol: true },
  });
  if (!user || !user.activo || user.bloqueado) return null;
  const ok = await bcrypt.compare(password, user.contrasena_hash);
  if (!ok) {
    await prisma.usuario.update({
      where: { id_usuario: user.id_usuario },
      data: { intentos_fallidos: { increment: 1 } },
    });
    return null;
  }
  await prisma.usuario.update({
    where: { id_usuario: user.id_usuario },
    data: { intentos_fallidos: 0, ultimo_acceso: new Date() },
  });
  const session: SessionUser = {
    id: user.id_usuario,
    username: user.username,
    nombre: user.nombre,
    apellido: user.apellido,
    rol: user.rol.nombre,
    rolId: user.id_rol,
    idAlmacen: user.id_almacen,
  };
  const value = Buffer.from(JSON.stringify(session)).toString("base64url");
  cookies().set(COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return session;
}

export async function logout() {
  cookies().delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const c = cookies().get(COOKIE);
  if (!c) return null;
  try {
    return JSON.parse(Buffer.from(c.value, "base64url").toString("utf8")) as SessionUser;
  } catch {
    return null;
  }
}

export async function requireSession() {
  const s = await getSession();
  if (!s) throw new Error("NO_SESSION");
  return s;
}

export function hasRole(user: SessionUser, roles: string[]) {
  return roles.includes(user.rol);
}
