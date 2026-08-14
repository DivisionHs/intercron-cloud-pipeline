"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { DynamicIcon } from "./DynamicIcon";

export type FlowStep = {
  title: string;
  description: string;
  icon: string;
};

export function FlowDiagram({
  steps,
  accent = "cyan",
}: {
  steps: FlowStep[];
  accent?: "cyan" | "emerald";
}) {
  const accentClasses =
    accent === "cyan"
      ? {
          ring: "ring-azure-cyan/40",
          bg: "bg-azure-cyan/10",
          text: "text-azure-cyan",
          line: "text-azure-cyan/50",
        }
      : {
          ring: "ring-emerald-brand/40",
          bg: "bg-emerald-brand/10",
          text: "text-emerald-brand",
          line: "text-emerald-brand/50",
        };

  return (
    <div className="flex flex-col items-stretch gap-0 sm:flex-row sm:items-start sm:gap-0">
      {steps.map((step, i) => (
        <div key={step.title} className="flex flex-1 flex-col items-stretch sm:flex-row sm:items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: i * 0.12 }}
            className="glass-card flex flex-1 flex-col items-center rounded-2xl p-5 text-center print:border print:border-slate-300 print:bg-white sm:p-6"
          >
            <span
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${accentClasses.bg} ring-1 ${accentClasses.ring} print:bg-transparent print:text-slate-700 print:ring-slate-300`}
            >
              <DynamicIcon name={step.icon} className={`h-6 w-6 ${accentClasses.text} print:text-slate-700`} />
            </span>
            <span className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500 print:text-slate-400">
              Etapa {i + 1}
            </span>
            <h4 className="text-sm font-semibold text-white sm:text-base print:text-slate-900">
              {step.title}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm print:text-slate-600">
              {step.description}
            </p>
          </motion.div>

          {i < steps.length - 1 && (
            <div className="flex items-center justify-center py-2 sm:px-1 sm:py-0">
              <ArrowDown className={`h-5 w-5 ${accentClasses.line} sm:hidden`} />
              <ArrowRight className={`hidden h-5 w-5 shrink-0 ${accentClasses.line} sm:mt-10 sm:block`} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
