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
| `/` | Hỏi "Bạn muốn làm nghề gì?", nghề phổ biến, xem trước mức sẵn sàng, ba bước, khám phá nghề, cam kết AI, thang 4 mức |
| `/job-families` | Khám phá nghề theo lĩnh vực |
| `/job-families/:code` | Các nghề của một lĩnh vực |
| `/occupations/:code` | **Tự đánh giá**: chọn mức của bạn ở từng kỹ năng → mức sẵn sàng, kỹ năng nên học trước; chứng chỉ, cảnh báo giấy phép |
| `/skills?q=&kind=&quick=1&mine=1` | Từ điển kỹ năng (không phân biệt dấu), lọc theo loại, học nhanh, đã tự đánh giá |
| `/skills/:code` | Mức của bạn, nghề cần, đường học (học trước → mở đường cho), cách JD/CV thường gọi |
| `/analysis` | **Phân tích JD**: dán tin tuyển dụng → kỹ năng JD cần (kèm câu trích), mức yêu cầu theo nghề nhận ra hoặc nghề bạn chọn, độ khớp với mức tự đánh giá, bỏ kỹ năng nhận nhầm. Không lưu JD; bản nháp giữ trong sessionStorage |
| `/profile` | **Hồ sơ của tôi**: nghề mục tiêu (tối đa 3, cần đăng nhập) kèm mức sẵn sàng, thêm/sửa mức kỹ năng, bước tiếp theo |
| `/account` | Thông tin tài khoản, tóm tắt hồ sơ, đổi mật khẩu (cần đăng nhập) |

Ctrl/⌘ K hoặc `/` mở bảng tìm nhanh nghề, kỹ năng, trang.

Tự đánh giá đi qua port `SelfAssessmentStore`, hiện thực bởi `SyncedSelfAssessmentStore` (application/assessment):

- Khách: lưu trong localStorage (`goatcompass.selfLevels`, dạng `{ mã: { level, at } }`; bản cũ chỉ có số vẫn đọc được).
- Đăng nhập: gộp localStorage lên `/api/v1/profile/skills/merge` (cùng kỹ năng thì giữ mức đánh giá **mới nhất**), xoá
  khỏi trình duyệt, sau đó đọc/ghi server. Thay đổi hiện ngay, ghi lên server theo thứ tự; ghi lỗi thì trả mức cũ.
- Đăng xuất: không còn thấy hồ sơ của tài khoản trên máy.

Phân tích JD đi qua port `AnalysisGateway` (`useJdAnalysis`, application/analysis). Độ khớp dùng lại `computeReadiness`
nên khách cũng dùng được.

Nghề mục tiêu chỉ lưu trên tài khoản (`/api/v1/profile/targets`), đọc qua `useCareerTargets` (application/profile).
Nút "Đặt làm nghề mục tiêu" ở trang nghề; trang chủ hiện mục tiêu chính thay cho nghề phổ biến.

Lĩnh vực DRAFT và nghề thuộc lĩnh vực đó không hiện (backend trả 404).

Đăng nhập, đăng ký, OTP, quên mật khẩu nằm ở app riêng `../goatcompass-auth` (như `goat-sports-auth` của GoatSports):
nút Đăng nhập/Đăng ký và `/account` khi chưa đăng nhập chuyển sang `VITE_AUTH_URL/login?redirect=<trang hiện tại>`.
Hai app dùng chung phiên qua cookie httpOnly của backend.

## Cấu trúc

Bốn tầng, cùng quy ước phụ thuộc với frontend GoatSports:

```
src/
├── domain/          # kiểu dữ liệu + quy tắc thuần, không phụ thuộc React/HTTP
├── application/     # port (TaxonomyGateway, ProfileGateway, AnalysisGateway…) + hook truy vấn (TanStack Query); index.ts là hợp đồng cho presentation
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

Compass Design: hệ thống thiết kế riêng của GoatCompass, xem `docs/COMPASS-DESIGN.md` ở thư mục gốc.
Token và thành phần nằm trong `src/styles/compass-*.css` (giống hệt ở `goatcompass-auth`); font duy nhất Be Vietnam Pro
tự host trong `public/fonts/`. Logo: `public/goatcompass-mark.png`, bản gốc ở `design/logo/`.
