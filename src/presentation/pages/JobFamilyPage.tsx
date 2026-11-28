import { ArrowRight, Briefcase, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useJobFamily } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { PageHeader } from '@/presentation/components/PageHeader';
import { CardsSkeleton, EmptyState, ErrorState, NotFound } from '@/presentation/components/PageState';

export function JobFamilyPage() {
  const { code = '' } = useParams();
  const family = useJobFamily(code);

  if (family.isPending) {
    return (
      <div className="page-container page-block">
        <div aria-hidden="true" className="mb-8 grid gap-3">
          <span className="skeleton h-4 w-40" />
          <span className="skeleton h-11 w-72" />
          <span className="skeleton h-5 w-1/2 max-w-md" />
        </div>
        <CardsSkeleton count={6} label="Đang tải lĩnh vực" />
      </div>
    );
  }
  if (family.isError) {
    return <div className="page-container page-block"><ErrorState error={family.error} onRetry={() => family.refetch()} compact /></div>;
  }
  if (!family.data) return <NotFound title="Không tìm thấy lĩnh vực">Lĩnh vực này không tồn tại hoặc chưa được công bố.</NotFound>;

  const f = family.data;
  const regulated = f.occupations.filter((o) => o.regulated).length;

  return (
    <div className="page-container page-block">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Lĩnh vực', to: '/job-families' }, { label: f.nameVi }]}
        title={f.nameVi}
        description={f.descriptionVi}
        aside={
          <>
            <Badge tone="primary" icon={<Briefcase aria-hidden="true" />}>{f.occupations.length} nghề</Badge>
            {regulated > 0 && <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>{regulated} nghề cần giấy phép</Badge>}
          </>
        }
      />

      {f.occupations.length === 0 ? (
        <EmptyState title="Chưa có nghề nào" icon={<Briefcase aria-hidden="true" />}>
          Các nghề của lĩnh vực này đang được xây dựng.
        </EmptyState>
      ) : (
        <ul className="goat-stagger m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 p-0">
          {f.occupations.map((o) => (
            <li key={o.code}>
              <Link to={`/occupations/${o.code}`} className="card card-pad card-interactive group flex h-full flex-col gap-1.5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="t-heading-sm m-0 line-clamp-2 text-ink group-hover:text-primary">{o.nameVi}</h2>
                  {o.regulated && <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>Giấy phép</Badge>}
                </div>
                <p className="t-caption m-0 truncate text-body">{o.nameEn}</p>
                {o.descriptionVi && <p className="mt-2 mb-0 line-clamp-3 text-[14px] text-body">{o.descriptionVi}</p>}
                <span className="mt-auto flex items-center justify-between gap-3 border-t border-hairline pt-4 text-[13px] font-bold text-body">
                  <span className="truncate">
                    <b className="t-numeric text-ink">{o.essentialSkillCount}</b> thiết yếu · <b className="t-numeric text-ink">{o.optionalSkillCount}</b> tuỳ chọn
                  </span>
                  <ArrowRight className="h-[18px] w-[18px] flex-none text-primary transition-[translate] duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
