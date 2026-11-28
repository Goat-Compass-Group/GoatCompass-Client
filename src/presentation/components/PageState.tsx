import { Compass, RotateCcw, SearchX, WifiOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/*
 * Trạng thái của một khối dữ liệu: đang tải → lỗi → trống/nội dung. Đang tải luôn là skeleton đúng hình nội dung.
 */

function Bone({ className = '' }: { className?: string }) {
  return <span className={`skeleton ${className}`} />;
}

export function CardsSkeleton({ count = 6, label = 'Đang tải danh sách', min = 300 }: { count?: number; label?: string; min?: number }) {
  return (
    <div role="status" aria-label={label} className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))` }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card card-pad grid gap-3" aria-hidden="true">
          <Bone className="h-5 w-3/5" />
          <Bone className="h-4 w-2/5" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}

export function RowsSkeleton({ count = 6, label = 'Đang tải' }: { count?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="card overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-h-[68px] items-center gap-4 border-b border-line px-5 last:border-b-0" aria-hidden="true">
          <span className="grid flex-1 gap-2">
            <Bone className="h-4 w-2/5" />
            <Bone className="h-3.5 w-1/4" />
          </span>
          <Bone className="h-6 w-28" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton({ label = 'Đang tải' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="container page">
      <div aria-hidden="true" className="grid gap-3">
        <Bone className="h-4 w-48" />
        <Bone className="mt-2 h-11 w-2/3 max-w-xl" />
        <Bone className="h-5 w-1/2 max-w-md" />
      </div>
      <div aria-hidden="true" className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-4">
          <Bone className="h-72 rounded-[20px]" />
          <Bone className="h-48 rounded-[20px]" />
        </div>
        <Bone className="h-80 rounded-[20px]" />
      </div>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi.';
  return (
    <div role="alert" className="card state state--error">
      <span className="state__icon"><WifiOff aria-hidden="true" /></span>
      <h2 className="t-heading-md m-0">Chưa tải được dữ liệu</h2>
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-3">
          <RotateCcw aria-hidden="true" /> Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, icon, action }: { title: string; children?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card state">
      <span className="state__icon">{icon ?? <SearchX aria-hidden="true" />}</span>
      <h2 className="t-heading-md m-0">{title}</h2>
      {children && <p>{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function NotFound({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="container page">
      <EmptyState title={title} icon={<Compass aria-hidden="true" />} action={<Link to="/" className="btn btn-primary">Về trang chủ</Link>}>
        {children}
      </EmptyState>
    </div>
  );
}

/** Khối trong trang: tiêu đề heading-lg + số lượng + mô tả ngắn, hành động bên phải nếu có. */
export function Section({ title, children, count, description, action, id }: {
  title: string;
  children: ReactNode;
  count?: number;
  description?: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-24 first:mt-0" aria-label={title}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="t-heading-lg m-0 text-ink">
            {title}
            {count !== undefined && <span className="ml-2 text-[15px] font-semibold text-body tabular-nums">{count}</span>}
          </h2>
          {description && <p className="mt-1 mb-0 text-[15px] text-body">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
