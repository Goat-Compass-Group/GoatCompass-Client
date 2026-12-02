import type { BrowserAssessmentStore } from '@/application/assessment';
import type { AssessmentEntry, SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';

const KEY = 'goatcompass.selfLevels';
const NONE: Readonly<Record<string, Stored>> = Object.freeze({});

/** Một mục trong localStorage: mức + lúc đánh giá. Bản cũ chỉ lưu số (không rõ thời điểm). */
interface Stored {
  level: SelfLevel;
  at: string | null;
}

function isLevel(value: unknown): value is SelfLevel {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4;
}

/**
 * Adapter: lưu tự đánh giá trong localStorage của trình duyệt (chỉ người dùng này, máy này thấy).
 * Mọi thao tác bọc try/catch: chế độ ẩn danh hoặc bị chặn lưu trữ vẫn dùng được, chỉ là không nhớ sau khi tải lại.
 */
export class LocalSelfAssessmentStore implements BrowserAssessmentStore {
  private stored: Readonly<Record<string, Stored>> = this.load();
  private snapshot: SelfLevels = this.toLevels(this.stored);
  private readonly listeners = new Set<() => void>();

  constructor() {
    window.addEventListener('storage', (event) => {
      if (event.key !== KEY) return;
      this.set(this.load(), false);
    });
  }

  read = (): SelfLevels => this.snapshot;

  write(skillCode: string, level: SelfLevel | null): void {
    const next: Record<string, Stored> = { ...this.stored };
    if (level === null) delete next[skillCode];
    else next[skillCode] = { level, at: new Date().toISOString() };
    this.set(next);
  }

  clear(): void {
    this.set({});
  }

  entries(): AssessmentEntry[] {
    return Object.entries(this.stored).map(([skillCode, s]) => ({ skillCode, level: s.level, assessedAt: s.at }));
  }

  forget(entries: readonly AssessmentEntry[]): void {
    const next: Record<string, Stored> = { ...this.stored };
    for (const e of entries) {
      const current = next[e.skillCode];
      if (current && current.level === e.level && current.at === e.assessedAt) delete next[e.skillCode];
    }
    this.set(next);
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private set(next: Record<string, Stored>, persist = true): void {
    this.stored = Object.freeze(next);
    this.snapshot = this.toLevels(this.stored);
    if (persist) {
      try {
        if (Object.keys(next).length === 0) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* không lưu được: vẫn giữ trong bộ nhớ của phiên này */
      }
    }
    this.listeners.forEach((listener) => listener());
  }

  private toLevels(stored: Readonly<Record<string, Stored>>): SelfLevels {
    return Object.freeze(Object.fromEntries(Object.entries(stored).map(([code, s]) => [code, s.level])));
  }

  private load(): Readonly<Record<string, Stored>> {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return NONE;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const clean: Record<string, Stored> = {};
      for (const [code, value] of Object.entries(parsed)) {
        if (isLevel(value)) {
          clean[code] = { level: value, at: null };
        } else if (value && typeof value === 'object' && isLevel((value as Stored).level)) {
          const at = (value as Stored).at;
          clean[code] = { level: (value as Stored).level, at: typeof at === 'string' ? at : null };
        }
      }
      return Object.freeze(clean);
    } catch {
      return NONE;
    }
  }
}
