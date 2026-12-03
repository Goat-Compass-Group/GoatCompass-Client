import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, FilePenLine, FileSearch, Loader2, Quote, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { JD_MAX_LENGTH, useJdAnalysis, type JdAnalysis, type JdAnalysisRequest, type JdSkill } from '@/application/analysis';
import { computeReadiness, useSelfLevels, useSetSelfLevel, type SelfLevels } from '@/application/assessment';
import { useCareerTargets } from '@/application/profile';
import { ROADMAP_WEEKS, useJobFamilies, useOccupationIndex } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Insight, SourceNote } from '@/presentation/components/Insight';
import { LevelTrack, ReadinessRing, SelfLevelPicker } from '@/presentation/components/Level';
import { PageHeader } from '@/presentation/components/PageHeader';
import { EmptyState, ErrorState, RowsSkeleton, Section } from '@/presentation/components/PageState';
import { KindBadge } from '@/presentation/components/SkillBadges';
import { LEVEL_LABEL } from '@/presentation/labels';

/** Giữ JD đang dán và lần phân tích gần nhất trong phiên trình duyệt, để quay lại trang không mất. */
const DRAFT_KEY = 'goatcompass.jdDraft';
const AUTO = '';

interface Draft {
  text: string;
  request: JdAnalysisRequest | null;
}

function readDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (raw) return JSON.parse(raw) as Draft;
  } catch {
    /* sessionStorage bị chặn hoặc dữ liệu hỏng: bắt đầu trống */
  }
  return { text: '', request: null };
}

const SAMPLE_JD = `Tuyển dụng: Nhân viên chạy quảng cáo

Mô tả công việc
- Lên kế hoạch và chạy quảng cáo Facebook, Google Ads, TikTok cho sản phẩm của công ty.
- Gắn pixel, theo dõi chuyển đổi; tối ưu ngân sách theo CPA/ROAS.
- Làm báo cáo hiệu quả quảng cáo hàng tuần, test A/B mẫu quảng cáo cùng team content.

Yêu cầu
- Tối thiểu 1 năm kinh nghiệm chạy ads.
- Sử dụng thành thạo Excel / Google Sheets.
- Biết viết quảng cáo, ưu tiên ứng viên biết SEO.`;

/**
 * Phân tích JD: dán mô tả công việc → kỹ năng JD cần (dò từ điển, có trích câu làm bằng chứng) → so với mức tự đánh
 * giá của bạn bằng cùng công thức mức sẵn sàng của trang nghề. Không lưu nội dung JD.
 */
export function AnalysisPage() {
  const initial = useMemo(readDraft, []);
  const [text, setText] = useState(initial.text);
  const [request, setRequest] = useState<JdAnalysisRequest | null>(initial.request);
  const [editing, setEditing] = useState(initial.request === null);
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  const analysis = useJdAnalysis(request);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ text, request } satisfies Draft));
    } catch {
      /* bỏ qua: chỉ là tiện ích */
    }
  }, [text, request]);

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setRequest({ text: trimmed, occupationCode: null });
    setExcluded(new Set());
    setEditing(false);
  };

  const result = analysis.data;
  const showResult = request !== null && !editing;

  return (
    <div className={`container page ${showResult && result?.skills.length ? 'max-lg:pb-28' : ''}`}>
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Phân tích JD' }]}
        title="Phân tích JD"
        description="Dán mô tả công việc để xem JD cần những kỹ năng gì, ở mức nào, và bạn còn thiếu gì. Nội dung JD không được lưu."
      />

      {request !== null && !editing ? (
        <>
          <JdSummary text={request.text} onEdit={() => setEditing(true)} onReset={() => { setText(''); setRequest(null); setEditing(true); }} />
          {analysis.isPending ? (
            <div className="mt-8"><RowsSkeleton count={5} label="Đang phân tích JD" /></div>
          ) : analysis.isError ? (
            <div className="mt-8"><ErrorState error={analysis.error} onRetry={() => analysis.refetch()} /></div>
          ) : result && (
            <Result
              result={result}
              request={request}
              fetching={analysis.isFetching}
              onChangeOccupation={(occupationCode) => setRequest({ text: request.text, occupationCode })}
              excluded={excluded}
              onExclude={(code) => setExcluded((prev) => new Set(prev).add(code))}
              onRestore={() => setExcluded(new Set())}
            />
          )}
        </>
      ) : (
        <JdInput
          text={text}
          onChange={setText}
          onSubmit={submit}
          onCancel={request ? () => { setText(request.text); setEditing(false); } : undefined}
        />
      )}
    </div>
  );
}

/* ───────────── Nhập JD ───────────── */

function JdInput({ text, onChange, onSubmit, onCancel }: {
  text: string;
  onChange: (text: string) => void;
  onSubmit: (text: string) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const tooLong = text.length > JD_MAX_LENGTH;
  const handle = (event: FormEvent) => {
    event.preventDefault();
    if (!tooLong) onSubmit(text);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <form className="card card-pad min-w-0" onSubmit={handle}>
        <div className="field">
          <div className="field__head">
            <label htmlFor={`${id}-jd`} className="field__label">Nội dung JD</label>
            <span id={`${id}-count`} className={`text-[13px] tabular-nums ${tooLong ? 'font-semibold text-danger' : 'text-body'}`}>
              {text.length.toLocaleString('vi-VN')}/{JD_MAX_LENGTH.toLocaleString('vi-VN')} ký tự
            </span>
          </div>
          <textarea
            id={`${id}-jd`}
            className="input min-h-[300px] resize-y py-3 leading-relaxed"
            style={{ height: 'auto' }}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Dán toàn bộ tin tuyển dụng: tiêu đề, mô tả công việc, yêu cầu…"
            aria-invalid={tooLong}
            aria-describedby={`${id}-count`}
            autoFocus
          />
          {tooLong && <p className="field__error m-0">JD dài quá {JD_MAX_LENGTH.toLocaleString('vi-VN')} ký tự, hãy bỏ bớt phần giới thiệu công ty, phúc lợi.</p>}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={!text.trim() || tooLong}>
            <FileSearch aria-hidden="true" /> Phân tích
          </button>
          {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Huỷ</button>}
          {!text.trim() && (
            <button type="button" className="btn btn-ghost" onClick={() => onChange(SAMPLE_JD)}>Dùng JD mẫu</button>
          )}
        </div>
      </form>

      <aside className="grid gap-4" aria-label="Cách phân tích">
        <Insight title="Cách GoatCompass đọc JD">
          <ol className="m-0 grid gap-2 pl-5">
            <li>Dò tên và các cách gọi của kỹ năng trong từ điển (gõ không dấu cũng nhận ra).</li>
            <li>Chỉ nhận kỹ năng có trong từ điển, kèm câu trích trong JD để bạn kiểm tra.</li>
            <li>Mức yêu cầu lấy theo nghề nhận ra từ tiêu đề JD; bạn đổi được nghề để so.</li>
          </ol>
        </Insight>
        <FamiliesNote />
      </aside>
    </div>
  );
}

function FamiliesNote() {
  const families = useJobFamilies();
  if (!families.data?.length) return null;
  return (
    <p className="m-0 px-1 text-[14px] text-body">
      Từ điển hiện có lĩnh vực: <strong className="text-ink">{families.data.map((f) => f.nameVi).join(', ')}</strong>. JD ngoài các lĩnh
      vực này sẽ nhận ra được ít kỹ năng.
    </p>
  );
}

function JdSummary({ text, onEdit, onReset }: { text: string; onEdit: () => void; onReset: () => void }) {
  const firstLine = text.split('\n').find((line) => line.trim())?.trim() ?? '';
  return (
    <div className="card flex flex-wrap items-center gap-3 px-5 py-3">
      <FileSearch className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{firstLine}</span>
        <span className="text-[13px] text-body">JD đã dán · {text.length.toLocaleString('vi-VN')} ký tự</span>
      </span>
      <span className="flex gap-2">
        <button type="button" className="btn btn-secondary" onClick={onEdit}><FilePenLine aria-hidden="true" /> Sửa JD</button>
        <button type="button" className="btn btn-ghost" onClick={onReset}>Phân tích JD khác</button>
      </span>
    </div>
  );
}

/* ───────────── Kết quả ───────────── */

function Result({ result, request, fetching, onChangeOccupation, excluded, onExclude, onRestore }: {
  result: JdAnalysis;
  request: JdAnalysisRequest;
  fetching: boolean;
  onChangeOccupation: (code: string | null) => void;
  excluded: ReadonlySet<string>;
  onExclude: (code: string) => void;
  onRestore: () => void;
}) {
  const levels = useSelfLevels();
  const skills = result.skills.filter((s) => !excluded.has(s.code));
  const readiness = computeReadiness(skills, levels);

  if (result.skills.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState title="Chưa nhận ra kỹ năng nào trong JD này">
          Từ điển chỉ nhận những kỹ năng đã có, không đoán. JD có thể thuộc lĩnh vực chưa có trong từ điển, hoặc dùng cách gọi
          chưa được thêm vào. Bước dùng AI để hiểu những câu này sẽ có sau.
        </EmptyState>
        <div className="mt-4"><FamiliesNote /></div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="min-w-0">
        <OccupationChooser result={result} request={request} fetching={fetching} onChange={onChangeOccupation} />

        <Section
          id="ky-nang-jd"
          title="Kỹ năng JD yêu cầu"
          count={skills.length}
          description="Theo thứ tự xuất hiện trong JD. Chọn mức của bạn ở từng kỹ năng; đánh giá được lưu và dùng lại cho mọi nghề."
          action={excluded.size > 0 && (
            <button type="button" className="btn btn-ghost" onClick={onRestore}>
              <RotateCcw aria-hidden="true" /> Hiện lại {excluded.size} kỹ năng đã bỏ
            </button>
          )}
        >
          <div className={`card overflow-hidden transition-opacity ${fetching ? 'opacity-60' : ''}`} aria-busy={fetching}>
            <div className="hidden grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-6 border-b border-line bg-surface-subtle px-5 py-2.5 text-[13px] font-semibold text-body md:grid">
              <span>Kỹ năng</span>
              <span className="w-[160px]">JD cần</span>
              <span className="w-[268px]">Mức của bạn</span>
              <span className="w-11" aria-hidden="true" />
            </div>
            <ul className="c-stagger m-0 list-none p-0">
              {skills.map((s) => <JdSkillRow key={s.code} skill={s} levels={levels} onExclude={() => onExclude(s.code)} />)}
            </ul>
          </div>
        </Section>

        <p className="mt-10 mb-0"><SourceNote>Nguồn: Từ điển kỹ năng GoatCompass, trích từ chính JD bạn dán</SourceNote></p>
      </div>

      <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Độ khớp và bước tiếp theo">
        <div className="card card-pad">
          <p className="t-overline m-0">Độ khớp với JD</p>
          <div className="mt-4 flex items-center gap-5">
            <ReadinessRing percent={readiness.percent} caption="khớp" />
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
          <p className="mt-4 mb-0 text-[13px] text-body">Tính trên mọi kỹ năng JD nhắc tới; kỹ năng chưa đánh giá tính là chưa biết.</p>
        </div>

        <div id="buoc-tiep-theo" className="scroll-mt-24">
          <NextStep skills={skills} levels={levels} readiness={readiness} occupation={result.occupation} />
        </div>
      </aside>

      {/* Màn hẹp: tóm tắt độ khớp dính ở đáy để thấy ngay khi chọn mức. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden" role="status" aria-live="polite">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <ReadinessRing percent={readiness.percent} size={52} />
          <span className="min-w-0 flex-1 text-[14px] leading-snug">
            <strong className="block text-ink">Khớp {readiness.percent}%</strong>
            <span className="text-body">Đã đánh giá {readiness.assessed}/{readiness.total} · đạt {readiness.met}</span>
          </span>
          <a href="#buoc-tiep-theo" className="btn btn-secondary px-3">Gợi ý <ArrowDown aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}

/** Nghề dùng để lấy mức yêu cầu: nghề nhận ra từ JD (mặc định), nghề mục tiêu, hoặc bất kỳ nghề nào. */
function OccupationChooser({ result, request, fetching, onChange }: {
  result: JdAnalysis;
  request: JdAnalysisRequest;
  fetching: boolean;
  onChange: (code: string | null) => void;
}) {
  const id = useId();
  const index = useOccupationIndex();
  const targets = useCareerTargets();
  const names = new Map(index.data.map((o) => [o.code, o.nameVi]));
  const detected = result.detectedOccupations;
  const detectedCodes = new Set(detected.map((o) => o.code));
  const targetCodes = (targets.data ?? []).filter((c) => !detectedCodes.has(c) && names.has(c));
  const others = index.data.filter((o) => !detectedCodes.has(o.code) && !targetCodes.includes(o.code));
  const chosen = result.occupation;

  return (
    <div className="card card-pad mb-10">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="field min-w-[240px] flex-1">
          <label htmlFor={`${id}-occ`} className="field__label">So mức yêu cầu theo nghề</label>
          <select
            id={`${id}-occ`}
            className="input"
            value={request.occupationCode ?? AUTO}
            onChange={(e) => onChange(e.target.value === AUTO ? null : e.target.value)}
            aria-describedby={`${id}-occ-hint`}
          >
            <option value={AUTO}>{detected.length ? `Tự nhận ra: ${detected[0].nameVi}` : 'Tự nhận ra (không thấy nghề nào trong JD)'}</option>
            {detected.length > 1 && (
              <optgroup label="Cũng nhắc trong JD">
                {detected.slice(1).map((o) => <option key={o.code} value={o.code}>{o.nameVi}</option>)}
              </optgroup>
            )}
            {targetCodes.length > 0 && (
              <optgroup label="Nghề mục tiêu của bạn">
                {targetCodes.map((c) => <option key={c} value={c}>{names.get(c)}</option>)}
              </optgroup>
            )}
            {others.length > 0 && (
              <optgroup label="Nghề khác">
                {others.map((o) => <option key={o.code} value={o.code}>{o.nameVi}</option>)}
              </optgroup>
            )}
          </select>
        </div>
        {fetching && (
          <span className="inline-flex h-11 items-center gap-2 text-[14px] text-body" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Đang tính lại…
          </span>
        )}
      </div>
      <p id={`${id}-occ-hint`} className="mt-3 mb-0 text-[14px] text-body">
        {chosen ? (
          <>
            Kỹ năng có trong nghề <Link to={`/occupations/${chosen.code}`} className="font-semibold text-primary">{chosen.nameVi}</Link> lấy
            mức nghề cần; kỹ năng khác lấy mức “{LEVEL_LABEL[2]}”.
            {chosen.evidence && <> Nhận ra từ: <q className="text-ink-2">{chosen.evidence}</q></>}
          </>
        ) : (
          <>Không nhận ra nghề trong JD nên mọi kỹ năng lấy mức “{LEVEL_LABEL[2]}”. Chọn một nghề để so mức sát hơn.</>
        )}
      </p>
    </div>
  );
}

function JdSkillRow({ skill, levels, onExclude }: { skill: JdSkill; levels: SelfLevels; onExclude: () => void }) {
  const setLevel = useSetSelfLevel();
  const you = levels[skill.code];
  const [first, ...more] = skill.evidence;

  return (
    <li className="grid gap-3 border-b border-line px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto_auto_auto] md:items-center md:gap-x-6 md:gap-y-2">
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/skills/${skill.code}`} className="text-[16px] font-semibold text-ink no-underline hover:text-primary">
            {skill.nameVi}
          </Link>
          <ExcludeButton name={skill.nameVi} onClick={onExclude} className="md:hidden" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <KindBadge kind={skill.kind} />
          {skill.essential && <Badge tone="primary">Thiết yếu của nghề</Badge>}
          {skill.levelSource === 'DEFAULT' && <span title="Nghề dùng để so không có kỹ năng này, nên lấy mức mặc định"><Badge>Mức mặc định</Badge></span>}
          {skill.ambiguous && <span title="Cách gọi trong JD khớp nhiều kỹ năng; bỏ kỹ năng này nếu không đúng"><Badge tone="warning">Có thể nhầm</Badge></span>}
        </div>
      </div>
      <div className="flex items-center gap-3 max-md:order-2 md:block">
        <span className="t-caption text-body md:hidden">JD cần</span>
        <LevelTrack level={skill.level} you={you} />
      </div>
      <div className="flex items-center gap-3 max-md:order-2">
        <span className="t-caption text-body md:hidden">Bạn</span>
        <SelfLevelPicker value={you} required={skill.level} label={`Mức của bạn: ${skill.nameVi}`} onChange={(l) => setLevel(skill.code, l)} />
      </div>
      <ExcludeButton name={skill.nameVi} onClick={onExclude} className="max-md:hidden" />
      {first && (
        <p className="m-0 flex gap-1.5 text-[14px] text-body max-md:order-1 md:col-span-4">
          <Quote className="mt-1 h-3.5 w-3.5 flex-none text-muted" aria-hidden="true" />
          <span className="min-w-0">
            <span className="sr-only">Trong JD: </span>{first}
            {more.length > 0 && <span className="text-muted"> (+{more.length} chỗ khác)</span>}
          </span>
        </p>
      )}
    </li>
  );
}

function ExcludeButton({ name, onClick, className = '' }: { name: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`icon-btn flex-none ${className}`} onClick={onClick} aria-label={`Bỏ ${name} khỏi kết quả`} title="Không đúng? Bỏ khỏi kết quả">
      <X aria-hidden="true" />
    </button>
  );
}

function NextStep({ skills, levels, readiness, occupation }: {
  skills: JdSkill[];
  levels: SelfLevels;
  readiness: ReturnType<typeof computeReadiness>;
  occupation: JdAnalysis['occupation'];
}) {
  const unassessed = skills.filter((s) => levels[s.code] === undefined).length;
  const priorities = readiness.gaps.slice(0, 3);

  return (
    <Insight title="Bước tiếp theo">
      {unassessed > 0 && (
        <p className="m-0">
          Chọn mức của bạn ở <strong className="text-ink">{unassessed} kỹ năng</strong> chưa đánh giá
          {readiness.assessed > 0 ? ' để độ khớp chính xác hơn.' : ' để biết mình thiếu gì so với JD này.'}
        </p>
      )}
      {priorities.length > 0 && (
        <>
          <p className={unassessed > 0 ? 'mt-3 mb-0' : 'm-0'}>Nên học trước (ưu tiên kỹ năng học nhanh):</p>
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
          <p className="mt-3 mb-0 text-[13px] text-body">Lộ trình {ROADMAP_WEEKS} tuần cho các kỹ năng này: sắp ra mắt.</p>
        </>
      )}
      {unassessed === 0 && priorities.length === 0 && (
        <p className="m-0">
          Bạn đã đạt mức JD cần ở mọi kỹ năng.{' '}
          {occupation && <>Xem thêm kỹ năng cộng điểm của nghề <Link to={`/occupations/${occupation.code}`} className="font-semibold text-primary">{occupation.nameVi}</Link>.</>}
        </p>
      )}
    </Insight>
  );
}
