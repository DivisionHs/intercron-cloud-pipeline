import Image from "next/image";
import { clsx } from "clsx";

export function BrandLogo({ className, imgClassName }: { className?: string; imgClassName?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-lg bg-white/95 px-2 py-1.5 shadow-sm",
        className
      )}
    >
      <Image
        src="/logo-intercron.png"
        alt="INTERCRON"
        width={217}
        height={151}
        priority
        className={clsx("h-6 w-auto", imgClassName)}
      />
    </span>
  );
}
