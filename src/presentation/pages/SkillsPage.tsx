import { ArrowRight, SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SKILL_KINDS, useSkillSearch, type SkillKind } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { PageHeader } from '@/presentation/components/PageHeader';
import { CardsSkeleton, EmptyState, ErrorState } from '@/presentation/components/PageState';
import { SearchBox } from '@/presentation/components/SearchBox';
import { AcquisitionBadge, KindBadge } from '@/presentation/components/SkillBadges';
import { SKILL_KIND_LABEL } from '@/presentation/labels';

/** Đợi người dùng ngừng gõ một chút rồi mới tìm, tránh gọi API mỗi phím. */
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
  const debounced = useDebounced(query);
  const skills = useSkillSearch(debounced);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const setKind = (value: SkillKind | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set('kind', value);
    else next.delete('kind');
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => (skills.data ?? []).filter((s) => !kind || s.kind === kind), [skills.data, kind]);
  const filtered = !!debounced || !!kind;

  return (
    <div className="page-container page-block">
      <PageHeader
        crumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Kỹ năng' }]}
        title="Kỹ năng"
        description="Từ điển kỹ năng dùng chung mọi lĩnh vực. Tìm bằng tên hoặc cách gọi thường gặp trong JD, có dấu hay không dấu đều được."
      />

      {/* Thanh lọc trên nền trắng bo 16: tìm kiếm + chip loại kỹ năng + số kết quả. */}
      <div className="card mb-6 grid gap-4 p-4 sm:p-5">
        <div className="max-w-2xl">
          <SearchBox initialValue={query} placeholder="Ví dụ: quang cao facebook, GA4, kế toán thuế…" onChange={setQuery} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="chip-row min-w-0 flex-1" role="group" aria-label="Lọc theo loại kỹ năng">
            <button type="button" className="chip" aria-pressed={!kind} onClick={() => setKind(null)}>
              Tất cả
            </button>
            {SKILL_KINDS.map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
                {SKILL_KIND_LABEL[k]}
              </button>
            ))}
          </div>
          {skills.data && (
            <p className="m-0 text-[14px] font-bold text-body" aria-live="polite">
              <span className="t-numeric text-ink">{visible.length}</span> kỹ năng
            </p>
          )}
        </div>
      </div>

      {skills.isPending ? (
        <CardsSkeleton count={8} label="Đang tải kỹ năng" />
      ) : skills.isError ? (
        <ErrorState error={skills.error} onRetry={() => skills.refetch()} compact />
      ) : visible.length === 0 ? (
        <EmptyState
          title={filtered ? 'Không có kỹ năng nào khớp' : 'Chưa có kỹ năng nào'}
          icon={<SearchX aria-hidden="true" />}
          action={
            filtered ? (
              <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setKind(null); }}>
                Xoá bộ lọc
              </button>
            ) : undefined
          }
        >
          {filtered ? 'Thử từ khoá khác hoặc bỏ bộ lọc loại kỹ năng.' : 'Kỹ năng sẽ hiện ở đây khi dữ liệu được công bố.'}
        </EmptyState>
      ) : (
        <ul
          aria-busy={skills.isPlaceholderData}
          className={`goat-stagger m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4 p-0 transition-opacity duration-200 ${
            skills.isPlaceholderData ? 'pointer-events-none opacity-55' : ''
          }`}
        >
          {visible.map((s) => (
            <li key={s.code}>
              <Link to={`/skills/${s.code}`} className="card card-pad card-interactive group flex h-full flex-col gap-1">
                <span className="t-heading-sm truncate text-ink group-hover:text-primary">{s.nameVi}</span>
                <span className="t-caption truncate text-body">{s.nameEn}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  <KindBadge kind={s.kind} />
                  <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
                  {s.deprecated && <Badge tone="warning">Đã ngừng dùng</Badge>}
                </span>
                <span className="mt-auto flex items-center justify-end pt-3 text-primary">
                  <ArrowRight className="h-[18px] w-[18px] transition-[translate] duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
