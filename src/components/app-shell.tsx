"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  ClipboardList,
  Settings,
  Bell,
  Search,
  ChevronRight,
  Boxes,
  UserRound,
  ReceiptText,
  LogOut,
  Truck,
  BarChart3,
  MessageSquare,
  ShieldCheck,
  FolderTree,
  SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import logo from "@/app/logo.png";

type NavItem = { href: string; label: string; icon: LucideIcon };
type NavGroup = { label: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      { href: "/", label: "Panel", icon: LayoutDashboard },
      { href: "/comunicaciones", label: "Comunicaciones", icon: MessageSquare },
    ],
  },
  {
    label: "Operación",
    items: [
      { href: "/ventas", label: "Ventas / Facturas", icon: ReceiptText },
      { href: "/clientes", label: "Clientes", icon: UserRound },
      { href: "/productos", label: "Productos", icon: Boxes },
      { href: "/categorias", label: "Categorías", icon: FolderTree },
    ],
  },
  {
    label: "Compras e inventario",
    items: [
      { href: "/ordenes", label: "Ordenes de compra", icon: ShoppingCart },
      { href: "/recepciones", label: "Recepciones", icon: Truck },
      { href: "/inventario", label: "Inventario", icon: Package },
      { href: "/proveedores", label: "Proveedores", icon: Users },
      { href: "/criterios", label: "Criterios de evaluación", icon: SlidersHorizontal },
    ],
  },
  {
    label: "Análisis",
    items: [
      { href: "/reportes", label: "Reportes", icon: BarChart3 },
      { href: "/bitacora", label: "Bitácora", icon: ClipboardList },
    ],
  },
  {
    label: "Administración",
    items: [
      { href: "/usuarios", label: "Usuarios", icon: UserRound },
      { href: "/roles", label: "Roles y permisos", icon: ShieldCheck },
      { href: "/configuracion", label: "Configuración", icon: Settings },
    ],
  },
];

const ROLE_ALLOWED_HREFS: Record<string, string[] | "*"> = {
  "ADMINISTRADOR": "*",
  "GERENTE GENERAL": "*",
  "JEFE DE COMPRAS": [
    "/", "/comunicaciones",
    "/productos", "/categorias",
    "/ordenes", "/recepciones", "/inventario", "/proveedores", "/criterios",
    "/reportes", "/bitacora",
  ],
  "ALMACENISTA": [
    "/", "/comunicaciones",
    "/productos", "/inventario", "/ordenes", "/recepciones", "/proveedores",
    "/reportes/inventario", "/bitacora",
  ],
  "ANALISTA": [
    "/", "/comunicaciones",
    "/ventas", "/clientes", "/productos", "/inventario",
    "/reportes", "/bitacora",
  ],
  "CONTADOR": [
    "/", "/comunicaciones",
    "/ventas", "/clientes", "/ordenes",
    "/reportes", "/bitacora",
  ],
};

function filterGroups(role: string): NavGroup[] {
  const allowed = ROLE_ALLOWED_HREFS[role];
  if (allowed === "*") return navGroups;
  return navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => {
        if (!allowed) return false;
        return (allowed as string[]).some((a) => item.href === a || (a !== "/" && item.href.startsWith(a)) || (item.href !== "/" && a.startsWith(item.href)));
      }),
    }))
    .filter((g) => g.items.length > 0);
}

function titleFor(path: string) {
  if (path === "/") return "Panel de control";
  if (path.startsWith("/ordenes/nueva")) return "Nueva orden";
  if (path.startsWith("/ordenes/")) return "Detalle de orden";
  if (path.startsWith("/ordenes")) return "Ordenes de compra";
  if (path.startsWith("/recepciones")) return "Recepciones";
  if (path.startsWith("/inventario")) return "Inventario";
  if (path.startsWith("/productos")) return "Productos";
  if (path.startsWith("/categorias")) return "Categorías y criterios";
  if (path.startsWith("/criterios")) return "Criterios de evaluación";
  if (path.startsWith("/proveedores")) return "Proveedores";
  if (path.startsWith("/clientes")) return "Clientes";
  if (path.startsWith("/ventas")) return "Ventas / Facturas";
  if (path.startsWith("/reportes/compras")) return "Reporte de compras";
  if (path.startsWith("/reportes/inventario")) return "Reporte de inventario";
  if (path.startsWith("/reportes/ventas")) return "Reporte de ventas";
  if (path.startsWith("/reportes/proveedores")) return "Reporte de proveedores";
  if (path.startsWith("/reportes")) return "Reportes";
  if (path.startsWith("/comunicaciones")) return "Comunicaciones";
  if (path.startsWith("/usuarios")) return "Usuarios";
  if (path.startsWith("/roles")) return "Roles y permisos";
  if (path.startsWith("/bitacora")) return "Bitácora";
  if (path.startsWith("/configuracion")) return "Configuración";
  if (path.startsWith("/manual")) return "Manual";
  return "AzuraCloud";
}

export function AppShell({ children, user }: { children: React.ReactNode; user: SessionUser }) {
  const pathname = usePathname();
  const initials = (user.nombre[0] || "") + (user.apellido[0] || "");
  const groups = filterGroups(user.rol);
  return (
    <div className="min-h-screen bg-[#f6f8fb] lg:flex">
      <aside className="hidden w-[270px] shrink-0 bg-[#121b2e] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center gap-3 px-6 py-5 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10">
            <Image src={logo} alt="AzuraCloud" width={40} height={40} className="h-10 w-10 object-contain" priority />
          </div>
          <div>
            <p className="text-base font-bold tracking-wide text-white">AzuraCloud</p>
            <p className="text-xs text-slate-400">Gestión comercial y compras</p>
          </div>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-2">
          {groups.map((group) => (
            <div key={group.label} className="mb-4">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6feb] text-sm font-semibold text-white">
              {initials.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.nombre} {user.apellido}</p>
              <p className="truncate text-xs text-slate-400">{user.rol}</p>
            </div>
            <form action="/api/auth/logout" method="post">
              <button className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" title="Cerrar sesión">
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="hidden sm:inline">AzuraCloud</span>
              <ChevronRight size={14} className="hidden sm:inline" />
              <span className="font-medium text-slate-900">{titleFor(pathname)}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <label className="relative hidden md:block">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input h-10 w-72 pl-9" placeholder="Buscar..." />
              </label>
              <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50">
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6feb]/10 text-xs font-bold text-[#1f6feb]">
                {initials.toUpperCase()}
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 px-4 py-2 lg:hidden">
            <div className="flex gap-2 overflow-x-auto">
              {groups.flatMap((g) => g.items).map((item) => {
                const Icon = item.icon;
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-[#1f6feb]/10 text-[#1f6feb]" : "text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
