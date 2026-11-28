/** Huy hiệu GoatCompass cỡ nhỏ (design/logo/goatcompass-mark.png). */
export function LogoMark({ className = 'h-9 w-auto' }: { className?: string }) {
  return <img src="/goatcompass-mark.png" width={79} height={96} alt="" aria-hidden="true" className={`object-contain ${className}`} />;
}

/** Huy hiệu + chữ "GoatCompass" bằng Be Vietnam Pro đậm. */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`logo-word whitespace-nowrap text-[20px] font-bold leading-none tracking-[-0.03em] ${onDark ? 'text-white' : 'text-ink'}`}>
        Goat<span className={onDark ? 'text-north' : 'text-primary'}>Compass</span>
      </span>
    </span>
  );
}
