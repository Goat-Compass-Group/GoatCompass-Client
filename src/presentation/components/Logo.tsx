/** Huy hiệu GoatCompass cỡ nhỏ (design/logo/goatcompass-mark.png, cao 96px). Mặc định cao 40px, rộng theo tỉ lệ. */
export function LogoMark({ className = 'h-10 w-auto' }: { className?: string }) {
  return <img src="/goatcompass-mark.png" width={79} height={96} alt="" aria-hidden="true" className={`object-contain ${className}`} />;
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
