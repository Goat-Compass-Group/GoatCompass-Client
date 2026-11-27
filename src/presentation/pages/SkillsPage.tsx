import { useSearchParams, Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { SKILL_KINDS, useSkillSearch, type SkillKind } from '@/application/taxonomy';
import { Badge } from '@/presentation/components/Badge';
import { ErrorState, Loading } from '@/presentation/components/PageState';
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
  }, [debounced]);

  const setKind = (value: SkillKind | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set('kind', value);
    else next.delete('kind');
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => (skills.data ?? []).filter((s) => !kind || s.kind === kind), [skills.data, kind]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900">Kỹ năng</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Kỹ năng dùng chung mọi lĩnh vực. Tìm bằng tên hoặc cách gọi thường gặp trong JD, có dấu hay không dấu đều được.
      </p>

      <div className="mt-6 max-w-xl">
        <SearchBox initialValue={query} placeholder="Ví dụ: quang cao facebook, GA4, kế toán thuế…" onChange={setQuery} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Lọc theo loại kỹ năng">
        <FilterChip active={!kind} onClick={() => setKind(null)}>
          Tất cả
        </FilterChip>
        {SKILL_KINDS.map((k) => (
          <FilterChip key={k} active={kind === k} onClick={() => setKind(k)}>
            {SKILL_KIND_LABEL[k]}
          </FilterChip>
        ))}
      </div>

      {skills.isPending && <Loading />}
      {skills.isError && <ErrorState error={skills.error} onRetry={() => skills.refetch()} />}
      {skills.data && (
        <>
          <p className="mt-6 text-sm text-slate-500" aria-live="polite">
            {visible.length} kỹ năng
          </p>
          {visible.length === 0 ? (
            <p className="py-16 text-center text-slate-500">Không có kỹ năng nào khớp. Thử từ khoá khác hoặc bỏ bộ lọc.</p>
          ) : (
            <ul className={`mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${skills.isPlaceholderData ? 'opacity-60' : ''}`}>
              {visible.map((s) => (
                <li key={s.code}>
                  <Link
                    to={`/skills/${s.code}`}
                    className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 transition hover:border-primary/40 hover:shadow-sm"
                  >
                    <span className="font-medium text-slate-900 group-hover:text-primary">{s.nameVi}</span>
                    <span className="text-xs text-slate-500">{s.nameEn}</span>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      <KindBadge kind={s.kind} />
                      <AcquisitionBadge acquisition={s.acquisition} weeks={s.weeksToWorking} />
                      {s.deprecated && <Badge tone="warning">Đã ngừng dùng</Badge>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
        active ? 'bg-primary text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  );
}
