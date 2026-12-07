"use client";

import Link from "next/link";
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
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";

const navGroups = [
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
    ],
  },
  {
    label: "Compras e inventario",
    items: [
      { href: "/ordenes", label: "Órdenes de compra", icon: ShoppingCart },
      { href: "/recepciones", label: "Recepciones", icon: Truck },
      { href: "/inventario", label: "Inventario", icon: Package },
      { href: "/proveedores", label: "Proveedores", icon: Users },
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

function titleFor(path: string) {
  if (path === "/") return "Panel de control";
  if (path.startsWith("/ordenes/nueva")) return "Nueva orden";
  if (path.startsWith("/ordenes/")) return "Detalle de orden";
  if (path.startsWith("/ordenes")) return "Órdenes de compra";
  if (path.startsWith("/recepciones")) return "Recepciones";
  if (path.startsWith("/inventario")) return "Inventario";
  if (path.startsWith("/productos")) return "Productos";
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
  return "AzuraCloud";
}

export function AppShell({ children, user }: { children: React.ReactNode; user: SessionUser }) {
  const pathname = usePathname();
  const initials = (user.nombre[0] || "") + (user.apellido[0] || "");
  return (
    <div className="min-h-screen bg-[#f6f8fb] lg:flex">
      <aside className="hidden w-[270px] shrink-0 bg-[#121b2e] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center gap-3 px-6 py-5 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f6feb] text-white">
            <Package size={20} />
          </div>
          <div>
            <p className="text-base font-bold tracking-wide text-white">AzuraCloud</p>
            <p className="text-xs text-slate-400">Isneli · Gestión comercial</p>
          </div>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-2">
          {navGroups.map((group) => (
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
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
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
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white">
              {initials.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">{user.nombre} {user.apellido}</p>
              <p className="text-xs text-slate-400 truncate">{user.rol}</p>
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
          <div className="flex items-center justify-between gap-4 px-5 py-4 lg:px-8">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span>AzuraCloud</span>
              <ChevronRight size={14} />
              <span className="font-medium text-slate-800">{titleFor(pathname)}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 md:flex">
                <Search size={16} />
                <span>Buscar orden, producto...</span>
              </div>
              <Link href="/comunicaciones" className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50" aria-label="Notificaciones">
                <Bell size={18} />
              </Link>
              <div className="hidden items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                {/* Fecha */}
                <span>{new Date().toLocaleDateString("es-DO")}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="px-5 py-7 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

