import * as LucideIcons from "lucide-react";
import { icons, type LucideProps } from "lucide-react";

type IconName = keyof typeof icons;

export function DynamicIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon =
    icons[name as IconName] ??
    (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[name];
  if (!Icon) return null;
  return <Icon {...props} />;
}
