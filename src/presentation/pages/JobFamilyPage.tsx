import { ArrowRight, Briefcase, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useJobFamily } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Insight } from '@/presentation/components/Insight';
import { PageHeader } from '@/presentation/components/PageHeader';
import { CardsSkeleton, EmptyState, ErrorState, NotFound } from '@/presentation/components/PageState';

export function JobFamilyPage() {
  const { code = '' } = useParams();
  const family = useJobFamily(code);

  if (family.isPending) {
    return (
      <div className="container page">
        <div aria-hidden="true" className="mb-10 grid gap-3">
          <span className="skeleton h-4 w-40" /><span className="skeleton h-11 w-72" /><span className="skeleton h-5 w-1/2 max-w-md" />
        </div>
        <CardsSkeleton count={6} label="Đang tải lĩnh vực" />
      </div>
    );
  }
  if (family.isError) return <div className="container page"><ErrorState error={family.error} onRetry={() => family.refetch()} /></div>;
  if (!family.data) return <NotFound title="Không tìm thấy lĩnh vực">Lĩnh vực này không tồn tại hoặc chưa được công bố.</NotFound>;

  const f = family.data;
  const regulated = f.occupations.filter((o) => o.regulated).length;

  return (
    <div className="container page">
      <PageHeader
        crumbs={[{ label: 'Khám phá nghề', to: '/job-families' }, { label: f.nameVi }]}
        title={f.nameVi}
        description={f.descriptionVi}
        meta={
          <>
            <Badge tone="primary" icon={<Briefcase aria-hidden="true" />}>{f.occupations.length} nghề</Badge>
            {regulated > 0 && <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>{regulated} nghề cần giấy phép</Badge>}
          </>
        }
      />

      <div className="mb-8 max-w-2xl">
        <Insight title="Chưa biết chọn nghề nào?">
          Mở một nghề, chọn mức của bạn ở vài kỹ năng thiết yếu: mức sẵn sàng hiện ngay. Đánh giá được lưu lại, nên nghề khác dùng chung
          kỹ năng sẽ tự tính theo.
        </Insight>
      </div>

      {f.occupations.length === 0 ? (
        <EmptyState title="Chưa có nghề nào" icon={<Briefcase aria-hidden="true" />}>Các nghề của lĩnh vực này đang được xây dựng.</EmptyState>
      ) : (
        <ul className="c-stagger m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4 p-0">
          {f.occupations.map((o) => (
            <li key={o.code}>
              <Link to={`/occupations/${o.code}`} className="card card-pad card-link group flex h-full flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="t-heading-md m-0 line-clamp-2 text-ink group-hover:text-primary">{o.nameVi}</h2>
                  {o.regulated && <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>Giấy phép</Badge>}
                </div>
                <p className="m-0 truncate text-[14px] text-body">{o.nameEn}</p>
                {o.descriptionVi && <p className="m-0 line-clamp-3 text-[15px] text-ink-2">{o.descriptionVi}</p>}
                <span className="mt-auto flex items-center justify-between gap-3 pt-3 text-[14px] text-body">
                  <span>
                    <b className="t-num text-ink">{o.essentialSkillCount}</b> thiết yếu · <b className="t-num text-ink">{o.optionalSkillCount}</b> cộng điểm
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Tự đánh giá <ArrowRight className="h-4 w-4 transition-[translate] duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
