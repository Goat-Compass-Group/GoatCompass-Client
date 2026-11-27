import type { ReactNode } from 'react';

type Tone = 'primary' | 'gold' | 'neutral' | 'warning' | 'danger';

const TONES: Record<Tone, string> = {
  primary: 'bg-primary-light text-primary-strong ring-primary/20',
  gold: 'bg-gold-light text-amber-800 ring-gold/30',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
