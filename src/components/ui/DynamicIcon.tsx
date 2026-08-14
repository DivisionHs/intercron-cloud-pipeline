import { icons, type LucideProps } from "lucide-react";

type IconName = keyof typeof icons;

export function DynamicIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon = icons[name as IconName];
  if (!Icon) return null;
  return <Icon {...props} />;
}
