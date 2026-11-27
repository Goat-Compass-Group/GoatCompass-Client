import { ArrowRight, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useJobFamily } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Breadcrumbs } from '@/presentation/components/Breadcrumbs';
import { ErrorState, Loading, NotFound } from '@/presentation/components/PageState';

export function JobFamilyPage() {
  const { code = '' } = useParams();
  const family = useJobFamily(code);

  if (family.isPending) return <Loading />;
  if (family.isError) return <ErrorState error={family.error} onRetry={() => family.refetch()} />;
  if (!family.data) return <NotFound title="Không tìm thấy lĩnh vực">Lĩnh vực này không tồn tại hoặc chưa được công bố.</NotFound>;

  const f = family.data;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: 'Trang chủ', to: '/' }, { label: f.nameVi }]} />
      <h1 className="text-3xl font-bold text-slate-900">{f.nameVi}</h1>
      {f.descriptionVi && <p className="mt-2 max-w-3xl text-slate-600">{f.descriptionVi}</p>}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f.occupations.map((o) => (
          <li key={o.code}>
            <Link
              to={`/occupations/${o.code}`}
              className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900 group-hover:text-primary">{o.nameVi}</h2>
                {o.regulated && (
                  <Badge tone="danger" icon={<ShieldAlert className="h-3 w-3" />}>
                    Cần giấy phép
                  </Badge>
                )}
              </div>
              <p className="text-sm text-slate-500">{o.nameEn}</p>
              {o.descriptionVi && <p className="mt-3 line-clamp-3 flex-1 text-sm text-slate-600">{o.descriptionVi}</p>}
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-slate-500">
                  {o.essentialSkillCount} kỹ năng thiết yếu · {o.optionalSkillCount} tuỳ chọn
                </span>
                <ArrowRight className="h-4 w-4 text-primary transition group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
