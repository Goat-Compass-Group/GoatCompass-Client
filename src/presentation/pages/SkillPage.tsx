import { ArrowRight, Award, Briefcase, GitBranch, Hourglass, Tags, TriangleAlert, Zap } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ROADMAP_WEEKS, useSkill, type Ref } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { LevelMeter } from '@/presentation/components/LevelMeter';
import { PageHeader } from '@/presentation/components/PageHeader';
import { DetailSkeleton, EmptyState, ErrorState, NotFound, Section } from '@/presentation/components/PageState';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { CREDENTIAL_KIND_LABEL, SKILL_KIND_LABEL, durationLabel } from '@/presentation/labels';

export function SkillPage() {
  const { code = '' } = useParams();
  const skill = useSkill(code);

  if (skill.isPending) return <DetailSkeleton label="Đang tải kỹ năng" />;
  if (skill.isError) {
    return <div className="page-container page-block"><ErrorState error={skill.error} onRetry={() => skill.refetch()} compact /></div>;
  }
  if (!skill.data) return <NotFound title="Không tìm thấy kỹ năng">Kỹ năng này không tồn tại.</NotFound>;

  const s = skill.data;
  const hasRelations = s.broader.length + s.narrower.length + s.related.length + s.prerequisites.length + s.prerequisiteFor.length > 0;

  return (
    <div className="page-container page-block">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Kỹ năng', to: '/skills' }, { label: s.nameVi }]}
        title={s.nameVi}
        aside={
          <>
            <KindBadge kind={s.kind} />
            <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
            <span className="t-caption text-body">{s.nameEn}</span>
          </>
        }
        description={s.descriptionVi}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          {s.deprecated && (
            <div role="note" className="mb-8 flex gap-3 rounded-[16px] bg-warning-soft p-5 text-[14px] text-warning">
              <TriangleAlert className="h-5 w-5 flex-none" aria-hidden="true" />
              <p className="m-0">
                <strong>Kỹ năng này đã ngừng dùng.</strong>
                {s.replacedBy && (
                  <>
                    {' '}Thay bằng{' '}
                    <Link to={`/skills/${s.replacedBy.code}`} className="font-extrabold text-warning underline">
                      {s.replacedBy.nameVi}
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
          )}

          <Section title="Nghề cần kỹ năng này" count={s.occupations.length} icon={<Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />}>
            {s.occupations.length === 0 ? (
              <EmptyState title="Chưa có nghề nào" icon={<Briefcase aria-hidden="true" />}>
                Chưa có nghề nào đang công bố dùng kỹ năng này.
              </EmptyState>
            ) : (
              <ul className="card goat-stagger m-0 list-none overflow-hidden p-0">
                {s.occupations.map((o) => (
                  <li key={o.code} className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-3 last:border-b-0 hover:bg-surface-subtle">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Link to={`/occupations/${o.code}`} className="truncate font-extrabold text-ink no-underline hover:text-primary">
                        {o.nameVi}
                      </Link>
                      <Badge tone={o.essential ? 'primary' : 'neutral'}>{o.essential ? 'Thiết yếu' : 'Cộng điểm'}</Badge>
                    </span>
                    <LevelMeter level={o.level} />
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {hasRelations && (
            <Section title="Liên quan" icon={<GitBranch className="h-5 w-5 text-primary" aria-hidden="true" />}>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4">
                <RefGroup title="Thuộc nhóm" hint="Có kỹ năng này là có một phần nhóm rộng hơn" items={s.broader} />
                <RefGroup title="Gồm các kỹ năng" items={s.narrower} />
                <RefGroup title="Nên học trước" items={s.prerequisites} />
                <RefGroup title="Là nền tảng cho" items={s.prerequisiteFor} />
                {s.related.length > 0 && (
                  <div className="card card-pad">
                    <h3 className="t-heading-sm m-0 text-ink">Kỹ năng gần giống</h3>
                    <p className="t-caption mt-1 mb-0 text-body">Biết kỹ năng này thì chuyển sang kỹ năng kia nhanh hơn</p>
                    <ul className="m-0 mt-3 grid list-none gap-1 p-0">
                      {s.related.map((r) => (
                        <li key={r.code} className="flex min-h-[40px] items-center justify-between gap-3 text-[14px]">
                          <Link to={`/skills/${r.code}`} className="truncate font-bold text-ink no-underline hover:text-primary">
                            {r.nameVi}
                          </Link>
                          <span className="t-caption flex-none tabular-nums text-body">chuyển đổi ~{Math.round(r.weight * 100)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Section>
          )}

          {s.credentials.length > 0 && (
            <Section title="Chứng chỉ chứng minh kỹ năng này" count={s.credentials.length} icon={<Award className="h-5 w-5 text-primary" aria-hidden="true" />}>
              <ul className="card m-0 list-none overflow-hidden p-0">
                {s.credentials.map((c) => (
                  <li key={c.code} className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-3 last:border-b-0">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="truncate font-extrabold text-ink">{c.nameVi}</span>
                      <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
                    </span>
                    <LevelMeter level={c.level} />
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        {/* Cột bên dính khi cuộn: học bao lâu, cách gọi trong JD. */}
        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Tóm tắt kỹ năng">
          <div className="card-featured p-6">
            <span className="text-[12px] font-extrabold uppercase tracking-[.12em] text-accent-bright">Học bao lâu?</span>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-[12px] bg-white/10">
                {s.fitsRoadmap ? <Zap className="h-6 w-6 text-accent-bright" aria-hidden="true" /> : <Hourglass className="h-6 w-6 text-gold" aria-hidden="true" />}
              </span>
              <span>
                <strong className="block text-[22px] font-black leading-tight">{s.fitsRoadmap ? 'Học nhanh' : 'Cần thời gian dài'}</strong>
                {s.weeksToWorking && (
                  <span className="text-[14px] font-bold text-white/75">{durationLabel(s.weeksToWorking)} tới mức “làm được việc”</span>
                )}
              </span>
            </div>
            <p className="mt-4 mb-0 text-[14px] text-white/80">
              {s.fitsRoadmap
                ? `Vừa lộ trình ${ROADMAP_WEEKS} tuần học bán thời gian.`
                : `Lộ trình ${ROADMAP_WEEKS} tuần chỉ gồm bước khởi đầu, phần còn lại là kế hoạch dài hạn.`}
            </p>
            <p className="mt-3 mb-0 t-caption text-white/60">Loại: {SKILL_KIND_LABEL[s.kind]}</p>
          </div>

          {s.aliases.length > 0 && (
            <div className="card card-pad">
              <h2 className="t-heading-sm m-0 mb-3 flex items-center gap-2 text-ink">
                <Tags className="h-[18px] w-[18px] text-primary" aria-hidden="true" /> Cách gọi trong JD / CV
              </h2>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {s.aliases.map((a) => (
                  <li key={`${a.lang}-${a.text}`}>
                    <Badge>
                      {a.text}
                      <span className="text-[11px] font-extrabold uppercase text-muted">{a.lang}</span>
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link to="/skills" className="btn btn-secondary">
            Tra cứu kỹ năng khác <ArrowRight aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

function RefGroup({ title, hint, items }: { title: string; hint?: string; items: Ref[] }) {
  if (items.length === 0) return null;
  return (
    <div className="card card-pad">
      <h3 className="t-heading-sm m-0 text-ink">{title}</h3>
      {hint && <p className="t-caption mt-1 mb-0 text-body">{hint}</p>}
      <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
        {items.map((r) => (
          <li key={r.code}>
            <Link to={`/skills/${r.code}`} className="chip h-9 text-[13px] no-underline">
              {r.nameVi}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
