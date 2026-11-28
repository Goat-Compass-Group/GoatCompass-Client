import { useEffect, type ReactNode } from 'react';
import { useCurrentUser } from '@/application/auth';
import { DetailSkeleton, ErrorState } from '@/presentation/components/PageState';
import { loginUrl } from '@/presentation/auth-links';

/** Trang chỉ dành cho người đã đăng nhập; khách được đưa sang app đăng nhập rồi quay lại đúng trang. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const me = useCurrentUser();
  const guest = me.isSuccess && !me.data;

  useEffect(() => {
    if (guest) window.location.assign(loginUrl());
  }, [guest]);

  if (me.isError) {
    return <div className="page-container page-block"><ErrorState error={me.error} onRetry={() => me.refetch()} compact /></div>;
  }
  if (!me.data) {
    return <DetailSkeleton label={guest ? 'Đang chuyển tới trang đăng nhập' : 'Đang tải tài khoản'} />;
  }
  return children;
}
