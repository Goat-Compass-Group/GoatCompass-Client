import { ChevronRight, SearchX, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelfLevels } from '@/application/assessment';
import { SKILL_KINDS, useSkillSearch, type SkillKind } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { PageHeader } from '@/presentation/components/PageHeader';
import { EmptyState, ErrorState, RowsSkeleton } from '@/presentation/components/PageState';
import { SearchBox } from '@/presentation/components/SearchBox';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { SELF_LEVEL_LABEL, SKILL_KIND_LABEL } from '@/presentation/labels';

function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function SkillsPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const kind = (params.get('kind') as SkillKind | null) ?? null;
  const quickOnly = params.get('quick') === '1';
  const assessedOnly = params.get('mine') === '1';
  const debounced = useDebounced(query);
  const skills = useSkillSearch(debounced);
  const levels = useSelfLevels();

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    setParam('q', debounced || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const visible = useMemo(
    () =>
      (skills.data ?? []).filter(
        (s) => (!kind || s.kind === kind) && (!quickOnly || s.acquisition === 'QUICK') && (!assessedOnly || levels[s.code] !== undefined),
      ),
    [skills.data, kind, quickOnly, assessedOnly, levels],
  );
  const filtered = !!debounced || !!kind || quickOnly || assessedOnly;

  return (
    <div className="container page">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Kỹ năng' }]}
        title="Từ điển kỹ năng"
        description="Kỹ năng dùng chung mọi ngành, kèm thời gian học và cách tin tuyển dụng thường gọi. Tìm có dấu hay không dấu đều được."
      />

      <div className="mb-6 grid gap-4">
        <div className="max-w-xl">
          <SearchBox initialValue={query} large label="Tìm kỹ năng" placeholder="Ví dụ: chạy ads fb, GA4, kế toán thuế…" onChange={setQuery} />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc kỹ năng">
          <button type="button" className="chip" aria-pressed={!kind} onClick={() => setParam('kind', null)}>Tất cả</button>
          {SKILL_KINDS.map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setParam('kind', kind === k ? null : k)}>
              {SKILL_KIND_LABEL[k]}
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
          <button type="button" className="chip" aria-pressed={quickOnly} onClick={() => setParam('quick', quickOnly ? null : '1')}>
            <Zap aria-hidden="true" /> Học nhanh
          </button>
          <button type="button" className="chip" aria-pressed={assessedOnly} onClick={() => setParam('mine', assessedOnly ? null : '1')}>
            Đã tự đánh giá
          </button>
        </div>
      </div>

      {skills.isPending ? (
        <RowsSkeleton count={8} label="Đang tải kỹ năng" />
      ) : skills.isError ? (
        <ErrorState error={skills.error} onRetry={() => skills.refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={filtered ? 'Không có kỹ năng nào khớp' : 'Chưa có kỹ năng nào'}
          icon={<SearchX aria-hidden="true" />}
          action={filtered ? <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setParams({}, { replace: true }); }}>Xoá bộ lọc</button> : undefined}
        >
          {filtered ? 'Thử cách gọi khác (như trong tin tuyển dụng) hoặc bỏ bớt bộ lọc.' : 'Kỹ năng sẽ hiện ở đây khi dữ liệu được công bố.'}
        </EmptyState>
      ) : (
        <>
          <p className="mt-0 mb-3 text-[14px] text-body" aria-live="polite">
            <span className="t-num text-ink">{visible.length}</span> kỹ năng
          </p>
          <ul
            aria-busy={skills.isPlaceholderData}
            className={`card c-stagger m-0 list-none overflow-hidden p-0 transition-opacity duration-200 ${skills.isPlaceholderData ? 'opacity-55' : ''}`}
          >
            {visible.map((s) => {
              const you = levels[s.code];
              return (
                <li key={s.code} className="border-b border-line last:border-b-0">
                  <Link to={`/skills/${s.code}`} className="group grid min-h-[68px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3 text-inherit no-underline hover:bg-surface-subtle sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] font-semibold text-ink group-hover:text-primary">{s.nameVi}</span>
                      <span className="block truncate text-[14px] text-body">{s.nameEn}</span>
                    </span>
                    <span className="hidden flex-wrap justify-end gap-1.5 sm:flex">
                      <KindBadge kind={s.kind} />
                      <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
                      {s.deprecated && <Badge tone="warning">Ngừng dùng</Badge>}
                    </span>
                    <span className="hidden w-[120px] text-right text-[13px] font-semibold sm:block">
                      {you === undefined ? <span className="text-muted">Chưa đánh giá</span> : <span className="text-north-ink">Bạn: {SELF_LEVEL_LABEL[you]}</span>}
                    </span>
                    <ChevronRight className="h-5 w-5 text-muted transition-[translate] duration-150 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
