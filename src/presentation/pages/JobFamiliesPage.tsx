import { ArrowRight, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useJobFamilies } from '@/application/taxonomy';
import { CardsSkeleton, EmptyState, ErrorState } from '@/presentation/components/PageState';
import { PageHeader } from '@/presentation/components/PageHeader';

export function JobFamiliesPage() {
  const families = useJobFamilies();

  return (
    <div className="page-container page-block">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Lĩnh vực' }]}
        title="Lĩnh vực"
        description="Chọn lĩnh vực để xem các nghề, kỹ năng từng nghề cần và chứng chỉ liên quan."
      />

      {families.isPending ? (
        <CardsSkeleton count={6} label="Đang tải lĩnh vực" />
      ) : families.isError ? (
        <ErrorState error={families.error} onRetry={() => families.refetch()} compact />
      ) : families.data.length === 0 ? (
        <EmptyState title="Chưa có lĩnh vực nào" icon={<Briefcase aria-hidden="true" />}>
          Lĩnh vực mới sẽ hiện ở đây khi dữ liệu được công bố.
        </EmptyState>
      ) : (
        <ul className="goat-stagger m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 p-0">
          {families.data.map((f) => (
            <li key={f.code}>
              <Link to={`/job-families/${f.code}`} className="card card-pad card-interactive group flex h-full flex-col gap-1.5">
                <span className="t-kicker">{f.nameEn}</span>
                <h2 className="t-heading-md m-0 text-ink group-hover:text-primary">{f.nameVi}</h2>
                {f.descriptionVi && <p className="m-0 line-clamp-3 text-[14px] text-body">{f.descriptionVi}</p>}
                <span className="mt-auto flex items-center justify-between border-t border-hairline pt-4 text-[14px] font-extrabold text-primary">
                  <span className="t-numeric">{f.occupationCount} nghề</span>
                  <ArrowRight className="h-[18px] w-[18px] transition-[translate] duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
