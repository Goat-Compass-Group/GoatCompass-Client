import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { SelfLevel, SelfLevels } from '@/domain/assessment/assessment.model';
import type { SelfAssessmentStore } from './self-assessment.store';

const StoreContext = createContext<SelfAssessmentStore | null>(null);

/** Cung cấp hiện thực của port cho cây component (gắn ở app/App.tsx). */
export function SelfAssessmentProvider({ store, children }: { store: SelfAssessmentStore; children: ReactNode }) {
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

function useStore(): SelfAssessmentStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error('Thiếu SelfAssessmentProvider');
  return store;
}

/** Mức tự đánh giá hiện tại theo mã kỹ năng; tự cập nhật khi người dùng đổi (kể cả ở tab khác). */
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
