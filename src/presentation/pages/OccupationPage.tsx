import { Award, Briefcase, ExternalLink, ListChecks, ShieldAlert, Sparkles, Tags } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useOccupation, type OccupationCredential, type RequiredSkill } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { LevelMeter } from '@/presentation/components/LevelMeter';
import { PageHeader } from '@/presentation/components/PageHeader';
import { DetailSkeleton, ErrorState, NotFound, Section } from '@/presentation/components/PageState';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { CREDENTIAL_KIND_LABEL, REQUIREMENT_LABEL, durationLabel } from '@/presentation/labels';

export function OccupationPage() {
  const { code = '' } = useParams();
  const occupation = useOccupation(code);

  if (occupation.isPending) return <DetailSkeleton label="Đang tải nghề" />;
  if (occupation.isError) {
    return <div className="page-container page-block"><ErrorState error={occupation.error} onRetry={() => occupation.refetch()} compact /></div>;
  }
  if (!occupation.data) return <NotFound title="Không tìm thấy nghề">Nghề này không tồn tại hoặc chưa được công bố.</NotFound>;

  const o = occupation.data;
  const quick = [...o.essentialSkills, ...o.optionalSkills].filter((s) => s.acquisition === 'QUICK').length;
  const total = o.essentialSkills.length + o.optionalSkills.length;

  return (
    <div className="page-container page-block">
      <PageHeader
        crumbs={[
          { label: 'Trang chủ', to: '/' },
          { label: o.jobFamily.nameVi, to: `/job-families/${o.jobFamily.code}` },
          { label: o.nameVi },
        ]}
        title={o.nameVi}
        aside={<span className="t-caption text-body">{o.nameEn}</span>}
        description={o.descriptionVi}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          {o.regulated && (
            <div role="note" className="mb-8 flex gap-3 rounded-[16px] bg-danger-soft p-5 text-[14px] text-danger">
              <ShieldAlert className="h-5 w-5 flex-none" aria-hidden="true" />
              <p className="m-0">
                <strong>Nghề có hoạt động cần giấy phép hành nghề theo luật.</strong> Không có đường tắt: lộ trình học chỉ giúp chuẩn bị,
                còn giấy phép phải thi và được cấp theo quy định.
              </p>
            </div>
          )}

          <Section title="Kỹ năng thiết yếu" count={o.essentialSkills.length} icon={<ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />}>
            <SkillTable skills={o.essentialSkills} />
          </Section>

          {o.optionalSkills.length > 0 && (
            <Section title="Kỹ năng cộng điểm" count={o.optionalSkills.length} icon={<Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />}>
              <SkillTable skills={o.optionalSkills} />
            </Section>
          )}

          {o.credentials.length > 0 && (
            <Section title="Chứng chỉ, bằng cấp" count={o.credentials.length} icon={<Award className="h-5 w-5 text-primary" aria-hidden="true" />}>
              <ul className="goat-stagger m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4 p-0">
                {o.credentials.map((c) => (
                  <CredentialCard key={c.code} credential={c} />
                ))}
              </ul>
            </Section>
          )}
        </div>

        {/* Cột bên dính khi cuộn: tóm tắt nghề. */}
        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Tóm tắt nghề">
          <div className="card-featured p-6">
            <span className="text-[12px] font-extrabold uppercase tracking-[.12em] text-accent-bright">Hồ sơ kỹ năng</span>
            <dl className="mt-4 mb-0 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-[13px] font-semibold text-white/70">Thiết yếu</dt>
                <dd className="m-0 text-[34px] font-black leading-none tabular-nums">{o.essentialSkills.length}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-semibold text-white/70">Cộng điểm</dt>
                <dd className="m-0 text-[34px] font-black leading-none tabular-nums">{o.optionalSkills.length}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[13px] font-semibold text-white/70">Học nhanh được</dt>
                <dd className="m-0 mt-2">
                  <span className="block h-2 overflow-hidden rounded-full bg-white/12" aria-hidden="true">
                    <span className="block h-full rounded-full bg-accent-bright" style={{ width: `${total ? (quick / total) * 100 : 0}%` }} />
                  </span>
                  <span className="mt-1.5 block text-[14px] font-bold tabular-nums">{quick}/{total} kỹ năng vừa lộ trình 4 tuần</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="card card-pad">
            <h2 className="t-heading-sm m-0 flex items-center gap-2 text-ink">
              <Briefcase className="h-[18px] w-[18px] text-primary" aria-hidden="true" /> Lĩnh vực
            </h2>
            <Link to={`/job-families/${o.jobFamily.code}`} className="btn btn-ghost mt-1 -ml-2">
              {o.jobFamily.nameVi}
            </Link>
            {o.aliases.length > 0 && (
              <>
                <h2 className="t-heading-sm mt-4 mb-3 flex items-center gap-2 text-ink">
                  <Tags className="h-[18px] w-[18px] text-primary" aria-hidden="true" /> Còn được gọi là
                </h2>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {o.aliases.map((alias) => (
                    <li key={alias}><Badge>{alias}</Badge></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function SkillTable({ skills }: { skills: RequiredSkill[] }) {
  return (
    <div className="card overflow-hidden">
      <table className="table-goat">
        <thead>
          <tr>
            <th scope="col">Kỹ năng</th>
            <th scope="col" className="max-md:hidden">Loại</th>
            <th scope="col" className="max-sm:hidden">Thời gian học</th>
            <th scope="col">Mức cần</th>
          </tr>
        </thead>
        <tbody>
          {skills.map((s) => (
            <tr key={s.code}>
              <td>
                <Link to={`/skills/${s.code}`} className="font-extrabold text-ink no-underline hover:text-primary">
                  {s.nameVi}
                </Link>
                <div className="t-caption text-body">{s.nameEn}</div>
                {/* Màn hẹp không có cột "Thời gian học": hiện badge ngay dưới tên */}
                <div className="mt-1.5 sm:hidden">
                  <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
                </div>
              </td>
              <td className="max-md:hidden"><KindBadge kind={s.kind} /></td>
              <td className="max-sm:hidden"><AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} /></td>
              <td><LevelMeter level={s.level} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CredentialCard({ credential: c }: { credential: OccupationCredential }) {
  const tone = c.requirement === 'LEGALLY_REQUIRED' ? 'danger' : c.requirement === 'COMMON' ? 'primary' : 'neutral';
  return (
    <li className="card card-pad flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tone}>{REQUIREMENT_LABEL[c.requirement]}</Badge>
        <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
      </div>
      <h3 className="t-heading-sm mt-2 mb-0 text-ink">{c.nameVi}</h3>
      {c.nameEn !== c.nameVi && <p className="t-caption m-0 text-body">{c.nameEn}</p>}
      <dl className="mt-2 mb-0 grid gap-1 text-[14px]">
        {c.issuer && <Row label="Đơn vị cấp" value={c.issuer} />}
        {c.prepWeeks && <Row label="Thời gian chuẩn bị" value={durationLabel(c.prepWeeks)} />}
        {c.validityMonths && <Row label="Hiệu lực" value={`${c.validityMonths} tháng`} />}
      </dl>
      {c.noteVi && <p className="mt-1 mb-0 text-[14px] text-body">{c.noteVi}</p>}
      {c.url && (
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-auto -ml-2 self-start">
          Trang chính thức <ExternalLink aria-hidden="true" />
        </a>
      )}
    </li>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-body">{label}:</dt>
      <dd className="m-0 font-bold text-ink">{value}</dd>
    </div>
  );
}
