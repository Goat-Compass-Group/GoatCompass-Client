import { environment } from '@/environments/environment';

/** Link sang app goatcompass-auth; đăng nhập/đăng ký xong quay về returnTo (mặc định: trang hiện tại). */
export function loginUrl(returnTo: string = window.location.href): string {
  return `${environment.authUrl}/login?redirect=${encodeURIComponent(returnTo)}`;
}

export function registerUrl(returnTo: string = window.location.href): string {
  return `${environment.authUrl}/register?redirect=${encodeURIComponent(returnTo)}`;
}
