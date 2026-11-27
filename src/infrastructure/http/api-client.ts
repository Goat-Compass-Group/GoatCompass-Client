import { environment } from '@/environments/environment';

/** Định dạng chung mọi response của backend (BaseResponse). */
interface BaseResponse<T> {
  statusCode: number;
  message: string | null;
  error: string | null;
  data: T;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** URL gốc lấy từ .env (VITE_API_URL); rỗng thì gọi cùng origin. */
const API_BASE = `${environment.apiUrl}/api/v1`;

/** GET JSON từ backend, bóc BaseResponse và trả về phần data. Lỗi HTTP ném ApiError kèm thông điệp của backend. */
export async function apiGet<T>(path: string, params?: Record<string, string>): Promise<T> {
  const query = params ? `?${new URLSearchParams(params)}` : '';
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}${query}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError(0, 'Không kết nối được máy chủ. Vui lòng thử lại sau.');
  }
  const body = (await response.json().catch(() => null)) as BaseResponse<T> | null;
  if (!response.ok || !body) {
    throw new ApiError(response.status, body?.message ?? `Lỗi ${response.status}`);
  }
  return body.data;
}

/** Như apiGet nhưng trả null khi 404 (không tìm thấy là kết quả hợp lệ, không phải lỗi). */
export async function apiGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await apiGet<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}
