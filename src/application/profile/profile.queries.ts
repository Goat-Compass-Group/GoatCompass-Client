import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/application/auth';
import { useProfileGateway } from './profile-gateway.context';

const targetsKey = (userId: string | undefined) => ['profile', 'targets', userId ?? 'guest'] as const;

/**
 * Nghề mục tiêu của người đang đăng nhập (mã nghề theo thứ tự ưu tiên). Khách: không gọi server, `data` là undefined
 * và `isGuest` là true.
 */
export function useCareerTargets() {
  const gateway = useProfileGateway();
  const me = useCurrentUser();
  const userId = me.data?.userId;
  const query = useQuery({
    queryKey: targetsKey(userId),
    queryFn: () => gateway.getTargets(),
    enabled: !!userId,
    staleTime: Infinity,
  });
  return { ...query, isGuest: me.isSuccess && !me.data, isSessionPending: me.isPending };
}

/** Lưu danh sách nghề mục tiêu: cập nhật giao diện ngay, lỗi thì trả lại danh sách cũ. */
export function useSetCareerTargets() {
  const gateway = useProfileGateway();
  const queryClient = useQueryClient();
  const userId = useCurrentUser().data?.userId;
  const key = targetsKey(userId);

  return useMutation({
    mutationFn: (codes: string[]) => gateway.setTargets(codes),
    onMutate: async (codes) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<string[]>(key);
      queryClient.setQueryData(key, codes);
      return { previous };
    },
    onError: (_error, _codes, context) => queryClient.setQueryData(key, context?.previous),
    onSuccess: (saved) => queryClient.setQueryData(key, saved),
  });
}
