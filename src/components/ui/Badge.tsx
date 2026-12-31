import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

const tones = {
  neutral: 'border-line bg-surface text-muted',
  warning: 'border-warning/30 bg-warning-soft text-warning',
};

interface BadgeProps {
  children: ReactNode;
  icon?: LucideIcon;
  tone?: keyof typeof tones;
}

export function Badge({ children, icon: Icon, tone = 'neutral' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
      {children}
    </span>
  );
}
