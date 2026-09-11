import { Mail, MessageCircle } from "lucide-react";
import { contactInfo } from "@/lib/data";
import { BrandLogo } from "./ui/BrandLogo";
import { PdfExportButton } from "./PdfExportButton";

export function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 py-14 print:border-slate-300 print:bg-white print:py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center sm:px-8">
        <BrandLogo />

        <p className="max-w-md text-sm leading-relaxed text-slate-500 print:text-slate-600">
          Proposta comercial digital e interativa para modernização da
          arquitetura de dados em nuvem Azure.
        </p>

        <div className="w-full max-w-md border-t border-slate-900 pt-8 print:border-slate-300">
          <p className="text-xs font-semibold uppercase tracking-widest text-azure-cyan print:text-slate-500">
            Vamos conversar?
          </p>
          <p className="mt-2 text-sm text-slate-400 print:text-slate-600">
            Dúvidas sobre a proposta? Fale diretamente comigo.
          </p>

          <div className="no-print mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={contactInfo.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-emerald-brand px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <MessageCircle className="h-4 w-4" />
              {contactInfo.whatsappDisplay}
            </a>
            <a
              href={`mailto:${contactInfo.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-azure-cyan hover:text-azure-cyan"
            >
              <Mail className="h-4 w-4" />
              {contactInfo.email}
            </a>
          </div>

          <p className="hidden text-sm text-slate-700 print:block">
            WhatsApp: {contactInfo.whatsappDisplay} · E-mail: {contactInfo.email}
          </p>

          <div className="no-print mt-5">
            <PdfExportButton variant="outline" />
          </div>
        </div>

        <div className="mt-2 border-t border-slate-900 pt-6 print:border-slate-300">
          <p className="text-sm font-semibold text-gradient">
            Davi Henrick | Data &amp; Cloud Architecture
          </p>
        </div>
      </div>
    </footer>
  );
}
