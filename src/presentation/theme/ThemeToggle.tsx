import type { MouseEvent } from 'react';
import { toggleTheme, useTheme } from './theme';

/**
 * Nút đổi sáng / tối (GOAT-DESIGN.md §8a). Giống hệt ở client và auth; icon là SVG nội tuyến.
 * Theme mới lan ra thành vòng tròn từ tâm nút.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useTheme() === 'dark';
  const label = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <button type="button" role="switch" aria-checked={dark} aria-label={label} title={label} onClick={onClick}
      className={`theme-toggle ${className}`}>
      <svg className="theme-toggle__icon theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      <svg className="theme-toggle__icon theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    </button>
  );
}
