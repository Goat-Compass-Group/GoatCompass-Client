import { Compass, RotateCcw, SearchX, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/*
 * Trạng thái của một khối dữ liệu (GOAT-DESIGN.md §6 "Loading, empty & error states"):
 * đang tải → lỗi → trống/nội dung. Đang tải LUÔN là skeleton đúng hình nội dung sắp hiện, không dùng vòng xoay.
 */

function Bone({ className = '' }: { className?: string }) {
  return <span className={`skeleton ${className}`} />;
}

/** Lưới thẻ đang tải. */
export function CardsSkeleton({ count = 6, label = 'Đang tải danh sách' }: { count?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card card-pad grid gap-3" aria-hidden="true">
          <Bone className="h-5 w-3/5" />
          <Bone className="h-4 w-2/5" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-4/5" />
          <span className="mt-2 flex gap-2">
            <Bone className="h-6 w-20 rounded-[6px]" />
            <Bone className="h-6 w-24 rounded-[6px]" />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Hàng trong một thẻ đang tải (bảng, danh sách). */
export function RowsSkeleton({ count = 5, label = 'Đang tải' }: { count?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="card overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-h-[72px] items-center gap-4 border-b border-hairline px-5 last:border-b-0" aria-hidden="true">
          <span className="grid flex-1 gap-2">
            <Bone className="h-4 w-2/5" />
            <Bone className="h-3.5 w-1/4" />
          </span>
          <Bone className="h-6 w-24 rounded-[6px]" />
        </div>
      ))}
    </div>
  );
}

/** Trang chi tiết đang tải: tiêu đề + 2/3 nội dung + 1/3 cột bên. */
export function DetailSkeleton({ label = 'Đang tải' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="page-container page-block">
      <div aria-hidden="true" className="grid gap-3">
        <Bone className="h-4 w-48" />
        <Bone className="mt-2 h-11 w-2/3 max-w-xl" />
        <Bone className="h-5 w-1/2 max-w-md" />
      </div>
      <div aria-hidden="true" className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-4">
          <Bone className="h-64 rounded-[16px]" />
          <Bone className="h-48 rounded-[16px]" />
        </div>
        <Bone className="h-72 rounded-[16px]" />
      </div>
    </div>
  );
}

/** Lỗi tải: thẻ với icon wifi-off, thông điệp và nút "Thử lại". */
export function ErrorState({ error, onRetry, compact = false }: { error: unknown; onRetry?: () => void; compact?: boolean }) {
  const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi.';
  return (
    <div role="alert" className={`card state-card state-card--error ${compact ? '' : 'my-6'}`}>
      <span className="state-card__icon"><WifiOff aria-hidden="true" /></span>
      <h2 className="t-heading-md m-0">Chưa tải được dữ liệu</h2>
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-2">
          <RotateCcw aria-hidden="true" /> Thử lại
        </button>
      )}
    </div>
  );
}

/** Trống: icon primary, tiêu đề, một dòng giải thích, tối đa một hành động. */
export function EmptyState({ title, children, icon, action }: { title: string; children?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card state-card">
      <span className="state-card__icon">{icon ?? <SearchX aria-hidden="true" />}</span>
      <h2 className="t-heading-md m-0">{title}</h2>
      {children && <p>{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Không tìm thấy (đường dẫn sai, mục không công bố). */
export function NotFound({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="page-container page-block">
      <EmptyState
        title={title}
        icon={<Compass aria-hidden="true" />}
        action={<Link to="/" className="btn btn-primary">Về trang chủ</Link>}
      >
        {children}
      </EmptyState>
    </div>
  );
}

/** Khối nội dung trong trang: tiêu đề heading-lg + số lượng, kèm hành động bên phải nếu có. */
export function Section({ title, icon, children, count, action, id }: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  count?: number;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="mt-10 first:mt-0" aria-label={title}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="t-heading-lg m-0 flex items-center gap-2.5 text-ink">
          {icon}
          {title}
          {count !== undefined && <span className="t-caption text-body">({count})</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
