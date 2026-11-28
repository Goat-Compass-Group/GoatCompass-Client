# GoatCompass Client

Trang web công khai (khách không cần đăng nhập) để tra cứu taxonomy: lĩnh vực → nghề → kỹ năng, chứng chỉ.

React 19 + TypeScript (Vite 8), Tailwind CSS 4, React Router 7, TanStack Query 5, lucide-react.

## Chạy

```bash
# backend phải đang chạy (profile dev, cổng 8081, đã nạp dữ liệu taxonomy)
npm install
npm run dev        # http://localhost:5173  (/api được proxy sang http://localhost:8081)
npm run build      # typecheck + build production vào dist/
```

## Biến môi trường

Giống GoatSports: file `.env` (không commit), mẫu ở `.env.example`. Vite chỉ đưa vào code các biến bắt đầu bằng `VITE_`;
code đọc qua `src/environments/environment.ts` (kiểu khai báo trong `src/vite-env.d.ts`).

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `VITE_API_URL` | rỗng | URL gốc của backend. Rỗng = gọi cùng origin `/api` (dev: qua proxy). Đặt URL khác origin thì backend phải bật CORS cho domain frontend |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8081` | Backend mà proxy của `npm run dev` chuyển `/api` tới |
| `VITE_AUTH_URL` | `http://localhost:5174` | App đăng nhập/đăng ký riêng `goatcompass-auth` |

Giá trị được nhúng lúc build: đổi `.env` thì chạy lại `npm run dev` hoặc build lại.

## Trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Giới thiệu, tìm kỹ năng, danh sách lĩnh vực, cách đọc thang mức độ |
| `/job-families/:code` | Các nghề của một lĩnh vực |
| `/occupations/:code` | Kỹ năng thiết yếu / tuỳ chọn kèm mức cần, chứng chỉ, cảnh báo nghề cần giấy phép |
| `/skills?q=&kind=` | Tìm kỹ năng (không phân biệt dấu), lọc theo loại |
| `/skills/:code` | Chi tiết kỹ năng: thời gian học, alias, quan hệ, nghề cần, chứng chỉ chứng minh |

| `/account` | Thông tin tài khoản, đổi mật khẩu (cần đăng nhập) |

Lĩnh vực DRAFT và nghề thuộc lĩnh vực đó không hiện (backend trả 404).

Đăng nhập, đăng ký, OTP, quên mật khẩu nằm ở app riêng `../goatcompass-auth` (như `goat-sports-auth` của GoatSports):
nút Đăng nhập/Đăng ký và `/account` khi chưa đăng nhập chuyển sang `VITE_AUTH_URL/login?redirect=<trang hiện tại>`.
Hai app dùng chung phiên qua cookie httpOnly của backend.

## Cấu trúc

Bốn tầng, cùng quy ước phụ thuộc với frontend GoatSports:

```
src/
├── domain/          # kiểu dữ liệu + quy tắc thuần, không phụ thuộc React/HTTP
├── application/     # port TaxonomyGateway + hook truy vấn (TanStack Query); index.ts là hợp đồng cho presentation
├── infrastructure/  # api-client (bóc BaseResponse, ApiError), HttpTaxonomyGateway
├── presentation/    # layout, component, trang, nhãn tiếng Việt
└── app/             # composition root: nối port ↔ adapter, router
```

| Tầng | Được import | Không được import |
|---|---|---|
| `domain` | `domain` | còn lại |
| `application` | `application`, `domain` | `presentation`, `infrastructure` |
| `presentation` | `presentation`, `application` | `domain`, `infrastructure` |
| `infrastructure` | `infrastructure`, `application`, `domain` | `presentation` |

## Giao diện

Màu primary giống GoatSports (`#007A55`, đậm `#004D38`, nhạt `#E8F7F1`) cộng vàng kim `#C9A227` của logo,
khai báo trong `src/index.css` (`@theme`). Logo: `public/goatcompass-*.svg`, bản gốc ở `design/logo/`.
