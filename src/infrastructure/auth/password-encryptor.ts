import JSEncrypt from 'jsencrypt';
import { apiRequest } from '@/infrastructure/http/api-client';

/**
 * Mã hóa mật khẩu bằng public key RSA của server trước khi gửi (như CryptoService của GoatSports).
 * Lấy public key mới mỗi lần dùng, không cache: server sinh cặp khóa mới mỗi lần khởi động,
 * key cũ sẽ làm server giải mã sai và báo sai mật khẩu.
 */
export async function createPasswordEncryptor(): Promise<(password: string) => string> {
  const { publicKey } = await apiRequest<{ publicKey: string }>('GET', '/auth/public-key', {
    refreshOnUnauthorized: false,
  });
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(`-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`);
  return (password) => {
    const encrypted = encryptor.encrypt(password);
    if (!encrypted) {
      throw new Error('Không mã hóa được mật khẩu, vui lòng thử lại.');
    }
    return encrypted;
  };
}
