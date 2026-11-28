/** Mô hình tài khoản phía client, khớp UserView của module identity ở backend. */
export type Role = 'USER' | 'ADMIN';
export type UserStatus = 'INACTIVE' | 'ACTIVE' | 'BLOCKED';

export interface User {
  userId: string;
  username: string;
  email: string;
  fullName: string;
  status: UserStatus;
  role: Role;
  createdAt: string | null;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/** Cùng quy tắc với PasswordPolicy ở backend: kiểm tra sớm để người dùng thấy ngay, backend vẫn kiểm tra lại. */
export const PASSWORD_RULES: ReadonlyArray<{ label: string; test: (password: string) => boolean }> = [
  { label: 'Ít nhất 8 ký tự', test: (p) => p.length >= 8 },
  { label: 'Có chữ thường', test: (p) => /[a-z]/.test(p) },
  { label: 'Có chữ hoa', test: (p) => /[A-Z]/.test(p) },
  { label: 'Có chữ số', test: (p) => /\d/.test(p) },
  { label: 'Có ký tự đặc biệt', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function isStrongPassword(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
