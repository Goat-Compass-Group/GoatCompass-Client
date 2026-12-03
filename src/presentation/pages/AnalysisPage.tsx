import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, Award, FilePenLine, FileSearch, Loader2, LogIn, Quote, RotateCcw, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  JD_MAX_LENGTH,
  useJdAnalysis,
  type CredentialKind,
  type JdAnalysis,
  type JdAnalysisRequest,
  type JdCredential,
  type JdSkill,
} from '@/application/analysis';
import { computeReadiness, useSelfLevels, useSetSelfLevel, type SelfLevels } from '@/application/assessment';
import { useCurrentUser } from '@/application/auth';
import { useCareerTargets } from '@/application/profile';
import { ROADMAP_WEEKS, useOccupationIndex } from '@/application/taxonomy';
import { loginUrl, registerUrl } from '@/presentation/auth-links';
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
 * Phân tích JD (cần đăng nhập): dán mô tả công việc → AI + từ điển rút ra nghề, kỹ năng, mức yêu cầu, bằng cấp/chứng
 * chỉ, mỗi mục kèm câu trích từ JD → so với mức tự đánh giá của bạn bằng cùng công thức mức sẵn sàng của trang nghề.
 * Không lưu nội dung JD.
 */
export function AnalysisPage() {
  const initial = useMemo(readDraft, []);
  const [text, setText] = useState(initial.text);
  const [request, setRequest] = useState<JdAnalysisRequest | null>(initial.request);
  const [editing, setEditing] = useState(initial.request === null);
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  const me = useCurrentUser();
  const signedIn = Boolean(me.data);
  const analysis = useJdAnalysis(signedIn ? request : null);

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
        description="Dán mô tả công việc để xem JD cần những kỹ năng gì, ở mức nào, và bạn còn thiếu gì. JD được gửi cho AI đọc rồi bỏ, không lưu lại."
      />

      {me.isPending ? (
        <RowsSkeleton count={3} label="Đang tải" />
      ) : request !== null && !editing ? (
        <>
          <JdSummary text={request.text} onEdit={() => setEditing(true)} onReset={() => { setText(''); setRequest(null); setEditing(true); }} />
          {!signedIn ? (
            <div className="mt-8"><LoginPrompt /></div>
          ) : analysis.isPending ? (
            <div className="mt-8">
              <p className="mt-0 mb-4 inline-flex items-center gap-2 text-[15px] text-body" role="status">
                <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
                AI đang đọc JD và đối chiếu từ điển, thường mất 15–40 giây…
              </p>
              <RowsSkeleton count={5} label="Đang phân tích JD" />
            </div>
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
              onRetry={() => analysis.refetch()}
            />
          )}
        </>
      ) : (
        <JdInput
          text={text}
          signedIn={signedIn}
          onChange={setText}
          onSubmit={submit}
          onCancel={request ? () => { setText(request.text); setEditing(false); } : undefined}
        />
      )}
    </div>
  );
}

/* ───────────── Nhập JD ───────────── */

function JdInput({ text, signedIn, onChange, onSubmit, onCancel }: {
  text: string;
  signedIn: boolean;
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
          {signedIn ? (
            <button type="submit" className="btn btn-primary" disabled={!text.trim() || tooLong}>
              <FileSearch aria-hidden="true" /> Phân tích
            </button>
          ) : (
            <a href={loginUrl()} className="btn btn-primary"><LogIn aria-hidden="true" /> Đăng nhập để phân tích</a>
          )}
          {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Huỷ</button>}
          {!text.trim() && (
            <button type="button" className="btn btn-ghost" onClick={() => onChange(SAMPLE_JD)}>Dùng JD mẫu</button>
          )}
        </div>
        {!signedIn && (
          <p className="mt-4 mb-0 text-[14px] text-body">
            Phân tích JD cần tài khoản (miễn phí) vì mỗi lượt có dùng AI. JD bạn dán vẫn được giữ lại sau khi đăng nhập.{' '}
            <a href={registerUrl()} className="font-semibold text-primary">Tạo tài khoản</a>
          </p>
        )}
      </form>

      <aside className="grid gap-4" aria-label="Cách phân tích">
        <Insight title="Cách GoatCompass đọc JD">
          <ol className="m-0 grid gap-2 pl-5">
            <li>AI đọc JD, tìm nghề, kỹ năng, bằng cấp và chứng chỉ. Mỗi mục phải kèm câu trích nguyên văn từ JD, không trích được thì bỏ.</li>
            <li>Đối chiếu với từ điển kỹ năng. Mục từ điển chưa có được thêm vào với nhãn “Mới · chưa kiểm duyệt”.</li>
            <li>Mức yêu cầu đọc từ JD (“thành thạo”, số năm kinh nghiệm); JD không nói thì lấy theo nghề.</li>
          </ol>
        </Insight>
      </aside>
    </div>
  );
}

/** Khách dán JD xong (hoặc phiên hết hạn): mời đăng nhập, JD vẫn giữ trong phiên trình duyệt. */
function LoginPrompt() {
  return (
    <EmptyState
      title="Đăng nhập để phân tích JD này"
      action={
        <span className="flex flex-wrap justify-center gap-2">
          <a href={loginUrl()} className="btn btn-primary"><LogIn aria-hidden="true" /> Đăng nhập</a>
          <a href={registerUrl()} className="btn btn-secondary">Tạo tài khoản</a>
        </span>
      }
    >
      Mỗi lượt phân tích có dùng AI nên cần tài khoản (miễn phí). JD bạn đã dán vẫn còn sau khi đăng nhập.
    </EmptyState>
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

function Result({ result, request, fetching, onChangeOccupation, excluded, onExclude, onRestore, onRetry }: {
  result: JdAnalysis;
  request: JdAnalysisRequest;
  fetching: boolean;
  onChangeOccupation: (code: string | null) => void;
  excluded: ReadonlySet<string>;
  onExclude: (code: string) => void;
  onRestore: () => void;
  onRetry: () => void;
}) {
  const levels = useSelfLevels();
  const skills = result.skills.filter((s) => !excluded.has(s.code));
  const readiness = computeReadiness(skills, levels);
  const candidates = new Set(result.skills.filter((s) => s.candidate).map((s) => s.code));

  if (result.skills.length === 0) {
    return (
      <div className="mt-8 grid gap-4">
        <AiNotice ai={result.ai} onRetry={onRetry} />
        <EmptyState title="Chưa nhận ra kỹ năng nào trong JD này">
          {result.ai === 'USED'
            ? 'JD này không nêu kỹ năng hay yêu cầu cụ thể nào mà AI trích được câu làm bằng chứng. Thử dán đủ phần “Yêu cầu” của tin tuyển dụng.'
            : 'Từ điển chỉ nhận những kỹ năng đã có, không đoán. JD có thể thuộc lĩnh vực chưa có trong từ điển, hoặc dùng cách gọi chưa được thêm vào.'}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="min-w-0">
        {result.ai !== 'USED' && <div className="mb-6"><AiNotice ai={result.ai} onRetry={onRetry} /></div>}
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

        {result.credentials.length > 0 && <CredentialsSection credentials={result.credentials} />}

        <p className="mt-10 mb-0">
          <SourceNote>
            {result.ai === 'USED'
              ? 'Nguồn: AI (Claude) đọc JD bạn dán, đối chiếu Từ điển kỹ năng GoatCompass; mỗi mục kèm câu trích từ JD'
              : 'Nguồn: Từ điển kỹ năng GoatCompass, trích từ chính JD bạn dán'}
          </SourceNote>
        </p>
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
          <NextStep skills={skills} levels={levels} readiness={readiness} occupation={result.occupation} candidates={candidates} />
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
        {result.ai === 'USED' && 'Mức yêu cầu ưu tiên đọc từ chính JD. '}
        {chosen ? (
          <>
            {result.ai === 'USED' ? 'Kỹ năng JD không nói rõ mức thì lấy mức nghề ' : 'Kỹ năng có trong nghề '}
            {chosen.candidate ? (
              <strong className="font-semibold text-ink">{chosen.nameVi}</strong>
            ) : (
              <Link to={`/occupations/${chosen.code}`} className="font-semibold text-primary">{chosen.nameVi}</Link>
            )}
            {result.ai === 'USED' ? ' cần' : ' lấy mức nghề cần'}; còn lại lấy mức “{LEVEL_LABEL[2]}”.
            {chosen.candidate && <> <CandidateBadge what="nghề" /></>}
            {chosen.evidence && <> Nhận ra từ: <q className="text-ink-2">{chosen.evidence}</q></>}
          </>
        ) : (
          <>Không nhận ra nghề trong JD nên kỹ năng không rõ mức lấy mức “{LEVEL_LABEL[2]}”. Chọn một nghề để so mức sát hơn.</>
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
          {skill.candidate ? (
            <span className="text-[16px] font-semibold text-ink">{skill.nameVi}</span>
          ) : (
            <Link to={`/skills/${skill.code}`} className="text-[16px] font-semibold text-ink no-underline hover:text-primary">
              {skill.nameVi}
            </Link>
          )}
          <ExcludeButton name={skill.nameVi} onClick={onExclude} className="md:hidden" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <KindBadge kind={skill.kind} />
          {skill.candidate && <CandidateBadge what="kỹ năng" />}
          {skill.levelSource === 'JD'
            ? skill.essential
              ? <Badge tone="primary">JD bắt buộc</Badge>
              : <span title="JD ghi là ưu tiên / lợi thế"><Badge>Ưu tiên</Badge></span>
            : skill.essential && <Badge tone="primary">Thiết yếu của nghề</Badge>}
          {skill.levelSource === 'DEFAULT' && <span title="JD không nói rõ mức và nghề dùng để so không có kỹ năng này, nên lấy mức mặc định"><Badge>Mức mặc định</Badge></span>}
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

function NextStep({ skills, levels, readiness, occupation, candidates }: {
  skills: JdSkill[];
  levels: SelfLevels;
  readiness: ReturnType<typeof computeReadiness>;
  occupation: JdAnalysis['occupation'];
  candidates: ReadonlySet<string>;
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
                {candidates.has(g.code) ? (
                  <strong className="font-semibold text-ink">{g.nameVi}</strong>
                ) : (
                  <Link to={`/skills/${g.code}`} className="font-semibold text-ink underline decoration-north decoration-2 underline-offset-4 hover:text-primary">
                    {g.nameVi}
                  </Link>
                )}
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
          {occupation && !occupation.candidate && <>Xem thêm kỹ năng cộng điểm của nghề <Link to={`/occupations/${occupation.code}`} className="font-semibold text-primary">{occupation.nameVi}</Link>.</>}
        </p>
      )}
    </Insight>
  );
}

/** Mục hệ thống vừa thêm từ JD, chưa được kiểm duyệt: chưa có trang riêng trong từ điển. */
function CandidateBadge({ what }: { what: string }) {
  return (
    <span title={`GoatCompass vừa thêm ${what} này từ JD, chưa được kiểm duyệt. Bỏ khỏi kết quả nếu thấy không đúng.`}>
      <Badge tone="north" icon={<Sparkles aria-hidden="true" />}>Mới · chưa kiểm duyệt</Badge>
    </span>
  );
}

/** Kết quả chỉ từ từ điển: nói rõ vì sao (chưa bật AI hoặc AI lỗi) để người dùng biết kết quả có thể thiếu. */
function AiNotice({ ai, onRetry }: { ai: JdAnalysis['ai']; onRetry: () => void }) {
  if (ai === 'USED') return null;
  return (
    <div className="card flex flex-wrap items-center gap-3 border-l-[3px] border-l-warning px-5 py-3 text-[14px] text-body" role="status">
      <span className="min-w-0 flex-1">
        {ai === 'FAILED'
          ? 'AI tạm thời không phản hồi nên kết quả dưới đây chỉ từ từ điển kỹ năng, có thể thiếu kỹ năng.'
          : 'Chưa bật AI nên chỉ dò được kỹ năng đã có trong từ điển; JD ngoài các lĩnh vực đã có sẽ nhận ra được ít kỹ năng.'}
      </span>
      {ai === 'FAILED' && <button type="button" className="btn btn-secondary" onClick={onRetry}><RotateCcw aria-hidden="true" /> Thử lại</button>}
    </div>
  );
}

const CREDENTIAL_KIND: Record<CredentialKind, string> = {
  DEGREE: 'Bằng cấp',
  CERTIFICATE: 'Chứng chỉ',
  LICENSE: 'Giấy phép hành nghề',
};

function CredentialsSection({ credentials }: { credentials: JdCredential[] }) {
  return (
    <Section
      id="bang-cap-jd"
      title="Bằng cấp, chứng chỉ JD nhắc tới"
      count={credentials.length}
      description="Không tính vào độ khớp kỹ năng; tự kiểm tra xem bạn đã có chưa."
    >
      <ul className="card c-stagger m-0 list-none overflow-hidden p-0">
        {credentials.map((c) => (
          <li key={c.code} className="grid gap-1.5 border-b border-line px-5 py-4 last:border-b-0">
            <div className="flex flex-wrap items-center gap-2">
              <Award className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
              <span className="text-[16px] font-semibold text-ink">{c.nameVi}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge>{CREDENTIAL_KIND[c.kind]}</Badge>
              {c.required ? <Badge tone="primary">JD bắt buộc</Badge> : <Badge>Ưu tiên</Badge>}
              {c.candidate && <CandidateBadge what="mục" />}
            </div>
            <p className="m-0 flex gap-1.5 text-[14px] text-body">
              <Quote className="mt-1 h-3.5 w-3.5 flex-none text-muted" aria-hidden="true" />
              <span className="min-w-0"><span className="sr-only">Trong JD: </span>{c.evidence}</span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
