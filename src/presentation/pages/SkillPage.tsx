import { ArrowRight, Award, Hourglass, TriangleAlert, Zap } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useSelfLevels, useSetSelfLevel } from '@/application/assessment';
import { PROFICIENCY_LEVELS, ROADMAP_WEEKS, useSkill, type Ref } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Insight, SourceNote } from '@/presentation/components/Insight';
import { LevelTrack, SelfLevelPicker } from '@/presentation/components/Level';
import { PageHeader } from '@/presentation/components/PageHeader';
import { DetailSkeleton, EmptyState, ErrorState, NotFound, Section } from '@/presentation/components/PageState';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { CREDENTIAL_KIND_LABEL, LEVEL_DESCRIPTION, LEVEL_LABEL, SELF_LEVEL_LABEL, durationLabel } from '@/presentation/labels';

const LEVEL_DOT = { 1: 'bg-level-1', 2: 'bg-level-2', 3: 'bg-level-3', 4: 'bg-level-4' } as const;

export function SkillPage() {
  const { code = '' } = useParams();
  const skill = useSkill(code);
  const levels = useSelfLevels();
  const setLevel = useSetSelfLevel();

  if (skill.isPending) return <DetailSkeleton label="Đang tải kỹ năng" />;
  if (skill.isError) return <div className="container page"><ErrorState error={skill.error} onRetry={() => skill.refetch()} /></div>;
  if (!skill.data) return <NotFound title="Không tìm thấy kỹ năng">Kỹ năng này không tồn tại.</NotFound>;

  const s = skill.data;
  const you = levels[s.code];
  const hasPath = s.prerequisites.length + s.prerequisiteFor.length > 0;

  return (
    <div className="container page">
      <PageHeader
        crumbs={[{ label: 'Kỹ năng', to: '/skills' }, { label: s.nameVi }]}
        title={s.nameVi}
        meta={
          <>
            <KindBadge kind={s.kind} />
            <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
            <span className="text-[14px] text-body">{s.nameEn}</span>
          </>
        }
        description={s.descriptionVi}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          {s.deprecated && (
            <div role="note" className="mb-10 flex gap-3 rounded-[16px] bg-warning-soft p-5 text-[15px] text-warning">
              <TriangleAlert className="h-5 w-5 flex-none" aria-hidden="true" />
              <p className="m-0">
                <strong>Kỹ năng này đã ngừng dùng.</strong>
                {s.replacedBy && (
                  <> Thay bằng <Link to={`/skills/${s.replacedBy.code}`} className="font-bold text-warning underline">{s.replacedBy.nameVi}</Link>.</>
                )}
              </p>
            </div>
          )}

          <Section title="Mức của bạn" description="Tự chọn theo thang chung; dùng để tính khoảng cách với mọi nghề cần kỹ năng này.">
            <div className="card card-pad">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <SelfLevelPicker value={you} label={`Mức của bạn: ${s.nameVi}`} onChange={(l) => setLevel(s.code, l)} />
                <span className="text-[15px] font-semibold text-ink">{you === undefined ? 'Chưa đánh giá' : SELF_LEVEL_LABEL[you]}</span>
              </div>
              <ol className="mt-5 mb-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                {PROFICIENCY_LEVELS.map((l) => (
                  <li key={l} className={`rounded-[12px] border px-4 py-3 ${you === l ? 'border-primary bg-primary-soft' : 'border-line'}`}>
                    <span className="flex items-center gap-2 text-[14px] font-bold text-ink">
                      <span className={`h-2.5 w-2.5 rounded-full ${LEVEL_DOT[l]}`} aria-hidden="true" /> {l}. {LEVEL_LABEL[l]}
                    </span>
                    <span className="mt-0.5 block text-[14px] text-body">{LEVEL_DESCRIPTION[l]}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Section>

          <Section title="Nghề cần kỹ năng này" count={s.occupations.length}>
            {s.occupations.length === 0 ? (
              <EmptyState title="Chưa có nghề nào">Chưa có nghề đang công bố nào dùng kỹ năng này.</EmptyState>
            ) : (
              <ul className="card c-stagger m-0 list-none overflow-hidden p-0">
                {s.occupations.map((o) => (
                  <li key={o.code} className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Link to={`/occupations/${o.code}`} className="truncate text-[16px] font-semibold text-ink no-underline hover:text-primary">{o.nameVi}</Link>
                      <Badge tone={o.essential ? 'primary' : 'neutral'}>{o.essential ? 'Thiết yếu' : 'Cộng điểm'}</Badge>
                    </span>
                    <LevelTrack level={o.level} you={you} />
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {hasPath && (
            <Section title="Đường học" description="Nên học gì trước kỹ năng này, và nó mở đường cho kỹ năng nào.">
              <div className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
                <PathColumn title="Học trước" items={s.prerequisites} empty="Không cần nền tảng riêng" />
                <ArrowRight className="hidden h-5 w-5 self-center text-muted md:block" aria-hidden="true" />
                <div className="grid place-items-center rounded-[16px] bg-night p-4 text-center text-[15px] font-semibold text-white">{s.nameVi}</div>
                <ArrowRight className="hidden h-5 w-5 self-center text-muted md:block" aria-hidden="true" />
                <PathColumn title="Mở đường cho" items={s.prerequisiteFor} empty="Chưa có kỹ năng nối tiếp" />
              </div>
            </Section>
          )}

          {(s.broader.length > 0 || s.narrower.length > 0 || s.related.length > 0) && (
            <Section title="Liên quan">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
                {s.broader.length > 0 && <RefCard title="Thuộc nhóm" items={s.broader} />}
                {s.narrower.length > 0 && <RefCard title="Gồm các kỹ năng" items={s.narrower} />}
                {s.related.length > 0 && (
                  <div className="card card-pad">
                    <h3 className="t-heading-sm m-0 text-ink">Gần giống</h3>
                    <p className="mt-1 mb-2 text-[13px] text-body">Biết kỹ năng này thì chuyển sang nhanh hơn</p>
                    <ul className="m-0 grid list-none gap-1 p-0">
                      {s.related.map((r) => (
                        <li key={r.code} className="flex min-h-[36px] items-center justify-between gap-3 text-[15px]">
                          <Link to={`/skills/${r.code}`} className="truncate font-semibold text-ink no-underline hover:text-primary">{r.nameVi}</Link>
                          <span className="flex-none text-[13px] tabular-nums text-body">~{Math.round(r.weight * 100)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Section>
          )}

          {s.credentials.length > 0 && (
            <Section title="Chứng chỉ chứng minh kỹ năng này" count={s.credentials.length}>
              <ul className="card m-0 list-none overflow-hidden p-0">
                {s.credentials.map((c) => (
                  <li key={c.code} className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Award className="h-[18px] w-[18px] flex-none text-north-ink" aria-hidden="true" />
                      <span className="truncate font-semibold text-ink">{c.nameVi}</span>
                      <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
                    </span>
                    <LevelTrack level={c.level} />
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <p className="mt-10 mb-0"><SourceNote /></p>
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Thời gian học và cách gọi">
          <div className="card card-pad">
            <p className="t-overline m-0">Học bao lâu</p>
            <div className="mt-3 flex items-center gap-3">
              <span className={`grid h-12 w-12 flex-none place-items-center rounded-[14px] ${s.fitsRoadmap ? 'bg-primary-soft text-primary' : 'bg-north-soft text-north-ink'}`}>
                {s.fitsRoadmap ? <Zap className="h-6 w-6" aria-hidden="true" /> : <Hourglass className="h-6 w-6" aria-hidden="true" />}
              </span>
              <span>
                <strong className="block text-[26px] font-bold tracking-[-0.03em] leading-tight text-ink">
                  {s.weeksToWorking ? durationLabel(s.weeksToWorking) : s.fitsRoadmap ? 'Học nhanh' : 'Dài hạn'}
                </strong>
                <span className="text-[14px] text-body">tới mức “{LEVEL_LABEL[2]}”</span>
              </span>
            </div>
            <p className="mt-4 mb-0 text-[14px] text-body">
              {s.fitsRoadmap
                ? `Vừa một lộ trình ${ROADMAP_WEEKS} tuần học bán thời gian.`
                : `Lộ trình ${ROADMAP_WEEKS} tuần chỉ là bước khởi đầu; phần còn lại cần kế hoạch dài hơn.`}
            </p>
          </div>

          {s.aliases.length > 0 && (
            <Insight title="Trong JD và CV thường viết là">
              <ul className="m-0 mt-1 flex list-none flex-wrap gap-1.5 p-0">
                {s.aliases.map((a) => (
                  <li key={`${a.lang}-${a.text}`} className="rounded-[8px] bg-surface px-2 py-1 text-[13px] font-semibold text-ink-2">
                    {a.text}
                  </li>
                ))}
              </ul>
              <p className="mt-3 mb-0 text-[13px] text-body">Dùng đúng cách gọi này trong CV giúp hệ thống lọc hồ sơ nhận ra kỹ năng của bạn.</p>
            </Insight>
          )}
        </aside>
      </div>
    </div>
  );
}

function PathColumn({ title, items, empty }: { title: string; items: Ref[]; empty: string }) {
  return (
    <div className="card p-4">
      <p className="t-overline m-0 mb-2">{title}</p>
      {items.length === 0 ? (
        <p className="m-0 text-[14px] text-body">{empty}</p>
      ) : (
        <ul className="m-0 grid list-none gap-1 p-0">
          {items.map((r) => (
            <li key={r.code}><Link to={`/skills/${r.code}`} className="text-[15px] font-semibold text-ink no-underline hover:text-primary">{r.nameVi}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RefCard({ title, items }: { title: string; items: Ref[] }) {
  return (
    <div className="card card-pad">
      <h3 className="t-heading-sm m-0 mb-3 text-ink">{title}</h3>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {items.map((r) => (
          <li key={r.code}><Link to={`/skills/${r.code}`} className="chip">{r.nameVi}</Link></li>
        ))}
      </ul>
    </div>
  );
}
