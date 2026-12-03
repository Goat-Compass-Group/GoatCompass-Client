import { ArrowRight, BookOpenCheck, Compass, FileSearch, Ruler, Search, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/application/auth';
import { computeReadiness, useSelfLevels, type SelfLevels } from '@/application/assessment';
import { useCareerTargets } from '@/application/profile';
import { PROFICIENCY_LEVELS, ROADMAP_WEEKS, useJobFamilies, useOccupation, useOccupationIndex, useSkillSearch } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { useCommandPalette } from '@/presentation/components/CommandPalette';
import { ContourBackdrop, NeedleIcon } from '@/presentation/components/Decor';
import { LevelTrack, ReadinessRing } from '@/presentation/components/Level';
import { ErrorState } from '@/presentation/components/PageState';
import { registerUrl } from '@/presentation/auth-links';
import { LEVEL_DESCRIPTION, LEVEL_LABEL } from '@/presentation/labels';

const LEVEL_BG = { 1: 'bg-level-1', 2: 'bg-level-2', 3: 'bg-level-3', 4: 'bg-level-4' } as const;
/** Mức minh hoạ cho thẻ xem trước khi người dùng chưa tự đánh giá (ghi rõ "Ví dụ"). */
const EXAMPLE_LEVELS = [2, 1, 3, 0, 2, 1, 2] as const;

export function HomePage() {
  const palette = useCommandPalette();
  const me = useCurrentUser();
  const occupations = useOccupationIndex();
  const targets = useCareerTargets();
  const popular = occupations.data.slice(0, 5);
  const mainTarget = targets.data?.[0];

  return (
    <>
      {/* Hero: trợ lý đặt câu hỏi trước; thẻ bên phải là mức sẵn sàng thật hoặc ví dụ. */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <ContourBackdrop className="absolute inset-0 -z-10 h-full w-full text-line-strong opacity-60" />
        <div className="container grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:py-24">
          <div>
            <p className="t-overline m-0 flex items-center gap-2 text-primary">
              <Compass className="h-4 w-4" aria-hidden="true" /> Trợ lý nghề nghiệp AI · cho mọi ngành
            </p>
            <h1 className="t-display mt-5 text-ink">
              Biết nghề cần gì, mình thiếu gì, và{' '}
              <span className="relative whitespace-nowrap text-primary">
                học gì trước
                <svg className="absolute -bottom-2 left-0 h-3 w-full text-north" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 9C80 3 200 2 298 7" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>
            <p className="t-lead mt-6 mb-0 max-w-[58ch]">
              GoatCompass đối chiếu kỹ năng của bạn với từng nghề trên một thang 4 mức, chỉ ra khoảng cách và kỹ năng nên học trước.
              Không đoán mò: kỹ năng lấy từ từ điển đã chuẩn hoá, và mọi yêu cầu đọc từ JD đều kèm câu trích làm bằng chứng.
            </p>

            <button
              type="button"
              onClick={() => palette.open()}
              className="mt-8 flex h-[60px] w-full max-w-[560px] cursor-text items-center gap-3 rounded-[16px] border border-line bg-surface px-5 text-left shadow-c-md transition-[border-color] hover:border-line-strong"
            >
              <Search className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
              <span className="flex-1 text-[17px] text-muted">Bạn muốn làm nghề gì?</span>
              <span className="kbd max-sm:hidden">Ctrl</span>
              <span className="kbd max-sm:hidden">K</span>
            </button>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[14px] text-body">Phổ biến:</span>
              {popular.map((o) => (
                <Link key={o.code} to={`/occupations/${o.code}`} className="chip">{o.nameVi}</Link>
              ))}
              {occupations.isPending && <span className="skeleton h-9 w-48 rounded-full" aria-hidden="true" />}
            </div>

            <Link to="/analysis" className="mt-6 inline-flex flex-wrap items-center gap-2 text-[15px] font-semibold text-ink no-underline hover:text-primary">
              <FileSearch className="h-[18px] w-[18px] text-north-ink" aria-hidden="true" />
              Hoặc dán một tin tuyển dụng (JD) để xem mình thiếu gì
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ReadinessPreview code={mainTarget ?? occupations.data[0]?.code} isTarget={!!mainTarget} />
        </div>
      </section>

      <Steps firstOccupation={occupations.data[0]?.code} />
      <Explore />
      <Trust />
      <LevelScale />

      <section className="container pb-20">
        <div className="panel-night px-6 py-12 text-center sm:px-12">
          <ContourBackdrop className="absolute inset-0 -z-10 h-full w-full text-white opacity-[.06]" />
          <h2 className="m-0 text-[clamp(28px,3.6vw,40px)] font-bold tracking-[-0.03em] leading-tight">Bắt đầu từ nghề bạn muốn làm</h2>
          <p className="mx-auto mt-3 mb-0 max-w-[52ch] text-[17px] text-white/75">
            Tự đánh giá vài kỹ năng là thấy ngay mình còn cách nghề đó bao xa. Tạo tài khoản để lưu hồ sơ trên mọi thiết bị và chọn nghề mục tiêu.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/job-families" className="btn btn-light btn-lg">Khám phá nghề <ArrowRight aria-hidden="true" /></Link>
            {!me.data && <a href={registerUrl()} className="btn btn-outline-light btn-lg">Tạo tài khoản miễn phí</a>}
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Thẻ xem trước: nghề thật, kỹ năng thật. Đã chọn nghề mục tiêu thì hiện mục tiêu chính với mức thật của bạn; chưa thì
 * là nghề phổ biến, mức của bạn nếu đã đánh giá, không thì là ví dụ (có nhãn).
 */
function ReadinessPreview({ code, isTarget = false }: { code?: string; isTarget?: boolean }) {
  const occupation = useOccupation(code ?? '');
  const levels = useSelfLevels();
  const data = code ? occupation.data : undefined;

  const view = useMemo(() => {
    if (!data) return null;
    const skills = data.essentialSkills.slice(0, 5);
    const mine = isTarget || skills.some((s) => levels[s.code] !== undefined);
    const used: SelfLevels = mine
      ? levels
      : Object.fromEntries(skills.map((s, i) => [s.code, EXAMPLE_LEVELS[i % EXAMPLE_LEVELS.length]]));
    return { skills, mine, used, readiness: computeReadiness(skills, used) };
  }, [data, levels, isTarget]);

  if (!view || !data) {
    return <div className="skeleton h-[420px] rounded-[28px]" aria-hidden="true" />;
  }

  const next = view.readiness.gaps[0];
  return (
    <div className="card relative overflow-hidden rounded-[28px] p-6 shadow-c-lg sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="t-overline m-0">{isTarget ? 'Mục tiêu chính của bạn' : view.mine ? 'Mức sẵn sàng của bạn' : 'Ví dụ mức sẵn sàng'}</p>
          <Link to={`/occupations/${data.code}`} className="mt-1 block text-[24px] font-bold tracking-[-0.03em] leading-tight text-ink no-underline hover:text-primary">
            {data.nameVi}
          </Link>
        </div>
        <ReadinessRing percent={view.readiness.percent} size={96} />
      </div>
      <ul className="m-0 mt-5 grid list-none gap-0 p-0">
        {view.skills.map((s) => (
          <li key={s.code} className="flex items-center justify-between gap-3 border-t border-line py-2.5">
            <span className="truncate text-[14px] font-semibold text-ink">{s.nameVi}</span>
            <LevelTrack level={s.level} you={view.used[s.code]} showLabel={false} />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-4 text-[12px] text-body">
        <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-[3px] bg-level-3" aria-hidden="true" /> Nghề cần</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-north" aria-hidden="true" /> Bạn</span>
      </div>
      {next && (
        <div className="insight mt-4 py-3">
          <p className="insight__title"><NeedleIcon /> Học trước</p>
          <p className="m-0 text-[14px] text-ink-2">
            <strong className="text-ink">{next.nameVi}</strong>: lên mức “{LEVEL_LABEL[next.required]}”
            {next.weeksToWorking ? `, khoảng ${next.weeksToWorking} tuần` : ''}.
          </p>
        </div>
      )}
    </div>
  );
}

function Steps({ firstOccupation }: { firstOccupation?: string }) {
  const steps = [
    { icon: Target, title: 'Chọn nghề bạn muốn', text: 'Xem nghề thật sự làm gì, cần kỹ năng nào, có cần giấy phép không.', to: '/job-families', cta: 'Khám phá nghề' },
    {
      icon: Ruler,
      title: 'Tự đánh giá kỹ năng',
      text: 'Chọn mức của bạn ở từng kỹ năng; mức sẵn sàng và khoảng thiếu hiện ngay.',
      to: firstOccupation ? `/occupations/${firstOccupation}#tu-danh-gia` : '/job-families',
      cta: 'Thử đánh giá',
    },
    { icon: Sparkles, title: `Học theo lộ trình ${ROADMAP_WEEKS} tuần`, text: 'Kế hoạch từng tuần cho kỹ năng thiếu, từ tài liệu đã kiểm duyệt.', soon: true },
  ];
  return (
    <section className="container py-16 sm:py-20" aria-labelledby="steps-title">
      <h2 id="steps-title" className="t-title m-0 max-w-2xl">Ba bước, một hướng đi rõ ràng</h2>
      <ol className="c-stagger m-0 mt-10 grid list-none gap-4 p-0 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="card card-pad relative flex flex-col gap-3">
            <span className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-primary-soft text-primary">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[34px] font-bold tracking-[-0.03em] leading-none text-line-strong">{i + 1}</span>
            </span>
            <h3 className="t-heading-md m-0 text-ink">{step.title}</h3>
            <p className="m-0 text-[15px] text-body">{step.text}</p>
            <span className="mt-auto pt-2">
              {step.soon ? <Badge tone="north">Sắp ra mắt</Badge> : (
                <Link to={step.to!} className="btn btn-ghost -ml-2.5">{step.cta} <ArrowRight aria-hidden="true" /></Link>
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Explore() {
  const families = useJobFamilies();
  const occupations = useOccupationIndex();
  return (
    <section className="border-y border-line bg-surface-subtle py-16 sm:py-20" aria-labelledby="explore-title">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="explore-title" className="t-title m-0">Khám phá nghề theo lĩnh vực</h2>
            <p className="t-lead mt-2 mb-0">Bắt đầu với Marketing; các lĩnh vực khác đang được xây dựng.</p>
          </div>
          <Link to="/job-families" className="btn btn-secondary">Xem tất cả <ArrowRight aria-hidden="true" /></Link>
        </div>
        {families.isError ? (
          <div className="mt-8"><ErrorState error={families.error} onRetry={() => families.refetch()} /></div>
        ) : (
          <ul className="c-stagger m-0 mt-8 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-3 p-0">
            {occupations.isPending && occupations.data.length === 0
              ? Array.from({ length: 6 }, (_, i) => <li key={i} className="skeleton h-[84px] rounded-[20px]" aria-hidden="true" />)
              : occupations.data.map((o) => (
                  <li key={o.code}>
                    <Link to={`/occupations/${o.code}`} className="card card-link group flex h-full items-center justify-between gap-3 px-5 py-4">
                      <span className="min-w-0">
                        <span className="line-clamp-2 block text-[16px] font-semibold text-ink group-hover:text-primary">{o.nameVi}</span>
                        <span className="block text-[13px] text-body">{o.familyNameVi} · {o.essentialSkillCount} kỹ năng thiết yếu</span>
                      </span>
                      <ArrowRight className="h-[18px] w-[18px] flex-none text-muted group-hover:text-primary" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Cam kết minh bạch của AI + số liệu thật (lỗi hoặc 0 thì ẩn, không bịa). */
function Trust() {
  const families = useJobFamilies();
  const skills = useSkillSearch('');
  const stats = [
    { value: families.data?.length, label: 'lĩnh vực' },
    { value: families.data?.reduce((sum, f) => sum + f.occupationCount, 0), label: 'nghề có hồ sơ kỹ năng' },
    { value: skills.data?.length, label: 'kỹ năng trong từ điển' },
  ].filter((s) => s.value === undefined || s.value > 0);

  const promises = [
    { icon: BookOpenCheck, title: 'Không bịa kỹ năng', text: 'AI ưu tiên từ điển đã chuẩn hoá theo ESCO / O*NET. Mỗi yêu cầu đọc từ JD phải kèm câu trích nguyên văn; mục từ điển chưa có được ghi rõ “chưa kiểm duyệt”.' },
    { icon: Ruler, title: 'Thang đo minh bạch', text: 'Nghề ghi rõ cần mức nào, chứng chỉ ghi rõ chứng minh mức nào, trên cùng một thang 4 mức.' },
    { icon: ShieldCheck, title: 'Nguồn học đã kiểm duyệt', text: 'Lộ trình chỉ chọn tài liệu trong thư viện đã duyệt; nghề cần giấy phép được cảnh báo rõ.' },
  ];

  return (
    <section className="container py-16 sm:py-20" aria-labelledby="trust-title">
      <div className="panel-night grid gap-10 p-8 sm:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ContourBackdrop className="absolute inset-0 -z-10 h-full w-full text-white opacity-[.05]" />
        <div>
          <p className="t-overline m-0 text-north">Cách GoatCompass làm việc</p>
          <h2 id="trust-title" className="mt-3 mb-0 text-[clamp(28px,3.6vw,42px)] font-bold tracking-[-0.03em] leading-tight">AI dẫn đường, không đoán mò.</h2>
          <dl className="m-0 mt-8 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="m-0 text-[40px] font-bold tracking-[-0.03em] leading-none tabular-nums">
                  {s.value === undefined ? <span className="skeleton inline-block h-9 w-14 opacity-30" aria-label="Đang tải" /> : s.value}
                </dd>
                <dt className="mt-1 text-[14px] text-white/70">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <ul className="m-0 grid list-none gap-5 p-0">
          {promises.map((p) => (
            <li key={p.title} className="flex gap-4">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-[14px] bg-white/8 text-north">
                <p.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-[17px]">{p.title}</strong>
                <span className="mt-1 block text-[15px] text-white/75">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function LevelScale() {
  return (
    <section className="container pb-16 sm:pb-20" aria-labelledby="scale-title">
      <h2 id="scale-title" className="t-title m-0">Một thang đo cho mọi nghề</h2>
      <p className="t-lead mt-2 mb-0 max-w-[60ch]">Bốn mức dùng chung cho kỹ năng, nghề và chứng chỉ, nên khoảng cách giữa bạn và công việc đo được.</p>
      <ol className="m-0 mt-8 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {PROFICIENCY_LEVELS.map((l) => (
          <li key={l} className="card overflow-hidden">
            <span className={`block h-2 ${LEVEL_BG[l]}`} aria-hidden="true" />
            <div className="p-5">
              <span className="text-[30px] font-bold tracking-[-0.03em] leading-none text-ink">{l}</span>
              <h3 className="t-heading-sm mt-2 mb-1 text-ink">{LEVEL_LABEL[l]}</h3>
              <p className="m-0 text-[14px] text-body">{LEVEL_DESCRIPTION[l]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
