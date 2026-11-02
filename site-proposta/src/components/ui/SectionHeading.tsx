import { clsx } from "clsx";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  gradient = "cyan",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  gradient?: "cyan" | "emerald";
}) {
  return (
    <div
      className={clsx(
        "max-w-2xl",
        align === "center" && "mx-auto text-center"
      )}
    >
      <span
        className={clsx(
          "text-sm font-semibold uppercase tracking-widest print:text-slate-500",
          gradient === "cyan" ? "text-azure-cyan" : "text-emerald-brand"
        )}
      >
        {eyebrow}
      </span>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl print:text-slate-900">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg print:text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}
