/** Biểu tượng GoatCompass: la bàn + sừng dê (bản gốc: design/logo/goatcompass-mark.svg). */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M25 20 C22 10 15 5.5 7.5 7.5 C13.5 9.5 17 13.5 19 22 Z" fill="#C9A227" />
      <path d="M39 20 C42 10 49 5.5 56.5 7.5 C50.5 9.5 47 13.5 45 22 Z" fill="#C9A227" />
      <circle cx="32" cy="38" r="21" fill="#004D38" />
      <circle cx="32" cy="38" r="17" fill="#E8F7F1" />
      <g fill="#007A55">
        <rect x="31" y="22.5" width="2" height="3.5" rx="1" />
        <rect x="31" y="50" width="2" height="3.5" rx="1" />
        <rect x="16.5" y="37" width="3.5" height="2" rx="1" />
        <rect x="44" y="37" width="3.5" height="2" rx="1" />
      </g>
      <polygon points="32,24.5 36.5,38 27.5,38" fill="#C9A227" />
      <polygon points="32,51.5 36.5,38 27.5,38" fill="#007A55" />
      <circle cx="32" cy="38" r="3" fill="#004D38" />
      <circle cx="32" cy="38" r="1.3" fill="#E8F7F1" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="text-xl tracking-tight">
        <span className="font-extrabold text-primary-strong">Goat</span>
        <span className="font-semibold text-primary">Compass</span>
      </span>
    </span>
  );
}
