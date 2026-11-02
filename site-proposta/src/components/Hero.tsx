"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { heroStats } from "@/lib/data";
import { PdfExportButton } from "./PdfExportButton";

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-slate-950 pb-20 pt-16 sm:pb-28 sm:pt-24 print:bg-white print:pb-6 print:pt-6"
    >
      {/* Decorative background */}
      <div
        aria-hidden
        className="no-print pointer-events-none absolute inset-0 bg-radial-fade"
      />
      <div
        aria-hidden
        className="no-print pointer-events-none absolute inset-0 bg-grid-slate bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]"
      />

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center"
        >
          <span className="no-print mb-6 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-1.5 text-xs font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-azure-cyan" />
            Proposta Comercial Digital &amp; Interativa
          </span>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl print:text-slate-900">
            Da planilha manual à{" "}
            <span className="text-gradient">Engenharia de Dados</span>{" "}
            na nuvem Azure
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg print:text-slate-600">
            Modernização completa do fluxo de dados IQVIA, Sell-in e Royalties
            da INTERCRON: automação em nuvem, governança e painéis Power BI
            rápidos — substituindo o trabalho manual e vulnerável por uma
            arquitetura profissional que roda 24 horas por dia.
          </p>

          <div className="no-print mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#proposta"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-azure-cyan to-azure-blue px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-transform hover:scale-[1.02]"
            >
              Ver Proposta Comercial
              <ArrowRight className="h-4 w-4" />
            </a>
            <PdfExportButton variant="outline" className="justify-center px-6 py-3" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-16 grid grid-cols-2 gap-4 sm:mt-20 sm:grid-cols-4 sm:gap-6 print:mt-8"
        >
          {heroStats.map((stat) => (
            <div
              key={stat.label}
              className="glass-card rounded-2xl px-4 py-5 text-center print:border print:border-slate-300 print:bg-white"
            >
              <div className="text-2xl font-bold text-gradient sm:text-3xl print:text-slate-900">
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs leading-snug text-slate-400 sm:text-sm print:text-slate-600">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
