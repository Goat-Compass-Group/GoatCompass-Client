import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Đường dẫn" className="mb-4 text-[14px] text-body">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
        {items.map((item, i) => (
          <li key={item.label} className="flex min-w-0 items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 flex-none text-muted" aria-hidden="true" />}
            {item.to ? (
              <Link to={item.to} className="text-body no-underline transition-colors hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-semibold text-ink-2">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Nhận diện trang: đường dẫn → tiêu đề → một dòng mô tả (docs/COMPASS-DESIGN.md §7). */
export function PageHeader({ crumbs, title, description, meta, actions }: {
  crumbs?: Crumb[];
  title: string;
  description?: ReactNode;
  /** Dòng nhãn dưới tiêu đề (tên tiếng Anh, badge…). */
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-10">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 max-w-3xl">
          <h1 className="t-title">{title}</h1>
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
          {description && <p className="t-lead mt-3 mb-0">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}
