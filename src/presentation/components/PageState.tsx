import { LoaderCircle, RotateCcw, SearchX, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Loading({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-24 text-slate-500">
      <LoaderCircle className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi.';
  return (
    <div role="alert" className="mx-auto max-w-md py-20 text-center">
      <TriangleAlert className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold text-slate-800">Không tải được dữ liệu</h2>
      <p className="mt-1 text-sm text-slate-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Thử lại
        </button>
      )}
    </div>
  );
}

export function NotFound({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <SearchX className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
      <h1 className="mt-3 text-xl font-semibold text-slate-800">{title}</h1>
      {children && <p className="mt-1 text-sm text-slate-600">{children}</p>}
      <Link to="/" className="mt-5 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
        Về trang chủ
      </Link>
    </div>
  );
}

export function Section({ title, icon, children, count }: { title: string; icon?: ReactNode; children: ReactNode; count?: number }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
        {icon}
        {title}
        {count !== undefined && <span className="text-sm font-normal text-slate-500">({count})</span>}
      </h2>
      {children}
    </section>
  );
}
