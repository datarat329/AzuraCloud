"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card p-8 max-w-xl">
      <h2 className="text-lg font-semibold text-slate-900">No se pudo completar la acción</h2>
      <p className="mt-2 text-sm text-slate-600">{error.message || "Ocurrió un error inesperado."}</p>
      <button className="btn btn-primary mt-5" onClick={() => reset()}>Intentar de nuevo</button>
    </div>
  );
}
