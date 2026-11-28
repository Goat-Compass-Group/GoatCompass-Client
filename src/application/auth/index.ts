/**
 * Hợp đồng công khai của application/auth cho presentation: hook, provider, kiểu dữ liệu và quy tắc mật khẩu.
 * Presentation chỉ import từ đây, không import thẳng domain hay infrastructure.
 */
export * from './auth.queries';
export * from './auth.errors';
export { AuthGatewayProvider } from './auth-gateway.context';
export type { AuthGateway } from './auth.gateway';
export type { ChangePasswordInput, Role, User, UserStatus } from '@/domain/auth/auth.model';
export { isStrongPassword, PASSWORD_RULES } from '@/domain/auth/auth.model';
