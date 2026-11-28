import { BookOpenCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { NeedleIcon } from './Decor';

/** Khối "Gợi ý" / "Bước tiếp theo": nền vàng nhạt, vạch kim bắc bên trái (docs/COMPASS-DESIGN.md §6). */
export function Insight({ title = 'Gợi ý', children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="insight">
      <p className="insight__title">
        <NeedleIcon /> {title}
      </p>
      <div className="text-[15px] leading-relaxed text-ink-2">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Ghi nguồn dữ liệu: hệ thống không bịa kỹ năng, mọi thứ đến từ từ điển đã chuẩn hoá. */
export function SourceNote({ children = 'Nguồn: Từ điển kỹ năng GoatCompass, đối chiếu ESCO / O*NET' }: { children?: ReactNode }) {
  return (
    <span className="source-note">
      <BookOpenCheck aria-hidden="true" />
      {children}
    </span>
  );
}
