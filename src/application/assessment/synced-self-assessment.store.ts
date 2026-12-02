import type { ProfileGateway } from '@/application/profile/profile.gateway';
import type { AssessmentSyncStatus, SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';
import type { SkillAssessment } from '@/domain/profile/profile.model';
import type { BrowserAssessmentStore, SelfAssessmentStore } from './self-assessment.store';

const EMPTY: SelfLevels = Object.freeze({});
/** Người dùng sửa trong lúc đang gộp thì gộp thêm lượt nữa; giới hạn để không lặp mãi. */
const MAX_MERGE_ROUNDS = 3;

function toLevels(skills: readonly SkillAssessment[]): SelfLevels {
  return Object.freeze(Object.fromEntries(skills.map((s) => [s.skillCode, s.level])));
}

function withLevel(levels: SelfLevels, code: string, level: SelfLevel | null | undefined): SelfLevels {
  const next: Record<string, SelfLevel> = { ...levels };
  if (level === null || level === undefined) delete next[code];
  else next[code] = level;
  return Object.freeze(next);
}

/**
 * Tự đánh giá theo phiên đăng nhập:
 * - Khách: đọc/ghi kho trên trình duyệt.
 * - Đã đăng nhập: tải hồ sơ tài khoản; nếu trên trình duyệt còn đánh giá thì gộp lên (cùng kỹ năng giữ đánh giá mới
 *   hơn) rồi xoá khỏi trình duyệt. Sau đó mọi thay đổi hiện ngay trên giao diện và được ghi lên server theo thứ tự;
 *   ghi lỗi thì trả lại mức cũ của kỹ năng đó.
 * - Đăng xuất: không còn thấy hồ sơ của tài khoản trên máy này.
 */
export class SyncedSelfAssessmentStore implements SelfAssessmentStore {
  private userId: string | null = null;
  private account: SelfLevels = EMPTY;
  private loaded = false;
  private failed = false;
  private pending = 0;
  /** Tăng mỗi lần đổi phiên: kết quả của phiên cũ về muộn bị bỏ qua. */
  private session = 0;
  private queue: Promise<void> = Promise.resolve();
  private status: AssessmentSyncStatus = 'browser';
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly browser: BrowserAssessmentStore,
    private readonly gateway: ProfileGateway,
  ) {
    browser.subscribe(() => {
      if (!this.usesAccount()) this.emit();
    });
  }

  read = (): SelfLevels => (this.usesAccount() ? this.account : this.browser.read());

  getStatus = (): AssessmentSyncStatus => this.status;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  write(skillCode: string, level: SelfLevel | null): void {
    if (!this.usesAccount()) {
      this.browser.write(skillCode, level);
      return;
    }
    const previous = this.account[skillCode];
    this.account = withLevel(this.account, skillCode, level);
    this.emit();
    this.enqueue(
      async () => {
        if (level === null) {
          await this.gateway.removeSkill(skillCode);
          return;
        }
        const saved = await this.gateway.assessSkill(skillCode, level);
        if (saved.skillCode !== skillCode) {
          // Kỹ năng đã ngừng dùng: server lưu dưới mã kỹ năng thay thế
          this.account = withLevel(withLevel(this.account, skillCode, null), saved.skillCode, saved.level);
        }
      },
      () => {
        this.account = withLevel(this.account, skillCode, previous);
      },
    );
  }

  clear(): void {
    if (!this.usesAccount()) {
      this.browser.clear();
      return;
    }
    const previous = this.account;
    this.account = EMPTY;
    this.emit();
    this.enqueue(
      () => this.gateway.clearSkills(),
      () => {
        this.account = previous;
      },
    );
  }

  /** Gọi khi phiên đổi (null = khách). Gọi lại với cùng người dùng thì không làm gì. */
  setUser(userId: string | null): void {
    if (userId === this.userId) return;
    this.userId = userId;
    this.session++;
    this.account = EMPTY;
    this.loaded = false;
    this.failed = false;
    if (userId !== null) this.load();
    this.refreshStatus();
    this.emit();
  }

  /** Sau khi lỗi: tải (gộp) lại hồ sơ từ server để giao diện khớp với dữ liệu đã lưu thật. */
  retry(): void {
    if (this.userId === null) return;
    this.failed = false;
    this.load();
    this.refreshStatus();
    this.emit();
  }

  private load(): void {
    this.enqueue(async () => {
      let skills: SkillAssessment[] | null = null;
      for (let round = 0; round < MAX_MERGE_ROUNDS; round++) {
        const local = this.browser.entries();
        if (local.length === 0) break;
        skills = (await this.gateway.mergeSkills(local)).skills;
        this.browser.forget(local);
      }
      this.account = toLevels(skills ?? (await this.gateway.getSkills()));
      this.loaded = true;
    });
  }

  /** Khi chưa tải xong hồ sơ tài khoản (hoặc tải lỗi) vẫn đọc/ghi trình duyệt để không mất thao tác của người dùng. */
  private usesAccount(): boolean {
    return this.userId !== null && this.loaded;
  }

  private enqueue(task: () => Promise<void>, onError?: () => void): void {
    const session = this.session;
    this.pending++;
    this.refreshStatus();
    this.queue = this.queue.then(async () => {
      if (session === this.session) {
        try {
          await task();
          if (session === this.session) this.failed = false;
        } catch {
          if (session === this.session) {
            onError?.();
            this.failed = true;
          }
        }
      }
      this.pending--;
      if (session === this.session) {
        this.refreshStatus();
        this.emit();
      }
    });
  }

  private refreshStatus(): void {
    this.status =
      this.userId === null ? 'browser'
        : this.failed ? 'error'
          : !this.loaded ? 'loading'
            : this.pending > 0 ? 'saving'
              : 'saved';
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}
