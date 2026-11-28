import Lenis from 'lenis';
import { useEffect, type RefObject } from 'react';

/** Khối được tự gắn hiệu ứng hiện dần khi cuộn tới (không cần sửa từng trang). */
const REVEAL_SELECTOR = ['section', 'article', 'h1', 'h2', '.card', '[class*="-card"]', '[class*="-panel"]'].join(',');

/** Không động vào: lớp phủ, hộp thoại, menu, tab, skeleton, phần tử tự đánh dấu data-no-reveal. */
const REVEAL_SKIP = '[role="dialog"], [role="menu"], [role="tabpanel"], [data-no-reveal], .skeleton, .goat-menu';

export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** Cuộn mượt tới vị trí / phần tử (dùng thay window.scrollTo khi cần hiệu ứng). */
export function scrollToTarget(target: number | string | HTMLElement, offset = 0): void {
  if (lenis) lenis.scrollTo(target, { offset });
  else if (typeof target === 'number') window.scrollTo({ top: target + offset });
}

/** Về đầu trang ngay lập tức (đổi trang). */
export function resetScroll(): void {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}

/**
 * Chuyển động toàn app (GOAT-DESIGN.md §8 "FX layer"). Giống hệt ở client và auth.
 * - Cuộn mượt bằng Lenis; vùng cuộn lồng nhau (menu, danh sách) vẫn cuộn bình thường.
 * - Tự gắn hiệu ứng hiện dần cho section/thẻ/tiêu đề khi chúng cuộn vào màn hình. Phần tử đang nằm trong màn hình
 *   lúc xuất hiện thì giữ nguyên (không nháy), nên lọc/tìm kiếm không làm danh sách nhấp nháy.
 */
export function startGoatMotion(options: { wrapper?: HTMLElement | null; root?: HTMLElement | null } = {}): () => void {
  if (reducedMotion()) return () => {};
  const cleanups = [startSmoothScroll(options.wrapper ?? null), startReveal(options.root ?? document.querySelector('main') ?? document.body)];
  return () => cleanups.forEach((cleanup) => cleanup());
}

/** Gắn chuyển động cho một layout; `wrapper` khi vùng đó tự cuộn (thay vì cửa sổ). */
export function useGoatMotion(root: RefObject<HTMLElement | null>, wrapper?: RefObject<HTMLElement | null>): void {
  useEffect(() => startGoatMotion({ root: root.current, wrapper: wrapper?.current ?? null }), [root, wrapper]);
}

function startSmoothScroll(wrapper: HTMLElement | null): () => void {
  const instance = new Lenis({
    wrapper: wrapper ?? window,
    content: (wrapper?.firstElementChild as HTMLElement | null) ?? document.documentElement,
    lerp: 0.1,
    wheelMultiplier: 0.9,
    allowNestedScroll: true,
    prevent: (node) => !!node.closest?.('[data-lenis-prevent], .goat-menu'),
  });
  lenis = instance;

  let frame = 0;
  const raf = (time: number) => {
    instance.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  return () => {
    cancelAnimationFrame(frame);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

function startReveal(root: HTMLElement): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('goat-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  const prepare = (el: HTMLElement) => {
    if (el.dataset.goatReveal || el.closest(REVEAL_SKIP)) return;
    // Khối cha đang có hiệu ứng thì khối con đi theo nó, không gắn thêm (tránh chồng hiệu ứng).
    if (el.parentElement?.closest('[data-goat-reveal="rise"], [data-goat-reveal="flip"]')) return;
    const rect = el.getBoundingClientRect();
    // Khối rỗng, đang nằm trong màn hình, hoặc cao hơn màn hình: giữ nguyên để khối con tự nhận hiệu ứng.
    if (rect.height === 0 || rect.height > window.innerHeight * 0.9 || (rect.top < window.innerHeight && rect.bottom > 0)) {
      el.dataset.goatReveal = 'done';
      return;
    }
    el.dataset.goatReveal = /^H[12]$/.test(el.tagName) ? 'flip' : 'rise';
    observer.observe(el);
  };

  const scan = (node: ParentNode) => {
    if (node instanceof HTMLElement && node.matches(REVEAL_SELECTOR)) prepare(node);
    node.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(prepare);
  };

  // Gom các thay đổi DOM trong một khung hình rồi mới quét phần tử mới thêm.
  let pending: HTMLElement[] = [];
  let scheduled = 0;
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) pending.push(node);
      });
    }
    if (!scheduled && pending.length) {
      scheduled = requestAnimationFrame(() => {
        scheduled = 0;
        const nodes = pending;
        pending = [];
        nodes.forEach((node) => node.isConnected && scan(node));
      });
    }
  });

  scan(root);
  mutations.observe(root, { childList: true, subtree: true });
  return () => {
    cancelAnimationFrame(scheduled);
    mutations.disconnect();
    observer.disconnect();
  };
}
