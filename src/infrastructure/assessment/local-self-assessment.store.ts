import type { SelfAssessmentStore } from '@/application/assessment';
import type { SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';

const KEY = 'goatcompass.selfLevels';
const EMPTY: SelfLevels = Object.freeze({});

/**
 * Adapter: lưu tự đánh giá trong localStorage của trình duyệt (chỉ người dùng này, máy này thấy).
 * Mọi thao tác bọc try/catch: chế độ ẩn danh hoặc bị chặn lưu trữ vẫn dùng được, chỉ là không nhớ sau khi tải lại.
 */
export class LocalSelfAssessmentStore implements SelfAssessmentStore {
  private snapshot: SelfLevels = this.load();
  private readonly listeners = new Set<() => void>();

  constructor() {
    window.addEventListener('storage', (event) => {
      if (event.key !== KEY) return;
      this.snapshot = this.load();
      this.emit();
    });
  }

  read = (): SelfLevels => this.snapshot;

  write(skillCode: string, level: SelfLevel | null): void {
    const next: Record<string, SelfLevel> = { ...this.snapshot };
    if (level === null) delete next[skillCode];
    else next[skillCode] = level;
    this.save(next);
  }

  clear(): void {
    this.save({});
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private save(next: Record<string, SelfLevel>): void {
    this.snapshot = Object.freeze(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* không lưu được: vẫn giữ trong bộ nhớ của phiên này */
    }
    this.emit();
  }

  private load(): SelfLevels {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return EMPTY;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const clean: Record<string, SelfLevel> = {};
      for (const [code, value] of Object.entries(parsed)) {
        if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4) clean[code] = value as SelfLevel;
      }
      return Object.freeze(clean);
    } catch {
      return EMPTY;
    }
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}
