import { environment } from '@/environments/environment';
import type { RequestError } from '@/domain/common/request-error';

/** Định dạng chung mọi response của backend (BaseResponse). */
interface BaseResponse<T> {
  statusCode: number;
  message: string | null;
  error: string | null;
  data: T;
}

export class ApiError extends Error implements RequestError {
  constructor(
    readonly status: number,
    message: string,
    /** Trường {@code error} của BaseResponse, ví dụ ACCOUNT_INACTIVE. */
    readonly code: string | null = null,
    readonly data: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** URL gốc lấy từ .env (VITE_API_URL); rỗng thì gọi cùng origin. */
const API_BASE = `${environment.apiUrl}/api/v1`;

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  params?: Record<string, string>;
  body?: unknown;
  /**
   * Gặp 401 thì đổi token mới bằng refresh token rồi thử lại một lần (mặc định bật).
   * Tắt cho các endpoint đăng nhập/đăng ký: ở đó 401 là kết quả, không phải access token hết hạn.
   */
  refreshOnUnauthorized?: boolean;
}

let refreshing: Promise<boolean> | null = null;

/**
 * Đổi cặp token mới (cookie httpOnly). Các lời gọi đồng thời dùng chung một request: refresh token xoay vòng,
 * gửi hai lần cùng một token thì server coi là bị đánh cắp và hủy phiên.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(`${API_BASE}/auth/refresh`, { credentials: 'include' })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/**
 * Gọi backend, gửi kèm cookie (token), bóc BaseResponse và trả về phần data
 * (undefined khi response rỗng). Lỗi HTTP ném ApiError kèm thông điệp, mã lỗi và data của backend.
 */
export async function apiRequest<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(method, path, options);
  if (response.status === 401 && (options.refreshOnUnauthorized ?? true) && (await refreshSession())) {
    response = await send(method, path, options);
  }

  const text = await response.text();
  let body: BaseResponse<T> | null = null;
  if (text) {
    try {
      body = JSON.parse(text) as BaseResponse<T>;
    } catch {
      body = null;
    }
  }
  if (!response.ok) {
    throw new ApiError(response.status, body?.message ?? defaultMessage(response.status), body?.error ?? null,
      body?.data ?? null);
  }
  return (body ? body.data : undefined) as T;
}

/** GET JSON từ backend và trả về phần data. */
export function apiGet<T>(path: string, params?: Record<string, string>): Promise<T> {
  return apiRequest<T>('GET', path, { params });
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

async function send(method: Method, path: string, options: RequestOptions): Promise<Response> {
  const query = options.params ? `?${new URLSearchParams(options.params)}` : '';
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  try {
    return await fetch(`${API_BASE}${path}${query}`, {
      method,
      headers,
      credentials: 'include',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Không kết nối được máy chủ. Vui lòng thử lại sau.');
  }
}

function defaultMessage(status: number): string {
  switch (status) {
    case 401:
      return 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.';
    case 429:
      return 'Bạn thao tác quá nhiều lần, vui lòng thử lại sau.';
    default:
      return `Lỗi ${status}`;
  }
}
