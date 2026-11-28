import type { AuthGateway } from '@/application/auth';
import type { ChangePasswordInput, User } from '@/domain/auth/auth.model';
import { ApiError, apiRequest } from '@/infrastructure/http/api-client';
import { createPasswordEncryptor } from './password-encryptor';

/** Adapter: hiện thực AuthGateway bằng REST API /api/v1/auth và /api/v1/users của backend. */
export class HttpAuthGateway implements AuthGateway {
  async me(): Promise<User | null> {
    try {
      return await apiRequest<User>('GET', '/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  }

  async changePassword(input: ChangePasswordInput): Promise<void> {
    const encrypt = await createPasswordEncryptor();
    return apiRequest<void>('PUT', '/users/password', {
      body: {
        currentPassword: encrypt(input.currentPassword),
        newPassword: encrypt(input.newPassword),
        confirmPassword: encrypt(input.confirmPassword),
      },
    });
  }

  logout(): Promise<void> {
    return apiRequest<void>('POST', '/auth/logout', { refreshOnUnauthorized: false });
  }
}
