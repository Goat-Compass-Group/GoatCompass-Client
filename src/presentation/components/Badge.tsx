import type { ReactNode } from 'react';

type Tone = 'neutral' | 'primary' | 'north' | 'success' | 'warning' | 'danger' | 'info';

/** Nhãn nhỏ bo 8px; trạng thái luôn có chữ, không chỉ có màu. */
export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`badge ${tone === 'neutral' ? '' : `badge--${tone}`}`}>
      {icon}
      {children}
    </span>
  );
}
