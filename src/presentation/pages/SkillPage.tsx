import { Award, Briefcase, GitBranch, Hourglass, Tags, TriangleAlert, Zap } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ROADMAP_WEEKS, useSkill, type Ref } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Breadcrumbs } from '@/presentation/components/Breadcrumbs';
import { LevelMeter } from '@/presentation/components/LevelMeter';
import { ErrorState, Loading, NotFound, Section } from '@/presentation/components/PageState';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { CREDENTIAL_KIND_LABEL, durationLabel } from '@/presentation/labels';

export function SkillPage() {
  const { code = '' } = useParams();
  const skill = useSkill(code);

  if (skill.isPending) return <Loading />;
  if (skill.isError) return <ErrorState error={skill.error} onRetry={() => skill.refetch()} />;
  if (!skill.data) return <NotFound title="Không tìm thấy kỹ năng">Kỹ năng này không tồn tại.</NotFound>;

  const s = skill.data;
  const hasRelations =
    s.broader.length + s.narrower.length + s.related.length + s.prerequisites.length + s.prerequisiteFor.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: 'Trang chủ', to: '/' }, { label: 'Kỹ năng', to: '/skills' }, { label: s.nameVi }]} />
      <div className="flex flex-wrap gap-2">
        <KindBadge kind={s.kind} />
        <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
      </div>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">{s.nameVi}</h1>
      <p className="text-slate-500">{s.nameEn}</p>
      {s.descriptionVi && <p className="mt-3 max-w-3xl text-slate-700">{s.descriptionVi}</p>}

      {s.deprecated && (
        <div role="note" className="mt-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            Kỹ năng này đã ngừng dùng.
            {s.replacedBy && (
              <>
                {' '}Thay bằng{' '}
                <Link to={`/skills/${s.replacedBy.code}`} className="font-semibold underline">
                  {s.replacedBy.nameVi}
                </Link>
                .
              </>
            )}
          </p>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        {s.fitsRoadmap ? (
          <p className="flex gap-3 text-sm text-slate-700">
            <Zap className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong>Học nhanh.</strong> Đạt mức “làm được việc” trong khoảng {s.weeksToWorking ?? ROADMAP_WEEKS} tuần học bán thời gian,
              vừa với lộ trình {ROADMAP_WEEKS} tuần.
            </span>
          </p>
        ) : (
          <p className="flex gap-3 text-sm text-slate-700">
            <Hourglass className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <span>
              <strong>Cần thời gian dài.</strong>{' '}
              {s.weeksToWorking ? `Ước tính ${durationLabel(s.weeksToWorking)} để đạt mức “làm được việc”. ` : ''}
              Lộ trình {ROADMAP_WEEKS} tuần chỉ gồm bước khởi đầu, phần còn lại là kế hoạch dài hạn.
            </span>
          </p>
        )}
      </div>

      {s.aliases.length > 0 && (
        <Section title="Cách gọi thường gặp trong JD / CV" icon={<Tags className="h-5 w-5 text-primary" aria-hidden="true" />}>
          <ul className="flex flex-wrap gap-2">
            {s.aliases.map((a) => (
              <li key={`${a.lang}-${a.text}`} className="rounded-full bg-white px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200">
                {a.text}
                <span className="ml-1.5 text-xs uppercase text-slate-400">{a.lang}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {hasRelations && (
        <Section title="Liên quan" icon={<GitBranch className="h-5 w-5 text-primary" aria-hidden="true" />}>
          <div className="grid gap-4 md:grid-cols-2">
            <RefGroup title="Thuộc nhóm" hint="Có kỹ năng này là có một phần nhóm rộng hơn" items={s.broader} />
            <RefGroup title="Gồm các kỹ năng" items={s.narrower} />
            <RefGroup title="Nên học trước" items={s.prerequisites} />
            <RefGroup title="Là nền tảng cho" items={s.prerequisiteFor} />
            {s.related.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-semibold text-slate-900">Kỹ năng gần giống</h3>
                <p className="text-xs text-slate-500">Biết kỹ năng này thì chuyển sang kỹ năng kia nhanh hơn</p>
                <ul className="mt-3 space-y-2">
                  {s.related.map((r) => (
                    <li key={r.code} className="flex items-center justify-between gap-3 text-sm">
                      <Link to={`/skills/${r.code}`} className="text-slate-800 hover:text-primary hover:underline">
                        {r.nameVi}
                      </Link>
                      <span className="text-xs text-slate-500">chuyển đổi ~{Math.round(r.weight * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      <Section title="Nghề cần kỹ năng này" count={s.occupations.length} icon={<Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />}>
        {s.occupations.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có nghề nào đang công bố dùng kỹ năng này.</p>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {s.occupations.map((o) => (
              <li key={o.code} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2">
                  <Link to={`/occupations/${o.code}`} className="font-medium text-slate-900 hover:text-primary hover:underline">
                    {o.nameVi}
                  </Link>
                  <Badge tone={o.essential ? 'primary' : 'neutral'}>{o.essential ? 'Thiết yếu' : 'Tuỳ chọn'}</Badge>
                </span>
                <LevelMeter level={o.level} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {s.credentials.length > 0 && (
        <Section title="Chứng chỉ chứng minh kỹ năng này" count={s.credentials.length} icon={<Award className="h-5 w-5 text-primary" aria-hidden="true" />}>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {s.credentials.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{c.nameVi}</span>
                  <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
                </span>
                <LevelMeter level={c.level} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function RefGroup({ title, hint, items }: { title: string; hint?: string; items: Ref[] }) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((r) => (
          <li key={r.code}>
            <Link to={`/skills/${r.code}`} className="inline-block rounded-full bg-primary-light px-3 py-1 text-sm text-primary-strong hover:bg-primary hover:text-white">
              {r.nameVi}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
