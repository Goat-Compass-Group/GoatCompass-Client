import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Đường dẫn" className="t-caption mb-3 text-body">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
        {items.map((item, i) => (
          <li key={item.label} className="flex min-w-0 items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 flex-none text-muted" aria-hidden="true" />}
            {item.to ? (
              <Link to={item.to} className="text-body no-underline transition-colors hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-bold text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Nhận diện trang (GOAT-DESIGN.md §7 "page rhythm"): đường dẫn → tiêu đề page-title (nghiêng, in hoa, 900)
 * + một dòng mô tả. Không đặt kicker phía trên H1.
 */
export function PageHeader({ crumbs, title, description, aside, actions }: {
  crumbs?: Crumb[];
  title: string;
  description?: ReactNode;
  /** Dòng phụ ngay dưới tiêu đề (tên tiếng Anh, badge...). */
  aside?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-4xl">
          <h1 className="t-page-title">{title}</h1>
          {aside && <div className="mt-3 flex flex-wrap items-center gap-2">{aside}</div>}
          {description && <p className="mt-3 mb-0 max-w-3xl text-[16px] text-body [text-wrap:balance]">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}
