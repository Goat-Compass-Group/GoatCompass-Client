import { ArrowRight, Briefcase, CornerDownLeft, FileText, Search, Sparkles } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useOccupationIndex, useSkillSearch } from '@/application/taxonomy';
import { normalizeText, SKILL_KIND_LABEL } from '@/presentation/labels';

interface PaletteApi {
  open: (query?: string) => void;
}

const PaletteContext = createContext<PaletteApi | null>(null);

export function useCommandPalette(): PaletteApi {
  const api = useContext(PaletteContext);
  if (!api) throw new Error('Thiếu CommandPaletteProvider');
  return api;
}

/**
 * Bảng lệnh tìm nhanh (Ctrl/⌘ K hoặc "/"): nghề, kỹ năng, trang. Điều khiển bằng bàn phím: ↑ ↓ chọn, Enter mở, Esc đóng.
 */
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; query: string }>({ open: false, query: '' });
  const open = useCallback((query = '') => setState({ open: true, query }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = !!target?.closest('input, textarea, [contenteditable="true"]');
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setState((s) => ({ open: !s.open, query: '' }));
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const api = useMemo(() => ({ open }), [open]);
  return (
    <PaletteContext.Provider value={api}>
      {children}
      {state.open && createPortal(<Palette initialQuery={state.query} onClose={close} />, document.body)}
    </PaletteContext.Provider>
  );
}

interface Item {
  id: string;
  group: 'Nghề' | 'Kỹ năng' | 'Trang';
  title: string;
  hint: string;
  to: string;
}

const PAGES: Item[] = [
  { id: 'p-home', group: 'Trang', title: 'Trang chủ', hint: 'Bắt đầu', to: '/' },
  { id: 'p-families', group: 'Trang', title: 'Khám phá nghề theo lĩnh vực', hint: 'Lĩnh vực', to: '/job-families' },
  { id: 'p-skills', group: 'Trang', title: 'Từ điển kỹ năng', hint: 'Kỹ năng', to: '/skills' },
  { id: 'p-analysis', group: 'Trang', title: 'Phân tích JD: dán tin tuyển dụng, xem mình thiếu gì', hint: 'JD', to: '/analysis' },
  { id: 'p-profile', group: 'Trang', title: 'Hồ sơ của tôi: nghề mục tiêu, kỹ năng', hint: 'Hồ sơ', to: '/profile' },
  { id: 'p-account', group: 'Trang', title: 'Tài khoản, đổi mật khẩu', hint: 'Tài khoản', to: '/account' },
];

function useDebounced<T>(value: T, delay = 150): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function Palette({ initialQuery, onClose }: { initialQuery: string; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState(0);
  const debounced = useDebounced(query.trim());
  const occupations = useOccupationIndex();
  const skills = useSkillSearch(debounced);
  const list = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(document.activeElement);

  useEffect(() => {
    const previous = returnFocus.current;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  const items = useMemo<Item[]>(() => {
    const q = normalizeText(query);
    const jobs = occupations.data
      .filter((o) => !q || normalizeText(`${o.nameVi} ${o.nameEn} ${o.familyNameVi}`).includes(q))
      .slice(0, q ? 6 : 4)
      .map<Item>((o) => ({ id: `o-${o.code}`, group: 'Nghề', title: o.nameVi, hint: o.familyNameVi, to: `/occupations/${o.code}` }));
    const skillItems = debounced
      ? [...(skills.data ?? [])]
          // Tên khớp trực tiếp lên trước; còn lại là khớp theo cách gọi khác (alias) trong JD.
          .sort((a, b) => Number(normalizeText(b.nameVi).includes(q)) - Number(normalizeText(a.nameVi).includes(q)))
          .slice(0, 8)
          .map<Item>((s) => ({ id: `s-${s.code}`, group: 'Kỹ năng', title: s.nameVi, hint: SKILL_KIND_LABEL[s.kind], to: `/skills/${s.code}` }))
      : [];
    const pages = PAGES.filter((p) => !q || normalizeText(`${p.title} ${p.hint}`).includes(q));
    return [...jobs, ...skillItems, ...pages];
  }, [query, debounced, occupations.data, skills.data]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item: Item | undefined) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(items[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  const groups = (['Nghề', 'Kỹ năng', 'Trang'] as const).map((g) => ({ name: g, items: items.filter((i) => i.group === g) })).filter((g) => g.items.length);
  const searching = !!debounced && skills.isFetching;

  return (
    <div className="fixed inset-0 z-[3000] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="c-backdrop absolute inset-0 bg-[var(--scrim)] backdrop-blur-[3px]" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="Tìm nhanh" className="c-pop relative w-full max-w-[640px] overflow-hidden rounded-[20px] border border-line bg-surface shadow-c-lg">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="h-5 w-5 flex-none text-primary" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nghề, kỹ năng… (có dấu hay không đều được)"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
            className="h-14 min-w-0 flex-1 border-0 bg-transparent text-[16px] text-ink caret-primary outline-none placeholder:text-muted"
          />
          {searching && <span className="spinner text-muted" aria-hidden="true" />}
          <span className="kbd">Esc</span>
        </div>

        <div ref={list} id="palette-list" role="listbox" aria-label="Kết quả" className="max-h-[min(60vh,460px)] overflow-y-auto p-2">
          {groups.length === 0 ? (
            <p className="m-0 px-4 py-10 text-center text-[15px] text-body">
              Không thấy kết quả cho “{query}”. Thử tên khác hoặc cách gọi trong tin tuyển dụng.
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.name} role="group" aria-label={group.name} className="mb-1">
                <p className="t-overline m-0 px-3 pt-3 pb-1.5">{group.name}</p>
                {group.items.map((item) => {
                  const index = items.indexOf(item);
                  const selected = index === active;
                  const Icon = item.group === 'Nghề' ? Briefcase : item.group === 'Kỹ năng' ? Sparkles : FileText;
                  return (
                    <div
                      key={item.id}
                      id={`palette-${item.id}`}
                      role="option"
                      aria-selected={selected}
                      data-index={index}
                      onMouseMove={() => setActive(index)}
                      onClick={() => go(item)}
                      className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[12px] px-3 ${selected ? 'bg-primary-soft' : ''}`}
                    >
                      <span className={`grid h-8 w-8 flex-none place-items-center rounded-[10px] ${selected ? 'bg-primary-fill text-white' : 'bg-surface-strong text-ink-2'}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{item.title}</span>
                      <span className="flex-none text-[13px] text-body">{item.hint}</span>
                      {selected ? <CornerDownLeft className="h-4 w-4 flex-none text-primary" aria-hidden="true" /> : <ArrowRight className="h-4 w-4 flex-none text-muted" aria-hidden="true" />}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-line bg-surface-subtle px-5 py-2.5 text-[12px] text-body max-sm:hidden">
          <span className="flex items-center gap-1.5"><span className="kbd">↑</span><span className="kbd">↓</span> chọn</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Enter</span> mở</span>
          <span className="flex items-center gap-1.5"><span className="kbd">Ctrl</span><span className="kbd">K</span> mở / đóng</span>
        </div>
      </div>
    </div>
  );
}
