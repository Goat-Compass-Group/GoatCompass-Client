/** Thông điệp hiển thị cho người dùng: ưu tiên thông điệp tiếng Việt của backend. */
export function errorMessage(error: unknown, fallback = 'Đã xảy ra lỗi, vui lòng thử lại.'): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
