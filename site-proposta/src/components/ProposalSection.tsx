"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Cloud,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import { clsx } from "clsx";
import {
  cloudCost,
  demandPlan,
  pricingPlans,
  roadmapPhases,
  sustentacaoPlan,
  type PlanId,
} from "@/lib/data";
import { formatBRL } from "@/lib/utils";
import { SectionHeading } from "./ui/SectionHeading";
import { PdfExportButton } from "./PdfExportButton";

type ContinuityId = "sustentacao" | "demanda" | null;

export function ProposalSection() {
  const [selectedProject, setSelectedProject] = useState<PlanId>("combo");
  const [selectedContinuity, setSelectedContinuity] =
    useState<ContinuityId>("sustentacao");

  const activePlan = useMemo(
    () => pricingPlans.find((p) => p.id === selectedProject)!,
    [selectedProject]
  );

  const monthlyRecurring = selectedContinuity === "sustentacao" ? sustentacaoPlan.price : 0;

  return (
    <section
      id="proposta"
      className="relative bg-slate-950 py-20 sm:py-28 print:bg-white print:py-8"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Capítulo 3"
          title="Plano de Execução e Proposta Comercial"
          description="Projeto dividido em fases independentes: a empresa valida e colhe os resultados do escopo mais urgente imediatamente, sem a necessidade de um grande investimento de início."
        />

        {/* Roadmap */}
        <div className="mt-10 flex flex-col gap-3 sm:mt-14 sm:flex-row sm:gap-4">
          {roadmapPhases.map((phase, i) => (
            <div key={phase.label} className="flex flex-1 items-center gap-3">
              <div className="glass-card flex flex-1 items-center justify-between rounded-xl px-4 py-3.5 print:border print:border-slate-300 print:bg-white">
                <div>
                  <p className="text-sm font-semibold text-white print:text-slate-900">
                    {phase.label}
                  </p>
                  <p className="text-xs text-slate-400 print:text-slate-600">{phase.detail}</p>
                </div>
                <span className="rounded-full border border-slate-700 px-2.5 py-1 text-[10px] font-medium text-slate-400 print:border-slate-300">
                  {phase.duration}
                </span>
              </div>
              {i < roadmapPhases.length - 1 && (
                <span className="no-print hidden text-slate-600 sm:block">→</span>
              )}
            </div>
          ))}
        </div>

        {/* Interactive selector — project scope */}
        <div className="mt-14 sm:mt-20">
          <h3 className="text-lg font-semibold text-white sm:text-xl print:text-slate-900">
            1. Escolha o escopo do projeto
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 print:text-slate-600">
            Selecione uma opção para ver os entregáveis técnicos e o investimento fixo.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {pricingPlans.map((plan) => {
              const active = plan.id === selectedProject;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedProject(plan.id)}
                  aria-pressed={active}
                  className={clsx(
                    "relative flex flex-col rounded-2xl p-6 text-left transition-all sm:p-7 print:border print:border-slate-300 print:bg-white",
                    active
                      ? "border-2 border-azure-cyan bg-slate-900/90 shadow-lg shadow-cyan-500/10 sm:scale-[1.02]"
                      : "glass-card hover:border-slate-600"
                  )}
                >
                  {plan.badge && (
                    <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-azure-cyan to-azure-blue px-3 py-1 text-[10px] font-semibold text-white print:hidden">
                      {plan.badge}
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold uppercase tracking-wide text-slate-400 print:text-slate-500">
                      {plan.name}
                    </span>
                    {active && (
                      <span className="no-print flex h-5 w-5 items-center justify-center rounded-full bg-azure-cyan text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-300 print:text-slate-700">{plan.subtitle}</p>

                  <p className="mt-5 text-3xl font-bold text-white print:text-slate-900">
                    {plan.priceLabel}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 print:text-slate-500">
                    Investimento fixo · {plan.duration}
                  </p>
                  {plan.savings && (
                    <p className="mt-2 text-xs font-medium text-emerald-brand">{plan.savings}</p>
                  )}

                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-800 pt-5 print:border-slate-300">
                    {plan.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-400 sm:text-[13px] print:text-slate-600">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azure-cyan print:text-slate-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive selector — continuity */}
        <div className="mt-14 sm:mt-20">
          <h3 className="text-lg font-semibold text-white sm:text-xl print:text-slate-900">
            2. Escolha o modelo de continuidade (pós-entrega)
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 print:text-slate-600">
            Como a empresa deseja acompanhar a operação após a entrega e validação do projeto.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelectedContinuity("sustentacao")}
              aria-pressed={selectedContinuity === "sustentacao"}
              className={clsx(
                "flex flex-col rounded-2xl p-6 text-left transition-all sm:p-7 print:border print:border-slate-300 print:bg-white",
                selectedContinuity === "sustentacao"
                  ? "border-2 border-emerald-brand bg-slate-900/90 shadow-lg shadow-emerald-500/10"
                  : "glass-card hover:border-slate-600"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-brand/10 text-emerald-brand print:bg-transparent print:text-slate-700">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white print:text-slate-900">
                    Sustentação Mensal &amp; Governança
                  </p>
                  <p className="text-xs text-slate-500 print:text-slate-500">Retainer</p>
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold text-gradient-emerald">
                {sustentacaoPlan.priceLabel}
                <span className="text-sm font-medium text-slate-400"> {sustentacaoPlan.cycle}</span>
              </p>
              <ul className="mt-4 space-y-2 border-t border-slate-800 pt-4 print:border-slate-300">
                {sustentacaoPlan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-400 sm:text-[13px] print:text-slate-600">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </button>

            <button
              type="button"
              onClick={() => setSelectedContinuity("demanda")}
              aria-pressed={selectedContinuity === "demanda"}
              className={clsx(
                "flex flex-col rounded-2xl p-6 text-left transition-all sm:p-7 print:border print:border-slate-300 print:bg-white",
                selectedContinuity === "demanda"
                  ? "border-2 border-azure-cyan bg-slate-900/90 shadow-lg shadow-cyan-500/10"
                  : "glass-card hover:border-slate-600"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-azure-cyan/10 text-azure-cyan print:bg-transparent print:text-slate-700">
                  <Wrench className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white print:text-slate-900">
                    Atendimento Sob Demanda
                  </p>
                  <p className="text-xs text-slate-500 print:text-slate-500">Sem retainer</p>
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold text-white print:text-slate-900">
                {demandPlan.priceLabel}
              </p>
              <ul className="mt-4 space-y-2 border-t border-slate-800 pt-4 print:border-slate-300">
                {demandPlan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-400 sm:text-[13px] print:text-slate-600">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azure-cyan" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </button>
          </div>
        </div>

        {/* Summary bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-10 rounded-2xl border border-azure-cyan/30 bg-gradient-to-r from-slate-900 to-slate-900/60 p-6 sm:mt-14 sm:p-8 print:border-slate-300 print:bg-none print:bg-white"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-azure-cyan print:text-slate-500">
                <Sparkles className="h-3.5 w-3.5" />
                Resumo da sua seleção
              </p>
              <p className="mt-2 text-sm text-slate-300 print:text-slate-700">
                <strong className="text-white print:text-slate-900">{activePlan.name}</strong> — {activePlan.subtitle}
                {selectedContinuity === "sustentacao" && " + Sustentação Mensal"}
                {selectedContinuity === "demanda" && " + Atendimento Sob Demanda"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Investimento do projeto</p>
                <p className="text-2xl font-bold text-white sm:text-3xl print:text-slate-900">
                  {formatBRL(activePlan.price)}
                </p>
              </div>
              {monthlyRecurring > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-slate-500">Recorrente</p>
                  <p className="text-2xl font-bold text-gradient-emerald sm:text-3xl">
                    {formatBRL(monthlyRecurring)}
                    <span className="text-sm text-slate-400">/mês</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="no-print mt-6 flex flex-col gap-3 border-t border-slate-800 pt-6 sm:flex-row">
            <PdfExportButton className="justify-center px-6 py-3" />
          </div>
        </motion.div>

        {/* Cloud cost transparency */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 sm:flex-row sm:items-start sm:p-7 print:border-slate-300 print:bg-white"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-azure-blue/10 text-azure-blue print:bg-transparent print:text-slate-700">
            <Cloud className="h-5 w-5" />
          </span>
          <div>
            <h4 className="text-base font-semibold text-white print:text-slate-900">
              Transparência nos Custos de Infraestrutura (Azure)
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 print:text-slate-600">
              Os custos de servidores e armazenamento na Microsoft Azure são
              diretos da provedora e faturados no cartão/conta corporativa da
              própria empresa. Estimativa de custo mensal:{" "}
              <strong className="text-slate-200 print:text-slate-800">
                entre {formatBRL(cloudCost.min)} e {formatBRL(cloudCost.max)} / mês
              </strong>
              .
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 print:text-slate-600">
              Para impedir qualquer surpresa na fatura, configuraremos um{" "}
              <strong className="text-slate-200 print:text-slate-800">
                Alerta e Limite Rígido de Orçamento (Budget Cap) de {formatBRL(cloudCost.cap)}/mês
              </strong>
              . Caso o consumo se aproxime desse valor, o sistema emite alertas
              automáticos e limita o uso — zero risco de estourar o orçamento.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
