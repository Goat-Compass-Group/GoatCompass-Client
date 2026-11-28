import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ChangePasswordInput, User } from '@/domain/auth/auth.model';
import { useAuthGateway } from './auth-gateway.context';

const CURRENT_USER = ['auth', 'me'] as const;

/** Người đang đăng nhập (null = khách). Chỉ tải một lần; đăng xuất tự cập nhật cache. */
export function useCurrentUser() {
  const gateway = useAuthGateway();
  return useQuery({ queryKey: CURRENT_USER, queryFn: () => gateway.me(), staleTime: Infinity, retry: false });
}

export function useChangePassword() {
  const gateway = useAuthGateway();
  return useMutation({ mutationFn: (input: ChangePasswordInput) => gateway.changePassword(input) });
}

/** Đăng xuất: kể cả khi gọi server lỗi vẫn coi như khách (cookie có thể đã hết hạn). */
export function useLogout() {
  const gateway = useAuthGateway();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => gateway.logout(),
    onSettled: () => queryClient.setQueryData<User | null>(CURRENT_USER, null),
  });
}
