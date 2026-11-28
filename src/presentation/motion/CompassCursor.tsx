import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a, button, [role="button"], [role="switch"], [role="menuitem"], label, select, summary';
const TEXT_FIELD =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

/**
 * Con trỏ la bàn (thay con trỏ quả bóng của GoatSports cho đúng chủ đề định hướng nghề nghiệp):
 * la bàn bám sát chuột, kim xoay mượt về hướng đang di chuyển. Rê vào link/nút: nhỏ lại. Rê vào ô nhập chữ: ẩn,
 * dùng con trỏ gõ chữ của hệ thống. Chỉ bật với chuột (pointer: fine) và khi không bật giảm chuyển động.
 * Giống hệt ở client và auth.
 */
export function CompassCursor() {
  const ball = useRef<HTMLDivElement>(null);
  const needle = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ball.current;
    const arrow = needle.current;
    if (!el || !arrow) return;
    const html = document.documentElement;
    html.classList.add('goat-cursor');

    const pointer = { x: -100, y: -100 };
    let heading = 0; // độ, 0 = hướng bắc (lên)
    let target = 0;
    let visible = false;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      // Chỉ đổi hướng khi di đủ xa để kim không rung theo từng pixel.
      if (visible && dx * dx + dy * dy > 9) target = (Math.atan2(dx, -dy) * 180) / Math.PI;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!visible) {
        visible = true;
        html.classList.add('goat-cursor-visible');
      }
      const node = event.target as Element | null;
      html.classList.toggle('goat-cursor-text', !!node?.closest?.(TEXT_FIELD));
      html.classList.toggle('goat-cursor-hover', !!node?.closest?.(INTERACTIVE));
    };
    const onLeave = () => {
      visible = false;
      html.classList.remove('goat-cursor-visible');
    };
    const onDown = () => html.classList.add('goat-cursor-down');
    const onUp = () => html.classList.remove('goat-cursor-down');

    const loop = () => {
      // Xoay theo đường ngắn nhất, dịu dần như kim la bàn thật.
      const delta = ((target - heading + 540) % 360) - 180;
      heading += delta * 0.18;
      el.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      arrow.style.transform = `rotate(${heading}deg)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    html.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      html.removeEventListener('pointerleave', onLeave);
      html.classList.remove('goat-cursor', 'goat-cursor-visible', 'goat-cursor-hover', 'goat-cursor-text', 'goat-cursor-down');
    };
  }, []);

  return (
    <div className="goat-cursor-host" aria-hidden="true">
      <div ref={ball} className="goat-cursor-ball">
        <svg viewBox="-50 -50 100 100" width="26" height="26">
          <circle r="46" fill="#07192d" />
          <circle r="46" fill="none" stroke="#c9a227" strokeWidth="6" />
          <g fill="#c9a227">
            <circle cy="-36" r="3.5" />
            <circle cx="36" r="3.5" />
            <circle cy="36" r="3.5" />
            <circle cx="-36" r="3.5" />
          </g>
          <g ref={needle} style={{ transformOrigin: '0 0' }}>
            <polygon points="0,-34 9,0 -9,0" fill="#f2c94c" />
            <polygon points="0,34 9,0 -9,0" fill="#18c38a" />
          </g>
          <circle r="5" fill="#e8f7f1" />
        </svg>
      </div>
    </div>
  );
}
