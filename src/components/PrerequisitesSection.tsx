"use client";

import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { accessRequirements, licensingRequirements } from "@/lib/data";
import { DynamicIcon } from "./ui/DynamicIcon";
import { SectionHeading } from "./ui/SectionHeading";

export function PrerequisitesSection() {
  return (
    <section
      id="pre-requisitos"
      className="relative bg-slate-950 py-20 sm:py-28 print:bg-white print:py-8"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Capítulo 4"
          title="Pré-Requisitos e Responsabilidades da Empresa"
          description="Para garantir a segurança da informação, a governança e o cumprimento dos prazos, o início do projeto está condicionado à disponibilização dos seguintes acessos e infraestruturas corporativas."
        />

        <div className="mt-12 grid grid-cols-1 gap-10 sm:mt-16 lg:grid-cols-2 lg:gap-8">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-azure-cyan print:text-slate-500">
              Contas e Permissões de Acesso
            </h3>
            <div className="mt-5 space-y-4">
              {accessRequirements.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="glass-card flex gap-4 rounded-2xl p-5 print:border print:border-slate-300 print:bg-white"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azure-cyan/10 text-azure-cyan print:bg-transparent print:text-slate-700">
                    <DynamicIcon name={item.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white print:text-slate-900">{item.title}</p>
                      {item.phase && (
                        <span className="rounded-full border border-emerald-brand/30 px-2 py-0.5 text-[10px] font-medium text-emerald-brand">
                          {item.phase}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400 print:text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-emerald-brand">
              Assinaturas e Licenciamentos
            </h3>
            <div className="mt-5 space-y-4">
              {licensingRequirements.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="glass-card flex gap-4 rounded-2xl p-5 print:border print:border-slate-300 print:bg-white"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-brand/10 text-emerald-brand print:bg-transparent print:text-slate-700">
                    <DynamicIcon name={item.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white print:text-slate-900">{item.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400 print:text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 print:border-slate-300 print:bg-white"
            >
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400 print:text-slate-600" />
              <p className="text-xs leading-relaxed text-amber-100/80 sm:text-sm print:text-slate-600">
                <strong className="text-amber-200 print:text-slate-800">Nota de prazo:</strong>{" "}
                os prazos de entrega da Proposta Comercial passam a contar a
                partir da data de concessão de todos os acessos e premissas
                acima. Todos os custos de infraestrutura e licenças de software
                são de responsabilidade direta e exclusiva do cliente,
                faturados pelas próprias provedoras (Microsoft).
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
