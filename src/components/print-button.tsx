"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "Imprimir / guardar PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-secondary print:hidden"
    >
      <Printer size={16} />
      {label}
    </button>
  );
}
