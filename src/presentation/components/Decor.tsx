import { useMemo } from 'react';

/** Một vòng đồng mức gợn sóng quanh tâm (cx, cy); tham số cố định nên hình giống nhau mọi lần vẽ. */
function ring(cx: number, cy: number, radius: number, seed: number): string {
  const points: string[] = [];
  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = radius * (1 + 0.07 * Math.sin(3 * t + seed) + 0.04 * Math.sin(5 * t + seed * 1.7) + 0.025 * Math.sin(9 * t + seed * 0.6));
    points.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t) * 0.82).toFixed(1)}`);
  }
  return `M${points.join('L')}Z`;
}

/**
 * Hoạ tiết đường đồng mức (bản đồ địa hình): hình ảnh nhận diện duy nhất của Compass Design, gợi "bản đồ nghề nghiệp".
 * Dùng ở hero và trang đăng nhập, luôn mờ, chỉ để trang trí.
 */
export function ContourBackdrop({ className = '', rings = 14 }: { className?: string; rings?: number }) {
  const paths = useMemo(() => {
    const list: string[] = [];
    for (let i = 0; i < rings; i++) list.push(ring(620, 330, 40 + i * 34, i * 0.55));
    for (let i = 0; i < Math.round(rings * 0.6); i++) list.push(ring(90, 620, 30 + i * 30, 2 + i * 0.45));
    return list;
  }, [rings]);

  return (
    <svg className={className} viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {paths.map((d, i) => (
          <path key={i} d={d} opacity={i % 4 === 0 ? 0.9 : 0.45} />
        ))}
      </g>
    </svg>
  );
}

/** Kim la bàn nhỏ (vàng = bắc, xanh = nam): biểu tượng của "Gợi ý" và "Bước tiếp theo". */
export function NeedleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 4.5 15 12h-6z" fill="var(--north)" />
      <path d="M12 19.5 9 12h6z" fill="currentColor" />
    </svg>
  );
}
