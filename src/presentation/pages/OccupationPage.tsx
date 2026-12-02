import { ArrowDown, Award, ExternalLink, ShieldAlert, Tags } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { computeReadiness, useSelfLevels } from '@/application/assessment';
import { ROADMAP_WEEKS, useOccupation, type OccupationCredential } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Insight, SourceNote } from '@/presentation/components/Insight';
import { ReadinessRing } from '@/presentation/components/Level';
import { PageHeader } from '@/presentation/components/PageHeader';
import { DetailSkeleton, ErrorState, NotFound, Section } from '@/presentation/components/PageState';
import { SkillAssessList } from '@/presentation/components/SkillRow';
import { TargetToggle } from '@/presentation/components/TargetToggle';
import { CREDENTIAL_KIND_LABEL, LEVEL_LABEL, REQUIREMENT_LABEL, durationLabel } from '@/presentation/labels';

export function OccupationPage() {
  const { code = '' } = useParams();
  const occupation = useOccupation(code);
  const levels = useSelfLevels();

  if (occupation.isPending) return <DetailSkeleton label="Đang tải nghề" />;
  if (occupation.isError) return <div className="container page"><ErrorState error={occupation.error} onRetry={() => occupation.refetch()} /></div>;
  if (!occupation.data) return <NotFound title="Không tìm thấy nghề">Nghề này không tồn tại hoặc chưa được công bố.</NotFound>;

  const o = occupation.data;
  const readiness = computeReadiness(o.essentialSkills, levels);
  const priorities = readiness.gaps.slice(0, 3);

  return (
    <div className="container page max-lg:pb-28">
      <PageHeader
        crumbs={[{ label: 'Khám phá nghề', to: '/job-families' }, { label: o.jobFamily.nameVi, to: `/job-families/${o.jobFamily.code}` }, { label: o.nameVi }]}
        title={o.nameVi}
        meta={
          <>
            <Badge>{o.jobFamily.nameVi}</Badge>
            {o.regulated && <Badge tone="danger" icon={<ShieldAlert aria-hidden="true" />}>Cần giấy phép hành nghề</Badge>}
            <span className="text-[14px] text-body">{o.nameEn}</span>
          </>
        }
        description={o.descriptionVi}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          {o.regulated && (
            <div role="note" className="mb-10 flex gap-3 rounded-[16px] bg-danger-soft p-5 text-[15px] text-danger">
              <ShieldAlert className="h-5 w-5 flex-none" aria-hidden="true" />
              <p className="m-0">
                <strong>Có hoạt động cần giấy phép hành nghề theo luật.</strong> Học giúp bạn chuẩn bị, còn giấy phép phải thi và được cấp
                theo quy định, không có đường tắt.
              </p>
            </div>
          )}

          <Section
            id="tu-danh-gia"
            title="Kỹ năng thiết yếu"
            count={o.essentialSkills.length}
            description="Chọn mức hiện tại của bạn ở từng kỹ năng trên thang Cơ bản → Chuyên gia. Đánh giá được lưu và dùng lại cho mọi nghề."
          >
            <SkillAssessList skills={o.essentialSkills} />
          </Section>

          {o.optionalSkills.length > 0 && (
            <Section title="Kỹ năng cộng điểm" count={o.optionalSkills.length} description="Không bắt buộc, nhưng giúp hồ sơ nổi bật hơn.">
              <SkillAssessList skills={o.optionalSkills} />
            </Section>
          )}

          {o.credentials.length > 0 && (
            <Section title="Chứng chỉ, bằng cấp" count={o.credentials.length}>
              <ul className="c-stagger m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4 p-0">
                {o.credentials.map((c) => <CredentialCard key={c.code} credential={c} />)}
              </ul>
            </Section>
          )}

          <p className="mt-10 mb-0"><SourceNote /></p>
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Mức sẵn sàng và bước tiếp theo">
          <div className="card card-pad">
            <p className="t-overline m-0">Mức sẵn sàng của bạn</p>
            <div className="mt-4 flex items-center gap-5">
              <ReadinessRing percent={readiness.percent} />
              <dl className="m-0 grid gap-2 text-[14px]">
                <div>
                  <dt className="text-body">Đã đánh giá</dt>
                  <dd className="m-0 t-num text-[18px] text-ink">{readiness.assessed}/{readiness.total}</dd>
                </div>
                <div>
                  <dt className="text-body">Đã đạt yêu cầu</dt>
                  <dd className="m-0 t-num text-[18px] text-ink">{readiness.met}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-4 mb-0 text-[13px] text-body">Tính trên kỹ năng thiết yếu; kỹ năng chưa đánh giá tính là chưa biết.</p>
            <div className="mt-5 border-t border-line pt-5">
              <TargetToggle occupationCode={o.code} />
            </div>
          </div>

          <div id="buoc-tiep-theo" className="scroll-mt-24">
          <Insight title="Bước tiếp theo">
            {readiness.assessed === 0 ? (
              <p className="m-0">Chọn mức của bạn ở từng kỹ năng bên trái để thấy mình đang thiếu gì so với nghề này.</p>
            ) : priorities.length === 0 ? (
              <p className="m-0">
                {readiness.assessed < readiness.total
                  ? 'Các kỹ năng bạn đã đánh giá đều đạt yêu cầu. Đánh giá nốt phần còn lại để có bức tranh đầy đủ.'
                  : 'Bạn đã đạt mức nghề cần ở mọi kỹ năng thiết yếu. Xem thêm kỹ năng cộng điểm và chứng chỉ để nổi bật hơn.'}
              </p>
            ) : (
              <>
                <p className="m-0">Nên học trước (ưu tiên kỹ năng học nhanh):</p>
                <ol className="mt-2 mb-0 grid gap-1.5 pl-5">
                  {priorities.map((g) => (
                    <li key={g.code}>
                      <Link to={`/skills/${g.code}`} className="font-semibold text-ink underline decoration-north decoration-2 underline-offset-4 hover:text-primary">
                        {g.nameVi}
                      </Link>
                      <span className="text-[13px] text-body">
                        {' '}· lên “{LEVEL_LABEL[g.required]}”{g.acquisition === 'QUICK' && g.weeksToWorking ? ` · ~${g.weeksToWorking} tuần` : ''}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 mb-0 text-[13px] text-body">Lộ trình {ROADMAP_WEEKS} tuần tự lên kế hoạch cho các kỹ năng này: sắp ra mắt.</p>
              </>
            )}
          </Insight>
          </div>

          {o.aliases.length > 0 && (
            <div className="card card-pad">
              <h2 className="t-heading-sm m-0 mb-3 flex items-center gap-2 text-ink">
                <Tags className="h-[18px] w-[18px] text-primary" aria-hidden="true" /> Tin tuyển dụng còn gọi là
              </h2>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                {o.aliases.map((alias) => <li key={alias}><Badge>{alias}</Badge></li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Màn hẹp: cột bên nằm cuối trang, nên tóm tắt mức sẵn sàng dính ở đáy để thấy ngay khi chọn mức. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden" role="status" aria-live="polite">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <ReadinessRing percent={readiness.percent} size={52} />
          <span className="min-w-0 flex-1 text-[14px] leading-snug">
            <strong className="block text-ink">{readiness.percent}% sẵn sàng</strong>
            <span className="text-body">Đã đánh giá {readiness.assessed}/{readiness.total} · đạt {readiness.met}</span>
          </span>
          <a href="#buoc-tiep-theo" className="btn btn-secondary px-3">Gợi ý <ArrowDown aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}

function CredentialCard({ credential: c }: { credential: OccupationCredential }) {
  const tone = c.requirement === 'LEGALLY_REQUIRED' ? 'danger' : c.requirement === 'COMMON' ? 'primary' : 'neutral';
  return (
    <li className="card card-pad flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={tone}>{REQUIREMENT_LABEL[c.requirement]}</Badge>
        <Badge tone={c.kind === 'LICENSE' ? 'danger' : 'neutral'} icon={<Award aria-hidden="true" />}>{CREDENTIAL_KIND_LABEL[c.kind]}</Badge>
      </div>
      <h3 className="t-heading-sm m-0 text-ink">{c.nameVi}</h3>
      {c.nameEn !== c.nameVi && <p className="m-0 text-[14px] text-body">{c.nameEn}</p>}
      <dl className="m-0 grid gap-1 text-[14px]">
        {c.issuer && <Row label="Đơn vị cấp" value={c.issuer} />}
        {c.prepWeeks && <Row label="Chuẩn bị" value={durationLabel(c.prepWeeks)} />}
        {c.validityMonths && <Row label="Hiệu lực" value={`${c.validityMonths} tháng`} />}
      </dl>
      {c.noteVi && <p className="m-0 text-[14px] text-body">{c.noteVi}</p>}
      {c.url && (
        <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-auto -ml-2.5 self-start">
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
      <dd className="m-0 font-semibold text-ink">{value}</dd>
    </div>
  );
}
