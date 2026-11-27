import { Award, ExternalLink, ListChecks, ShieldAlert, Sparkles } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useOccupation, type OccupationCredential, type RequiredSkill } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Breadcrumbs } from '@/presentation/components/Breadcrumbs';
import { LevelMeter } from '@/presentation/components/LevelMeter';
import { ErrorState, Loading, NotFound, Section } from '@/presentation/components/PageState';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { CREDENTIAL_KIND_LABEL, REQUIREMENT_LABEL, durationLabel } from '@/presentation/labels';

export function OccupationPage() {
  const { code = '' } = useParams();
  const occupation = useOccupation(code);

  if (occupation.isPending) return <Loading />;
  if (occupation.isError) return <ErrorState error={occupation.error} onRetry={() => occupation.refetch()} />;
  if (!occupation.data) return <NotFound title="Không tìm thấy nghề">Nghề này không tồn tại hoặc chưa được công bố.</NotFound>;

  const o = occupation.data;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: 'Trang chủ', to: '/' }, { label: o.jobFamily.nameVi, to: `/job-families/${o.jobFamily.code}` }, { label: o.nameVi }]} />
      <h1 className="text-3xl font-bold text-slate-900">{o.nameVi}</h1>
      <p className="text-slate-500">{o.nameEn}</p>
      {o.descriptionVi && <p className="mt-3 max-w-3xl text-slate-700">{o.descriptionVi}</p>}
      {o.aliases.length > 0 && (
        <p className="mt-3 text-sm text-slate-500">
          Còn được gọi là: <span className="text-slate-700">{o.aliases.join(' · ')}</span>
        </p>
      )}

      {o.regulated && (
        <div role="note" className="mt-6 flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Nghề có hoạt động cần giấy phép hành nghề theo luật.</strong> Không có đường tắt: lộ trình học chỉ giúp chuẩn bị,
            còn giấy phép phải thi và được cấp theo quy định.
          </p>
        </div>
      )}

      <Section title="Kỹ năng thiết yếu" count={o.essentialSkills.length} icon={<ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />}>
        <SkillTable skills={o.essentialSkills} />
      </Section>

      {o.optionalSkills.length > 0 && (
        <Section title="Kỹ năng tuỳ chọn (điểm cộng)" count={o.optionalSkills.length} icon={<Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />}>
          <SkillTable skills={o.optionalSkills} />
        </Section>
      )}

      {o.credentials.length > 0 && (
        <Section title="Chứng chỉ, bằng cấp" count={o.credentials.length} icon={<Award className="h-5 w-5 text-primary" aria-hidden="true" />}>
          <ul className="grid gap-4 md:grid-cols-2">
            {o.credentials.map((c) => (
              <CredentialCard key={c.code} credential={c} />
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function SkillTable({ skills }: { skills: RequiredSkill[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Kỹ năng</th>
            <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Loại</th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Thời gian học</th>
            <th scope="col" className="px-4 py-3 font-medium">Mức cần</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {skills.map((s) => (
            <tr key={s.code} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <Link to={`/skills/${s.code}`} className="font-medium text-slate-900 hover:text-primary hover:underline">
                  {s.nameVi}
                </Link>
                <div className="text-xs text-slate-500">{s.nameEn}</div>
                {/* Màn hình hẹp không có cột "Thời gian học": hiện badge ngay dưới tên */}
                <div className="mt-1.5 sm:hidden">
                  <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
                </div>
              </td>
              <td className="hidden px-4 py-3 md:table-cell">
                <KindBadge kind={s.kind} />
              </td>
              <td className="hidden px-4 py-3 sm:table-cell">
                <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
              </td>
              <td className="px-4 py-3">
                <LevelMeter level={s.level} />
              </td>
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
    <li className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tone}>{REQUIREMENT_LABEL[c.requirement]}</Badge>
        <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
      </div>
      <h3 className="mt-3 font-semibold text-slate-900">{c.nameVi}</h3>
      {c.nameEn !== c.nameVi && <p className="text-sm text-slate-500">{c.nameEn}</p>}
      <dl className="mt-3 space-y-1 text-sm text-slate-600">
        {c.issuer && (
          <div>
            <dt className="inline text-slate-500">Đơn vị cấp: </dt>
            <dd className="inline">{c.issuer}</dd>
          </div>
        )}
        {c.prepWeeks && (
          <div>
            <dt className="inline text-slate-500">Thời gian chuẩn bị: </dt>
            <dd className="inline">{durationLabel(c.prepWeeks)}</dd>
          </div>
        )}
        {c.validityMonths && (
          <div>
            <dt className="inline text-slate-500">Hiệu lực: </dt>
            <dd className="inline">{c.validityMonths} tháng</dd>
          </div>
        )}
      </dl>
      {c.noteVi && <p className="mt-3 text-sm text-slate-600">{c.noteVi}</p>}
      {c.url && (
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Trang chính thức <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </li>
  );
}
