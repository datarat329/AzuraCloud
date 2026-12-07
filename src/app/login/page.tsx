import { loginAction } from "@/lib/actions/auth";
import { Package } from "lucide-react";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; next?: string };
}) {
  return (
    <div className="min-h-screen bg-[#f6f8fb] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 justify-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1f6feb] text-white shadow-sm">
            <Package size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight text-slate-900">AzuraCloud</p>
            <p className="text-sm text-slate-500">Sistema de gestión comercial</p>
          </div>
        </div>

        <div className="card p-8">
          <h1 className="text-xl font-semibold text-slate-900">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-slate-500">Ingresa con tu cuenta para continuar.</p>

          {searchParams.error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              Usuario o contraseña incorrectos, o la cuenta está inactiva.
            </div>
          )}

          <form action={loginAction} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={searchParams.next || "/"} />
            <div>
              <label className="label">Usuario</label>
              <input name="username" className="input" placeholder="usuario" required autoFocus />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <input name="password" type="password" className="input" placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary w-full justify-center">
              Entrar
            </button>
          </form>

          {/* <div className="mt-6 rounded-xl bg-slate-50 border border-slate-100 p-4 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-600">Usuarios de demostración</p>
            <p>admin / Azura123! (Administrador)</p>
            <p>gerente / Azura123! (Gerencia)</p>
            <p>compras / Azura123! (Compras)</p>
            <p>almacen / Azura123! (Almacén)</p>
          </div> */}
        </div>
      </div>
    </div>
  );
}
