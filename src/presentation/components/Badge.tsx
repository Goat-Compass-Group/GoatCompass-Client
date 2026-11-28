import type { ReactNode } from 'react';

/** Cặp màu trạng thái (GOAT-DESIGN.md §3 Status tones); badge luôn mang chữ, không chỉ có màu. */
type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`badge ${tone === 'neutral' ? '' : `badge--${tone}`}`}>
      {icon}
      {children}
    </span>
  );
}
