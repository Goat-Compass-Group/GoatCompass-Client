import { useSyncExternalStore } from 'react';

/**
 * Theme sáng / tối (GOAT-DESIGN.md §8a). Giống hệt ở client và auth.
 * index.html đặt data-theme trước lần vẽ đầu; module này giữ đồng bộ với lựa chọn của người dùng và, khi chọn
 * "system", với cài đặt của hệ điều hành. Lưu bằng cookie (không phải localStorage) để lựa chọn theo người dùng
 * giữa app chính và app đăng nhập trên cùng host.
 */
export type ThemePreference = 'system' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

const COOKIE = 'goatcompass-theme';
const ONE_YEAR_S = 60 * 60 * 24 * 365;
const REVEAL_MS = 600;
/** Ease-in-out: diện tích vòng tròn tăng theo r², ease-out sẽ phủ kín màn hình ngay những khung hình đầu. */
const REVEAL_EASING = 'cubic-bezier(.45, 0, .25, 1)';
const SWITCHING = 'data-theme-switching';

const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();
let preference = readPreference();

function readPreference(): ThemePreference {
  const match = document.cookie.match(/(?:^|;\s*)goatcompass-theme=(system|light|dark)/);
  return (match?.[1] as ThemePreference) ?? 'system';
}

function resolve(pref: ThemePreference): Theme {
  return pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
}

function apply(theme: Theme): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  listeners.forEach((listener) => listener());
}

media.addEventListener('change', () => {
  if (preference === 'system') apply(resolve('system'));
});

export function currentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** Đổi sáng ↔ tối; `origin` là tâm vòng tròn lan ra (nút đổi theme). */
export function toggleTheme(origin?: { x: number; y: number }): void {
  setPreference(currentTheme() === 'dark' ? 'light' : 'dark', origin);
}

export function setPreference(next: ThemePreference, origin?: { x: number; y: number }): void {
  document.cookie = `${COOKIE}=${next}; path=/; max-age=${ONE_YEAR_S}; SameSite=Lax`;
  preference = next;
  const theme = resolve(next);
  if (theme === currentTheme()) return;

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = (document as Document & {
    startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
  }).startViewTransition;

  // Mỗi thẻ/nút có transition màu 180ms; hàng trăm cái chạy cùng lúc sẽ giật dưới hiệu ứng lan.
  root.setAttribute(SWITCHING, '');
  if (reduced || !start) {
    apply(theme);
    void root.offsetWidth;
    root.removeAttribute(SWITCHING);
    return;
  }

  // Theme mới lan ra thành vòng tròn từ nút đổi theme.
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? 0;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = start.call(document, () => apply(theme));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: REVEAL_EASING, pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {
      /* transition bị bỏ qua: theme đã được áp dụng */
    });
  const done = () => root.removeAttribute(SWITCHING);
  transition.finished.then(done, done);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Theme đang hiển thị, cập nhật khi người dùng đổi hoặc hệ điều hành đổi (chế độ "system"). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme);
}
