import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { useCurrentUser } from '@/application/auth';
import type { AssessmentSyncStatus, SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';
import type { SyncedSelfAssessmentStore } from './synced-self-assessment.store';

const StoreContext = createContext<SyncedSelfAssessmentStore | null>(null);

/**
 * Cung cấp kho tự đánh giá cho cây component (gắn ở app/App.tsx) và báo cho kho biết phiên đăng nhập hiện tại để
 * chuyển giữa trình duyệt và tài khoản.
 */
export function SelfAssessmentProvider({ store, children }: { store: SyncedSelfAssessmentStore; children: ReactNode }) {
  const me = useCurrentUser();
  const userId = me.isSuccess ? (me.data?.userId ?? null) : undefined;

  useEffect(() => {
    if (userId !== undefined) store.setUser(userId);
  }, [store, userId]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

function useStore(): SyncedSelfAssessmentStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error('Thiếu SelfAssessmentProvider');
  return store;
}

/** Mức tự đánh giá hiện tại theo mã kỹ năng; tự cập nhật khi người dùng đổi (kể cả ở tab khác khi là khách). */
export function useSelfLevels(): SelfLevels {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.read);
}

export function useSetSelfLevel(): (skillCode: string, level: SelfLevel | null) => void {
  const store = useStore();
  return useCallback((skillCode, level) => store.write(skillCode, level), [store]);
}

export function useClearSelfLevels(): () => void {
  const store = useStore();
  return useCallback(() => store.clear(), [store]);
}

/** Đánh giá đang lưu ở đâu và đã lưu xong chưa; kèm hàm thử lại khi lỗi. */
export function useSelfAssessmentSync(): { status: AssessmentSyncStatus; retry: () => void } {
  const store = useStore();
  const status = useSyncExternalStore(store.subscribe, store.getStatus);
  return { status, retry: useCallback(() => store.retry(), [store]) };
}
