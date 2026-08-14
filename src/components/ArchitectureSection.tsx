"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";
import {
  governancePillars,
  iqviaFlowSteps,
  iqviaIntegrationOptions,
  xmlFlowSteps,
} from "@/lib/data";
import { DynamicIcon } from "./ui/DynamicIcon";
import { FlowDiagram } from "./ui/FlowDiagram";
import { SectionHeading } from "./ui/SectionHeading";

const optionToneClasses = {
  cyan: {
    ring: "ring-azure-cyan/40",
    border: "border-azure-cyan/30",
    bg: "bg-azure-cyan/10",
    text: "text-azure-cyan",
    badge: "bg-azure-cyan/15 text-azure-cyan",
    check: "text-azure-cyan",
  },
  amber: {
    ring: "ring-amber-400/40",
    border: "border-amber-400/30",
    bg: "bg-amber-400/10",
    text: "text-amber-400",
    badge: "bg-amber-400/15 text-amber-300",
    check: "text-amber-400",
  },
} as const;

export function ArchitectureSection() {
  return (
    <section
      id="arquitetura"
      className="relative bg-slate-950 py-20 sm:py-28 print:bg-white print:py-8"
    >
      <div
        aria-hidden
        className="no-print pointer-events-none absolute inset-0 bg-grid-slate bg-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_50%_at_50%_50%,black,transparent)]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Capítulo 2"
          title="A Nova Arquitetura na Nuvem Azure"
          description="Vamos tirar o trabalho pesado de dentro dos computadores da empresa e levar para a nuvem da Microsoft — uma infraestrutura segura, rápida e automatizada que roda 24 horas por dia sem depender da máquina de ninguém."
        />

        {/* IQVIA Flow */}
        <div className="mt-14 sm:mt-20">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-semibold text-white sm:text-xl print:text-slate-900">
              Fluxo de Ingestão dos Dados IQVIA
            </h3>
            <span className="text-xs font-medium text-slate-500 print:text-slate-400">
              4 etapas · da origem ao painel consolidado
            </span>
          </div>
          <div className="mt-6">
            <FlowDiagram steps={iqviaFlowSteps} accent="cyan" />
          </div>

          {/* Option A vs Option B comparison */}
          <div className="mt-10 sm:mt-12">
            <h4 className="text-sm font-semibold text-white sm:text-base print:text-slate-900">
              Duas rotas possíveis para conectar com a IQVIA
            </h4>
            <p className="mt-1.5 text-sm text-slate-400 print:text-slate-600">
              A Opção A é tentada primeiro; a Opção B entra em ação automaticamente como plano B, garantindo o resultado de qualquer forma.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {iqviaIntegrationOptions.map((option, i) => {
                const tone = optionToneClasses[option.tone];
                return (
                  <motion.div
                    key={option.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.45, delay: i * 0.12 }}
                    className={`glass-card relative flex flex-col rounded-2xl border p-6 sm:p-7 ${tone.border} print:border-slate-300 print:bg-white`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone.bg} ${tone.text} ring-1 ${tone.ring} print:bg-transparent print:text-slate-700 print:ring-slate-300`}
                      >
                        <DynamicIcon name={option.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.badge} print:bg-transparent print:text-slate-700`}
                        >
                          {option.badge} · {option.tag}
                        </span>
                      </div>
                    </div>

                    <h5 className="mt-4 text-base font-semibold text-white sm:text-lg print:text-slate-900">
                      {option.title}
                    </h5>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400 print:text-slate-600">
                      {option.summary}
                    </p>

                    <ul className="mt-4 flex-1 space-y-2 border-t border-slate-800 pt-4 print:border-slate-300">
                      {option.steps.map((step) => (
                        <li
                          key={step}
                          className="flex items-start gap-2 text-xs leading-relaxed text-slate-400 sm:text-[13px] print:text-slate-600"
                        >
                          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${tone.check} print:text-slate-500`} />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-slate-500 print:text-slate-500">
                      {option.footnote}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* XML Flow */}
        <div className="mt-16 sm:mt-20">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-semibold text-white sm:text-xl print:text-slate-900">
              Pipeline de Leitura de XMLs &amp; Royalties
            </h3>
            <span className="text-xs font-medium text-slate-500 print:text-slate-400">
              Fase 2 · Sell-in automatizado
            </span>
          </div>
          <div className="mt-6">
            <FlowDiagram steps={xmlFlowSteps} accent="emerald" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 print:border-slate-300 print:bg-white"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400 print:text-slate-600" />
            <p className="text-xs leading-relaxed text-amber-100/80 sm:text-sm print:text-slate-600">
              <strong className="text-amber-200 print:text-slate-800">Risco identificado no modelo atual:</strong>{" "}
              a automação de e-mails/XMLs utilizada recentemente apresentou falhas
              graves, chegando a ficar mais de 1 mês inteiramente fora do ar. A
              nova proposta cria um fluxo 100% transparente dentro da nuvem da
              própria empresa, sem depender de suporte de terceiros lentos.
            </p>
          </motion.div>
        </div>

        {/* Governance pillars */}
        <div className="mt-16 sm:mt-24">
          <SectionHeading
            eyebrow="Governança"
            title="Três pilares de proteção que a empresa não possuía"
            gradient="emerald"
          />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {governancePillars.map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 print:border print:border-slate-300 print:bg-white"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-brand/10 text-emerald-brand print:bg-transparent print:text-slate-700">
                  <DynamicIcon name={pillar.icon} className="h-5 w-5" />
                </span>
                <h4 className="mt-4 text-base font-semibold text-white print:text-slate-900">
                  {pillar.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-400 print:text-slate-600">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
