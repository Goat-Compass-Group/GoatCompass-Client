import type { ChangePasswordInput, User } from '@/domain/auth/auth.model';

/**
 * Port: phiên đăng nhập trong app chính. Đăng nhập, đăng ký, OTP, quên mật khẩu nằm ở app riêng goatcompass-auth.
 * Token nằm trong cookie httpOnly nên application không bao giờ thấy token.
 * Hiện thực: infrastructure/auth/http-auth.gateway.ts.
 */
export interface AuthGateway {
  /** Người đang đăng nhập; null khi chưa đăng nhập hoặc phiên đã hết (đã thử refresh). */
  me(): Promise<User | null>;
  changePassword(input: ChangePasswordInput): Promise<void>;
  logout(): Promise<void>;
}
