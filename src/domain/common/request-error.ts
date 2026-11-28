/**
 * Lỗi khi gọi backend, đủ thông tin để application quyết định bước tiếp theo mà không cần biết HTTP:
 * {@code status} (0 = không kết nối được), {@code code} (trường error của BaseResponse, ví dụ ACCOUNT_INACTIVE)
 * và {@code data} đi kèm.
 */
export interface RequestError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly data: unknown;
}

export function isRequestError(error: unknown): error is RequestError {
  return error instanceof Error && typeof (error as Partial<RequestError>).status === 'number';
}
