"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { problemCards } from "@/lib/data";
import { DynamicIcon } from "./ui/DynamicIcon";
import { SectionHeading } from "./ui/SectionHeading";

export function DiagnosticSection() {
  return (
    <section
      id="diagnostico"
      className="relative bg-slate-950 py-20 sm:py-28 print:bg-white print:py-8"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Capítulo 1"
          title="Diagnóstico da Operação Atual"
          description="Uma análise detalhada dos fluxos de dados atuais revela gargalos operacionais, riscos de segurança da informação e limitações técnicas que impactam o dia a dia da equipe e a tomada de decisão da diretoria."
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:mt-16 sm:grid-cols-2">
          {problemCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
              className="glass-card group rounded-2xl p-6 transition-colors hover:border-slate-600 sm:p-7 print:border print:border-slate-300 print:bg-white"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400 print:bg-transparent print:text-slate-700">
                  <DynamicIcon name={card.icon} className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-slate-700 px-3 py-1 text-[11px] font-medium text-slate-400 print:border-slate-300 print:text-slate-500">
                  {card.tag}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white sm:text-xl print:text-slate-900">
                {card.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400 sm:text-[15px] print:text-slate-600">
                {card.description}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-slate-800 pt-5 print:border-slate-300">
                {card.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-slate-300 print:text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-10 rounded-2xl border border-azure-cyan/20 bg-gradient-to-r from-azure-cyan/10 to-azure-blue/10 p-6 sm:mt-14 sm:p-8 print:border-slate-300 print:bg-none print:bg-white"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-azure-cyan print:text-slate-500">
            O objetivo do novo projeto
          </p>
          <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg print:text-slate-700">
            A proposta não é apenas refazer relatórios, mas sim evoluir esse
            fluxo falho para uma{" "}
            <strong className="text-white print:text-slate-900">
              Engenharia de Dados Profissional
            </strong>
            : substituir o trabalho braçal e vulnerável por uma arquitetura
            automatizada na nuvem, com dados salvos no ambiente corporativo,
            protegidos contra perdas, processados em segundos e apresentados
            em painéis limpos, rápidos e fáceis de entender.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
