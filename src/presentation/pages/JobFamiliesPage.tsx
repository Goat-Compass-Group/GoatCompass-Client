import { ArrowRight, Briefcase, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOccupationIndex, useJobFamilies } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { PageHeader } from '@/presentation/components/PageHeader';
import { CardsSkeleton, EmptyState, ErrorState } from '@/presentation/components/PageState';

/** Khám phá nghề: mỗi lĩnh vực một khối, liệt kê luôn các nghề để chọn nhanh. */
export function JobFamiliesPage() {
  const families = useJobFamilies();
  const occupations = useOccupationIndex();

  return (
    <div className="container page">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Khám phá nghề' }]}
        title="Khám phá nghề"
        description="Chọn nghề bạn quan tâm để xem kỹ năng cần có, tự đánh giá và biết nên học gì trước."
      />

      {families.isPending ? (
        <CardsSkeleton count={2} min={420} label="Đang tải lĩnh vực" />
      ) : families.isError ? (
        <ErrorState error={families.error} onRetry={() => families.refetch()} />
      ) : families.data.length === 0 ? (
        <EmptyState title="Chưa có lĩnh vực nào" icon={<Briefcase aria-hidden="true" />}>Lĩnh vực mới sẽ hiện ở đây khi dữ liệu được công bố.</EmptyState>
      ) : (
        <div className="c-stagger grid gap-6">
          {families.data.map((f) => {
            const jobs = occupations.data.filter((o) => o.familyCode === f.code);
            return (
              <section key={f.code} className="card overflow-hidden" aria-labelledby={`family-${f.code}`}>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line p-6">
                  <div className="max-w-2xl">
                    <h2 id={`family-${f.code}`} className="m-0 text-[28px] font-bold tracking-[-0.03em] leading-tight text-ink">{f.nameVi}</h2>
                    {f.descriptionVi && <p className="mt-2 mb-0 text-[15px] text-body">{f.descriptionVi}</p>}
                  </div>
                  <Link to={`/job-families/${f.code}`} className="btn btn-ghost">
                    {f.occupationCount} nghề <ArrowRight aria-hidden="true" />
                  </Link>
                </div>
                {occupations.isPending && jobs.length === 0 ? (
                  <div className="grid gap-2 p-6" aria-hidden="true">
                    <span className="skeleton h-5 w-1/2" /><span className="skeleton h-5 w-2/5" /><span className="skeleton h-5 w-3/5" />
                  </div>
                ) : (
                  <ul className="m-0 grid list-none p-0 sm:grid-cols-2">
                    {jobs.map((o) => (
                      <li key={o.code} className="border-b border-line sm:odd:border-r">
                        <Link to={`/occupations/${o.code}`} className="group flex min-h-[64px] items-center justify-between gap-3 px-6 py-3 text-inherit no-underline hover:bg-surface-subtle">
                          <span className="min-w-0">
                            <span className="block truncate text-[16px] font-semibold text-ink group-hover:text-primary">{o.nameVi}</span>
                            <span className="block text-[13px] text-body">{o.essentialSkillCount} kỹ năng thiết yếu</span>
                          </span>
                          {o.regulated ? <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>Giấy phép</Badge> : <ArrowRight className="h-[18px] w-[18px] flex-none text-muted group-hover:text-primary" aria-hidden="true" />}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
