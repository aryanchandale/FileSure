import type { ReactNode } from 'react';

const tones = {
  default: 'border-line bg-surface',
  warning: 'border-warning/30 bg-warning-soft',
};

interface CardProps {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}

export function Card({ children, tone = 'default', className = '' }: CardProps) {
  return <div className={`rounded-card border p-4 sm:p-5 ${tones[tone]} ${className}`}>{children}</div>;
}
