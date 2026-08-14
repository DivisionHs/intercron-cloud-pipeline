"use client";

import { Printer } from "lucide-react";
import { clsx } from "clsx";

export function PdfExportButton({
  variant = "solid",
  className,
}: {
  variant?: "solid" | "outline";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={clsx(
        "no-print inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
        variant === "solid"
          ? "bg-gradient-to-r from-azure-cyan to-azure-blue text-white hover:opacity-90"
          : "border border-slate-700 text-slate-200 hover:border-azure-cyan hover:text-azure-cyan",
        className
      )}
    >
      <Printer className="h-4 w-4" />
      Baixar / Imprimir PDF
    </button>
  );
}
