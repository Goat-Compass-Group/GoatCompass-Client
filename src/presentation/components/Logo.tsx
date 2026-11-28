/** Huy hiệu GoatCompass cỡ nhỏ (design/logo/goatcompass-mark.png, cao 96px). Mặc định cao 36px, rộng theo tỉ lệ. */
export function LogoMark({ className = 'h-9 w-auto' }: { className?: string }) {
  return <img src="/goatcompass-mark.png" width={79} height={96} alt="" aria-hidden="true" className={`object-contain ${className}`} />;
}

/** Huy hiệu + chữ "GOAT COMPASS" nghiêng in hoa (như "GOAT SPORTS" của GoatSports). */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`logo-word whitespace-nowrap text-[18px] font-black uppercase italic leading-none tracking-[-0.03em] ${onDark ? 'text-white' : 'text-ink'}`}>
        Goat <span className={onDark ? 'text-accent-bright' : 'text-primary'}>Compass</span>
      </span>
    </span>
  );
}
