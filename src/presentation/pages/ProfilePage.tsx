import { ArrowDown, ArrowUp, Plus, Target, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { candidateSkillNames } from '@/application/analysis';
import { computeReadiness, useClearSelfLevels, useSelfLevels, useSetSelfLevel, type SelfLevel, type SelfLevels } from '@/application/assessment';
import { errorMessage } from '@/application/auth';
import {
  MAX_TARGETS,
  addTarget,
  moveTarget,
  removeTarget,
  useCareerTargets,
  useSetCareerTargets,
} from '@/application/profile';
import { useOccupation, useOccupationIndex, useSkillSearch, type RequiredSkill, type SkillListItem } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { Insight } from '@/presentation/components/Insight';
import { ReadinessRing, SelfLevelPicker } from '@/presentation/components/Level';
import { PageHeader } from '@/presentation/components/PageHeader';
import { EmptyState, ErrorState, RowsSkeleton, Section } from '@/presentation/components/PageState';
import { SearchBox } from '@/presentation/components/SearchBox';
import { SyncBadge, SyncCard } from '@/presentation/components/SyncStatus';
import { FormAlert } from '@/presentation/components/form/FormControls';
import { loginUrl } from '@/presentation/auth-links';
import { LEVEL_LABEL, SKILL_KIND_LABEL, normalizeText } from '@/presentation/labels';

/**
 * Hồ sơ của bạn: nghề mục tiêu (cần đăng nhập) + mức hiện tại ở từng kỹ năng (khách lưu trên trình duyệt,
 * đã đăng nhập lưu vào tài khoản). Cột bên luôn có "Bước tiếp theo".
 */
export function ProfilePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <div className="container page">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Hồ sơ của tôi' }]}
        title="Hồ sơ của bạn"
        meta={<SyncBadge />}
        description="Nghề bạn nhắm tới và mức hiện tại của bạn ở từng kỹ năng: điểm xuất phát để biết mình còn thiếu gì."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0">
          <TargetsSection />
          <SkillsSection />
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-[calc(var(--header-h)+24px)]" aria-label="Bước tiếp theo và nơi lưu hồ sơ">
          <NextStep />
          <SyncCard />
        </aside>
      </div>
    </div>
  );
}

/* ───────────── Nghề mục tiêu ───────────── */

function TargetsSection() {
  const targets = useCareerTargets();
  const save = useSetCareerTargets();
  const codes = targets.data ?? [];

  let body;
  if (targets.isGuest) {
    body = (
      <EmptyState
        icon={<Target aria-hidden="true" />}
        title="Đăng nhập để chọn nghề mục tiêu"
        action={<a href={loginUrl()} className="btn btn-primary">Đăng nhập</a>}
      >
        Chọn tối đa {MAX_TARGETS} nghề bạn muốn làm; GoatCompass luôn cho thấy bạn còn cách từng nghề bao xa.
      </EmptyState>
    );
  } else if (targets.isSessionPending || targets.isPending) {
    body = <RowsSkeleton count={2} label="Đang tải nghề mục tiêu" />;
  } else if (targets.isError) {
    body = <ErrorState error={targets.error} onRetry={() => targets.refetch()} />;
  } else {
    body = (
      <div className="grid gap-3">
        {save.isError && <FormAlert tone="error">{errorMessage(save.error)}</FormAlert>}
        {codes.length > 0 && (
          <ol className="c-stagger m-0 grid list-none gap-3 p-0">
            {codes.map((code, i) => (
              <TargetCard
                key={code}
                code={code}
                index={i}
                total={codes.length}
                busy={save.isPending}
                onMove={(delta) => save.mutate(moveTarget(codes, code, delta))}
                onRemove={() => save.mutate(removeTarget(codes, code))}
              />
            ))}
          </ol>
        )}
        {codes.length < MAX_TARGETS && (
          <OccupationPicker exclude={codes} first={codes.length === 0} disabled={save.isPending} onPick={(c) => save.mutate(addTarget(codes, c))} />
        )}
      </div>
    );
  }

  return (
    <Section
      id="nghe-muc-tieu"
      title="Nghề mục tiêu"
      count={targets.isGuest ? undefined : codes.length}
      description={`Tối đa ${MAX_TARGETS} nghề, nghề đầu tiên là mục tiêu chính. Mức sẵn sàng tính từ kỹ năng của bạn bên dưới.`}
    >
      {body}
    </Section>
  );
}

function TargetCard({ code, index, total, busy, onMove, onRemove }: {
  code: string;
  index: number;
  total: number;
  busy: boolean;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
}) {
  const occupation = useOccupation(code);
  const levels = useSelfLevels();
  const o = occupation.data;

  if (occupation.isPending) return <li className="skeleton h-[128px] rounded-[20px]" aria-hidden="true" />;
  if (!o) return null;

  const r = computeReadiness(o.essentialSkills, levels);
  const next = r.gaps[0];
  const unassessed = r.total - r.assessed;
  const iconBtn = 'icon-btn disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <li className="card card-pad flex flex-wrap items-center gap-x-5 gap-y-4">
      <ReadinessRing percent={r.percent} size={84} />
      <div className="min-w-0 flex-1 basis-[240px]">
        <div className="flex flex-wrap items-center gap-2">
          {index === 0 ? <Badge tone="north">Mục tiêu chính</Badge> : <Badge>Mục tiêu {index + 1}</Badge>}
          <span className="text-[13px] text-body">{o.jobFamily.nameVi}</span>
        </div>
        <Link to={`/occupations/${o.code}`} className="mt-1.5 block text-[18px] font-bold tracking-[-0.01em] text-ink no-underline hover:text-primary">
          {o.nameVi}
        </Link>
        <p className="mt-1 mb-0 text-[14px] text-body">
          Đã đánh giá <span className="t-num text-ink">{r.assessed}/{r.total}</span> kỹ năng thiết yếu · đạt{' '}
          <span className="t-num text-ink">{r.met}</span>
        </p>
        {r.assessed > 0 && next ? (
          <p className="mt-1 mb-0 text-[14px] text-body">
            Nên học trước:{' '}
            <Link to={`/skills/${next.code}`} className="font-semibold text-ink underline decoration-north decoration-2 underline-offset-4 hover:text-primary">
              {next.nameVi}
            </Link>{' '}
            (lên “{LEVEL_LABEL[next.required]}”)
          </p>
        ) : unassessed > 0 ? (
          <p className="mt-1 mb-0 text-[14px]">
            <Link to={`/occupations/${o.code}#tu-danh-gia`} className="font-semibold text-primary">Đánh giá {unassessed} kỹ năng còn lại</Link>
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-1.5">
        <button type="button" className={iconBtn} disabled={busy || index === 0} onClick={() => onMove(-1)} aria-label={`Đưa ${o.nameVi} lên trước`}>
          <ArrowUp aria-hidden="true" />
        </button>
        <button type="button" className={iconBtn} disabled={busy || index === total - 1} onClick={() => onMove(1)} aria-label={`Đưa ${o.nameVi} xuống sau`}>
          <ArrowDown aria-hidden="true" />
        </button>
        <button type="button" className={`${iconBtn} hover:text-danger`} disabled={busy} onClick={onRemove} aria-label={`Bỏ ${o.nameVi} khỏi nghề mục tiêu`}>
          <X aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

function OccupationPicker({ exclude, first, disabled, onPick }: {
  exclude: readonly string[];
  first: boolean;
  disabled: boolean;
  onPick: (code: string) => void;
}) {
  const index = useOccupationIndex();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = normalizeText(query.trim());
    return index.data
      .filter((o) => !exclude.includes(o.code))
      .filter((o) => !q || normalizeText(`${o.nameVi} ${o.nameEn} ${o.familyNameVi}`).includes(q))
      .slice(0, 6);
  }, [index.data, exclude, query]);

  return (
    <div className="card card-pad">
      <p className="t-heading-sm m-0 text-ink">{first ? 'Bạn muốn làm nghề gì?' : 'Thêm nghề mục tiêu'}</p>
      <div className="mt-3">
        <SearchBox placeholder="Tìm nghề, ví dụ: SEO, thương hiệu…" label="Tìm nghề để thêm vào mục tiêu" onChange={setQuery} />
      </div>
      {index.isPending ? (
        <div className="mt-3 grid gap-2" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="skeleton h-12 rounded-[12px]" />)}
        </div>
      ) : matches.length === 0 ? (
        <p className="mt-3 mb-0 text-[14px] text-body">Không có nghề phù hợp. Thử từ khoá khác hoặc <Link to="/job-families" className="font-semibold text-primary">xem theo lĩnh vực</Link>.</p>
      ) : (
        <ul className="m-0 mt-3 grid list-none grid-cols-[minmax(0,1fr)] gap-1 p-0">
          {matches.map((o) => (
            <li key={o.code}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(o.code)}
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] border-0 bg-transparent px-3 py-2 text-left transition-colors hover:bg-surface-subtle disabled:cursor-wait disabled:opacity-60"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold text-ink">{o.nameVi}</span>
                  <span className="text-[13px] text-body">{o.familyNameVi} · {o.essentialSkillCount} kỹ năng thiết yếu</span>
                </span>
                <span className="flex flex-none items-center gap-1 text-[14px] font-semibold text-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" /> Thêm
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────────── Kỹ năng ───────────── */

function SkillsSection() {
  const levels = useSelfLevels();
  const setLevel = useSetSelfLevel();
  const clear = useClearSelfLevels();
  const skills = useSkillSearch('');
  const targets = useCareerTargets();
  const main = useOccupation(targets.data?.[0] ?? '');
  const [confirming, setConfirming] = useState(false);

  const rows = useMemo(() => {
    const names = new Map((skills.data ?? []).map((s) => [s.code, s.nameVi]));
    const remembered = candidateSkillNames();
    return Object.entries(levels)
      .map(([code, level]) => ({
        code,
        level,
        name: names.get(code) ?? remembered[code] ?? code,
        // Chưa có trong từ điển công khai: kỹ năng tự thêm từ JD, chưa kiểm duyệt (chưa có trang riêng)
        candidate: skills.data !== undefined && !names.has(code),
      }))
      .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name, 'vi'));
  }, [levels, skills.data]);

  return (
    <Section
      id="ho-so-ky-nang"
      title="Kỹ năng của bạn"
      count={rows.length}
      description="Đánh giá mỗi kỹ năng một lần, dùng cho mọi nghề. Chọn ô theo thang Cơ bản → Chuyên gia; bấm lại mức đang chọn để bỏ."
      action={
        rows.length > 0 &&
        (confirming ? (
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] text-body">Xoá toàn bộ đánh giá?</span>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>Huỷ</button>
            <button type="button" className="btn bg-danger text-white" onClick={() => { clear(); setConfirming(false); }}>Xoá</button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost text-danger hover:bg-danger-soft" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden="true" /> Xoá đánh giá
          </button>
        ))
      }
    >
      <SkillAdder
        levels={levels}
        catalog={skills.data}
        suggestions={main.data?.essentialSkills ?? []}
        suggestionSource={main.data?.nameVi}
        onAssess={setLevel}
      />

      {rows.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="Bạn chưa đánh giá kỹ năng nào" action={<Link to="/job-families" className="btn btn-secondary">Hoặc chọn một nghề để bắt đầu</Link>}>
            Tìm kỹ năng bạn có ở ô bên trên và chọn mức của bạn; mọi đánh giá trên các trang nghề cũng gom về đây.
          </EmptyState>
        </div>
      ) : (
        <ul className="card c-stagger m-0 mt-4 list-none overflow-hidden p-0" aria-label="Kỹ năng đã đánh giá">
          {rows.map((r) => (
            <li key={r.code} className="flex min-h-[64px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0">
              {r.candidate ? (
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="truncate text-[16px] font-semibold text-ink">{r.name}</span>
                  <span title="Kỹ năng GoatCompass thêm từ JD bạn phân tích, chưa được kiểm duyệt"><Badge tone="north">Mới · chưa kiểm duyệt</Badge></span>
                </span>
              ) : (
                <Link to={`/skills/${r.code}`} className="min-w-0 truncate text-[16px] font-semibold text-ink no-underline hover:text-primary">{r.name}</Link>
              )}
              <SelfLevelPicker value={r.level} label={`Mức của bạn: ${r.name}`} onChange={(l) => setLevel(r.code, l)} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/**
 * Thêm kỹ năng trực tiếp: tìm trong từ điển (không phân biệt dấu) rồi chọn mức là xong. Chưa gõ gì thì gợi ý kỹ năng
 * thiết yếu chưa đánh giá của nghề mục tiêu chính.
 */
function SkillAdder({ levels, catalog, suggestions, suggestionSource, onAssess }: {
  levels: SelfLevels;
  catalog: readonly SkillListItem[] | undefined;
  suggestions: readonly RequiredSkill[];
  suggestionSource?: string;
  onAssess: (code: string, level: SelfLevel) => void;
}) {
  const [query, setQuery] = useState('');
  const q = normalizeText(query.trim());

  const items = useMemo(() => {
    if (q) {
      return (catalog ?? [])
        .filter((s) => !s.deprecated && levels[s.code] === undefined)
        .filter((s) => normalizeText(`${s.nameVi} ${s.nameEn}`).includes(q))
        .slice(0, 6)
        .map((s) => ({ code: s.code, nameVi: s.nameVi, kind: s.kind }));
    }
    return suggestions.filter((s) => levels[s.code] === undefined).slice(0, 4).map((s) => ({ code: s.code, nameVi: s.nameVi, kind: s.kind }));
  }, [q, catalog, suggestions, levels]);

  return (
    <div className="card card-pad">
      <p className="t-heading-sm m-0 text-ink">Thêm kỹ năng bạn có</p>
      <div className="mt-3">
        <SearchBox placeholder="Tìm kỹ năng, ví dụ: Excel, SEO, viết nội dung…" label="Tìm kỹ năng để thêm vào hồ sơ" onChange={setQuery} />
      </div>
      {items.length > 0 && (
        <>
          <p className="mt-4 mb-1 text-[13px] font-semibold text-body">
            {q ? 'Chọn mức của bạn để thêm vào hồ sơ' : `Chưa đánh giá trong nghề ${suggestionSource ?? 'mục tiêu chính'}`}
          </p>
          <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0">
            {items.map((s) => (
              <li key={s.code} className="flex min-h-[56px] flex-wrap items-center justify-between gap-3 border-b border-line py-2 last:border-b-0">
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold text-ink">{s.nameVi}</span>
                  <span className="text-[13px] text-body">{SKILL_KIND_LABEL[s.kind]}</span>
                </span>
                <SelfLevelPicker value={undefined} label={`Mức của bạn: ${s.nameVi}`} onChange={(l) => l !== null && onAssess(s.code, l)} />
              </li>
            ))}
          </ul>
        </>
      )}
      {q && items.length === 0 && catalog && (
        <p className="mt-3 mb-0 text-[14px] text-body">Không tìm thấy kỹ năng chưa đánh giá nào khớp “{query.trim()}”.</p>
      )}
    </div>
  );
}

/* ───────────── Bước tiếp theo ───────────── */

function NextStep() {
  const targets = useCareerTargets();
  const levels = useSelfLevels();
  const mainCode = targets.data?.[0] ?? '';
  const main = useOccupation(mainCode);
  const assessedCount = Object.keys(levels).length;
  const link = 'font-semibold text-ink underline decoration-north decoration-2 underline-offset-4 hover:text-primary';

  let content;
  if (targets.isGuest) {
    content =
      assessedCount === 0 ? (
        <p className="m-0">Mở một nghề bạn quan tâm và chọn mức của bạn ở từng kỹ năng. <Link to="/job-families" className={link}>Khám phá nghề</Link></p>
      ) : (
        <p className="m-0">
          Bạn đã đánh giá {assessedCount} kỹ năng. <a href={loginUrl()} className={link}>Đăng nhập</a> để lưu vào tài khoản và chọn nghề mục tiêu.
        </p>
      );
  } else if (targets.isSessionPending || targets.isPending || (mainCode && main.isPending)) {
    content = <span className="skeleton block h-12 rounded-[10px]" aria-hidden="true" />;
  } else if (!main.data) {
    content = <p className="m-0">Chọn một nghề mục tiêu để biết mình còn thiếu gì. <a href="#nghe-muc-tieu" className={link}>Chọn nghề</a></p>;
  } else {
    const o = main.data;
    const r = computeReadiness(o.essentialSkills, levels);
    const top = r.gaps.slice(0, 3);
    content =
      r.assessed === 0 ? (
        <p className="m-0">
          Đánh giá {r.total} kỹ năng thiết yếu của <Link to={`/occupations/${o.code}#tu-danh-gia`} className={link}>{o.nameVi}</Link> để biết mình đang ở đâu.
        </p>
      ) : top.length > 0 ? (
        <>
          <p className="m-0">Để tiến gần <strong className="text-ink">{o.nameVi}</strong>, nên học trước:</p>
          <ol className="mt-2 mb-0 grid gap-1.5 pl-5">
            {top.map((g) => (
              <li key={g.code}>
                <Link to={`/skills/${g.code}`} className={link}>{g.nameVi}</Link>
                <span className="text-[13px] text-body"> · lên “{LEVEL_LABEL[g.required]}”{g.acquisition === 'QUICK' && g.weeksToWorking ? ` · ~${g.weeksToWorking} tuần` : ''}</span>
              </li>
            ))}
          </ol>
        </>
      ) : r.assessed < r.total ? (
        <p className="m-0">
          Các kỹ năng đã đánh giá đều đạt yêu cầu. Đánh giá nốt {r.total - r.assessed} kỹ năng của{' '}
          <Link to={`/occupations/${o.code}#tu-danh-gia`} className={link}>{o.nameVi}</Link>.
        </p>
      ) : (
        <p className="m-0">
          Bạn đã đạt mức nghề cần ở mọi kỹ năng thiết yếu của <Link to={`/occupations/${o.code}`} className={link}>{o.nameVi}</Link>. Xem thêm kỹ năng
          cộng điểm và chứng chỉ để nổi bật hơn.
        </p>
      );
  }

  return <Insight title="Bước tiếp theo">{content}</Insight>;
}
