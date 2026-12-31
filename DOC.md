# DOC.md — OnboardFlow: Hệ thống Quản lý Hội nhập Nhân viên (Onboarding)

> Tài liệu phân tích, thiết kế, hướng dẫn cài đặt và nghiệm thu dự án **04. Onboarding – Hội nhập nhân viên** hoạt động trên hai nền tảng **Website + PWA (NodeJS / Express / Pug)** và **Ứng dụng Di động (React Native / Expo)** dùng chung **REST API + MongoDB**.

---

## Thông tin dự án & Liên kết triển khai

- **Tên đề tài:** 04. Onboarding – Hội nhập nhân viên (**OnboardFlow**)
- **Repository GitHub:** https://github.com/BoMangQuocHoang/FinalExam
- **Website Quản trị & PWA (HTTPS Production):** https://onboardflow-coral.vercel.app (hoặc https://onboardflow-bo-mang-quoc-hoang.vercel.app)
- **REST API Base URL (HTTPS):** https://onboardflow-coral.vercel.app/api
- **Kiến trúc:** Một hệ thống — Hai nền tảng (Website Quản trị + PWA & React Native Expo App) dùng chung Backend Express REST API và MongoDB Atlas (mọi thao tác thêm/sửa/xóa đều lưu bền vững trên MongoDB Atlas, không bị mất khi đăng xuất).
- **Tài khoản demo (đã đồng bộ email theo đúng họ tên trên MongoDB Atlas):**

| Vai trò | Họ tên | Email | Mật khẩu mặc định | Nền tảng sử dụng |
|---|---|---|---|---|
| `ADMIN` (Quản trị HR) | Lê Thị Hồng Hạnh | `admin@onboardflow.local` | `Admin@123` | Website Quản trị (`/dashboard`, `/employees`, `/tasks`, `/mentors`, `/submissions`, `/questions`, `/documents`, `/departments`, `/reports`) |
| `EMPLOYEE` (Nhân viên) | Trần Minh Quân | `minh.quan@onboardflow.local` | `Employee@123` | App Android (Expo / PWA) & `/my-onboarding` (25% — 1 Đạt, 1 Chờ duyệt) |
| `EMPLOYEE` (Nhân viên) | Vũ Ngọc Mai | `ngoc.mai@onboardflow.local` | `Employee@123` | App Android (Expo / PWA) & `/my-onboarding` (50% — 2 Đạt, 1 Chờ duyệt) |
| `EMPLOYEE` (Nhân viên) | Nguyễn Hoàng Long | `hoang.long@onboardflow.local` | `Employee@123` | App Android (Expo / PWA) & `/my-onboarding` (75% — 3 Đạt, 1 Chờ duyệt) |
| `EMPLOYEE` (Nhân viên) | Lê Thanh Tùng | `thanh.tung@onboardflow.local` | `Employee@123` | App Android (Expo / PWA) & `/my-onboarding` (50% — 2 Đạt, 1 Chờ duyệt, 1 Cần bổ sung) |
| `EMPLOYEE` (Nhân viên) | Đỗ Khánh Linh | `khanh.linh@onboardflow.local` | `Employee@123` | App Android (Expo / PWA) & `/my-onboarding` (100% — 4/4 Đạt) |

- **Đội ngũ Mentor mặc định:** Phạm Quốc Bảo (`quoc.bao@onboardflow.local`), Đặng Hoàng Nam (`hoang.nam@onboardflow.local`), Bùi Thu Thảo (`thu.thao@onboardflow.local`).

---

## 1. Mô tả bài toán

- **Vấn đề thực tế:** Khi doanh nghiệp tiếp nhận nhân viên mới, bộ phận HR và người hướng dẫn (Mentor) thường giao việc qua nhiều tin nhắn/email rời rạc, dẫn đến bỏ sót nhiệm vụ thiết lập tài khoản/bảo mật, khó kiểm chứng nhân viên đã hoàn thành chưa và không tổng hợp được thắc mắc phát sinh trong tuần đầu.
- **Đối tượng sử dụng:**
  - **Quản trị / HR & Mentor (`ADMIN`)**: điều phối danh mục người hướng dẫn, nhiệm vụ hội nhập, nghiệm thu minh chứng và giải đáp thắc mắc.
  - **Nhân viên mới (`EMPLOYEE`)**: xem checklist cần làm, lưu nháp/nộp minh chứng kèm xác nhận hoàn thành, ghim nhiệm vụ quan trọng và đặt câu hỏi.
- **Lợi ích:** Tập trung hóa quy trình hội nhập trên cùng cơ sở dữ liệu MongoDB; đồng bộ tức thời giữa quản trị web (cài được dưới dạng PWA) và ứng dụng di động Android (React Native Expo).

---

## 2. Vai trò người dùng

| Vai trò | Quyền hạn & Trách nhiệm |
|---|---|
| **ADMIN** | CRUD Người hướng dẫn (`mentors`), CRUD & Công bố/Ẩn Nhiệm vụ hội nhập (`tasks`), xem hồ sơ minh chứng đã gửi (`SUBMITTED`/`APPROVED`/`REJECTED`), Duyệt hoặc Từ chối kèm lý do (`submissions`), trả lời câu hỏi (`questions`), xem thống kê `dashboard`. **Không xem/sửa bản nháp (`DRAFT`) riêng tư của nhân viên.** |
| **EMPLOYEE** | Xem các nhiệm vụ đã công bố (`isPublished=true`), tạo/sửa/xóa minh chứng ở trạng thái `DRAFT`, xác nhận & gửi nghiệm thu (`SUBMITTED`), xem kết quả/lý do từ chối, tạo/sửa/xóa câu hỏi đang chờ (`OPEN`), quản lý danh sách nhiệm vụ đã lưu cục bộ trên thiết bị (`AsyncStorage`). |

---

## 3. Luồng hoạt động nghiệp vụ chính

1. **Admin tạo Mentor & công bố Nhiệm vụ** trên Website (`/mentors`, `/tasks/new`) → lưu vào MongoDB qua REST API.
2. **Nhân viên mở app Expo (hoặc `/my-onboarding`)** → gọi `GET /api/tasks` lấy checklist nhiệm vụ công bố kèm trạng thái cá nhân.
3. **Nhân viên tạo nháp minh chứng** (`POST /api/submissions` → `DRAFT`), chỉnh sửa nội dung, tích xác nhận hoàn thành và **Gửi nghiệm thu** (`PUT /api/submissions/:id/submit` → `SUBMITTED`).
4. **Admin nghiệm thu trên Website** (`/submissions/:id` → `PUT /api/submissions/:id/review`) chọn `APPROVED` (đạt) hoặc `REJECTED` (yêu cầu bổ sung kèm `reviewNote`).
5. **Nhân viên đặt câu hỏi** trên mobile (`POST /api/questions` → `OPEN`) → **Admin trả lời trên web** (`PUT /api/questions/:id` → `ANSWERED`) → **Nhân viên làm mới trên app** để nhận phản hồi.

### Bảng chuyển trạng thái hồ sơ minh chứng (`Submission`)

| Từ trạng thái | Sang trạng thái | Ai thực hiện & Điều kiện |
|---|---|---|
| *(Mới)* | `DRAFT` | Chủ hồ sơ (`EMPLOYEE`); nhiệm vụ đang công bố và chưa có hồ sơ `DRAFT`/`SUBMITTED`/`APPROVED` trùng cho nhiệm vụ đó (`409`). |
| `DRAFT` | `SUBMITTED` | Chủ hồ sơ; `evidenceNote` không rỗng và `employeeConfirmed = true`. |
| `DRAFT` | *(Xóa)* | Chủ hồ sơ; chỉ xóa được khi còn `DRAFT` (`409` nếu đã gửi). |
| `SUBMITTED` | `APPROVED` | `ADMIN`; cập nhật `reviewedBy`, `reviewedAt`. |
| `SUBMITTED` | `REJECTED` | `ADMIN`; bắt buộc nhập `reviewNote` (`400` nếu rỗng). |
| `APPROVED` | *(Không đổi)* | Khóa sau khi đã nghiệm thu đạt (`409` nếu thao tác lại). |

---

## 4. Danh sách chức năng hai nền tảng

### Website + Progressive Web App (Pug + CSS + JS)
1. `/login` — Đăng nhập xác thực phiên cookie HttpOnly, nút chọn tài khoản demo, cài đặt PWA.
2. `/dashboard` (`ADMIN`) — Thống kê số nhân viên, nhiệm vụ công bố, hồ sơ chờ duyệt, tỉ lệ hoàn thành, biểu đồ donut **Tiến độ hội nhập** và biểu đồ cột **Nhiệm vụ theo trạng thái**.
3. `/employees` (`ADMIN`) — Quản lý nhân viên mới (tìm kiếm, thêm/sửa/xóa, theo dõi thanh tiến độ từng người).
4. `/tasks`, `/tasks/new`, `/tasks/:id/edit` (`ADMIN`) — Tìm kiếm, lọc danh mục/trạng thái công bố, thêm/sửa/xóa nhiệm vụ (chặn ẩn/xóa nếu đã có minh chứng).
5. `/mentors` (`ADMIN`) — Quản lý đội ngũ Mentor với ảnh đại diện thực tế, lọc tìm kiếm, chặn xóa nếu đang gắn nhiệm vụ.
6. `/submissions`, `/submissions/:id` (`ADMIN`) — Lọc danh sách minh chứng đã gửi, xem ảnh minh chứng trực tiếp, nghiệm thu Đạt / Từ chối.
7. `/questions` (`ADMIN`) — Lọc câu hỏi `OPEN`/`ANSWERED` và phản hồi trực tiếp.
8. `/documents` (`ADMIN`) — Kho tài liệu hội nhập (sổ tay, chính sách, phúc lợi, hỗ trợ tải lên `.JPG/.PNG/.PDF`).
9. `/departments` (`ADMIN`) — Quản lý đơn vị & phòng ban kèm số lượng nhân viên/mentor thực tế.
10. `/reports` (`ADMIN`) — Báo cáo tiến độ hội nhập toàn công ty & xuất file CSV (`GET /api/reports/export.csv`).
11. `/my-onboarding` (`EMPLOYEE`) — Trang **xem & đối chiếu dữ liệu hai chiều** từ Android (chỉ đọc; mọi thao tác nộp minh chứng, đặt câu hỏi và xác nhận hoàn thành thực hiện trên ứng dụng Android).
12. **PWA (`/manifest.webmanifest`, `/sw.js`, `/offline`)** — Cho phép cài đặt Website thành ứng dụng trên Android, iOS và Desktop, cache tài nguyên tĩnh và hiển thị trang ngoại tuyến khi mất mạng.

### Ứng dụng Di động (React Native / Expo)
1. `LoginScreen` — Đăng nhập an toàn (lưu JWT bằng `expo-secure-store`), cấu hình linh hoạt API URL (LAN/HTTPS), chặn màn hình tác nghiệp nếu đăng nhập nhầm tài khoản `ADMIN` và cho phép đăng xuất.
2. `ChecklistScreen` — Danh sách nhiệm vụ công bố, tìm kiếm, lọc nhóm (`SETUP`, `SECURITY`, `CULTURE`, `ROLE`), pull-to-refresh, hiển thị Loading / Empty / Error.
3. `TaskDetailScreen` — Chi tiết nhiệm vụ, thông tin Mentor, nút ghim yêu thích cục bộ (`AsyncStorage`), nút tạo/xem minh chứng.
4. `SubmissionFormScreen` — Tạo & sửa `DRAFT`, kiểm tra dữ liệu nhập, khóa nút chống nhấn lặp, giữ nguyên form khi mất mạng.
5. `MySubmissionsScreen` & `SubmissionDetailScreen` — Lọc minh chứng theo trạng thái, xóa nháp có hộp thoại xác nhận, xem nhận xét HR.
6. `QuestionsScreen` — Đặt câu hỏi mới, xóa câu hỏi `OPEN`, xem câu trả lời từ HR/Mentor.
7. `FavoritesScreen` — Tính năng thiết bị: lưu danh sách `taskId` yêu thích bằng `AsyncStorage` tách riêng theo `userId`, tự bỏ qua nhiệm vụ đã bị ẩn/xóa khi đồng bộ API.
8. `ProfileScreen` — Xem/cập nhật họ tên, đổi API URL runtime, đăng xuất.

---

## 5. Tổ chức dữ liệu MongoDB

Hệ thống gồm `users` (tài khoản) và **06 collection nghiệp vụ**: `mentors`, `tasks`, `submissions`, `questions`, `departments`, `documents`.

| Collection | Trường dữ liệu chính | Ràng buộc & Index |
|---|---|---|
| `users` | `_id`, `name`, `email`, `passwordHash`, `role` (`ADMIN`/`EMPLOYEE`), `department`, `jobTitle`, `avatarUrl`, `startDate` | `email` unique lowercase; mật khẩu băm bằng `bcryptjs`; không trả `passwordHash`. |
| `mentors` | `_id`, `name`, `email`, `department`, `title`, `specialty`, `avatarUrl`, `isActive` | `email` unique; không xóa khi đang được tham chiếu bởi `tasks` (`409`). |
| `tasks` | `_id`, `title`, `category` (`SETUP`/`CULTURE`/`SECURITY`/`ROLE`), `description`, `mentorId`, `dueDays`, `isPublished`, `imageUrl` | `dueDays` nguyên `>= 1`; mặc định `isPublished=false`; không ẩn/xóa khi đã có `submissions` (`409`). |
| `submissions` | `_id`, `taskId`, `employeeId`, `evidenceNote`, `evidenceUrl`, `employeeConfirmed`, `status`, `reviewNote`, `reviewedBy`, `reviewedAt` | `employeeId` lấy từ JWT; **unique partial index** `{ taskId, employeeId }` khi `status` thuộc `DRAFT`/`SUBMITTED`/`APPROVED` (`409` nếu trùng). |
| `questions` | `_id`, `taskId` (nullable), `employeeId`, `question`, `answer`, `status` (`OPEN`/`ANSWERED`), `answeredBy`, `answeredAt` | Nhân viên chỉ sửa/xóa khi `status=OPEN`; Admin cập nhật `answer` chuyển sang `ANSWERED`. |

---

## 6. Thiết kế REST API (26 Endpoints)

- **Base URL:** `https://onboardflow-bo-mang-quoc-hoang.vercel.app/api` (hoặc `http://localhost:3000/api` khi chạy cục bộ).
- **Quy ước phản hồi:** Thành công trả `{ "data": ... }` (`200`/`201`) hoặc `204 No Content` (`DELETE`); lỗi trả `{ "error": { "code": "...", "message": "..." } }` với mã `400`, `401`, `403`, `404`, `409`, `500`.
- **Postman Collection:** Import [OnboardFlow.postman_collection.json](postman/OnboardFlow.postman_collection.json) và [OnboardFlow.postman_environment.json](postman/OnboardFlow.postman_environment.json).

| # | Method & Endpoint | Quyền | Đầu vào chính | Kết quả / Mã lỗi chính |
|---|---|---|---|---|
| 01 | `POST /api/auth/login` | Public | `email`, `password` | `200` (`token`, `user` + cookie); `400`, `401` |
| 02 | `POST /api/auth/logout` | Public | — | `200` xóa cookie phiên |
| 03 | `GET /api/profile` | A / E | Bearer / Cookie | `200` user hiện tại; `401` |
| 04 | `PUT /api/profile` | A / E | `name`, `jobTitle?` | `200` user cập nhật; `400` nếu tên rỗng |
| 05 | `GET /api/users` | `ADMIN` | — | `200` danh sách nhân viên; `403` |
| 06 | `GET /api/mentors` | A / E | query: `q`, `department` | `200` mảng Mentor |
| 07 | `POST /api/mentors` | `ADMIN` | `name`, `email`, `department`, `title` | `201` Mentor; `400`, `409` trùng email |
| 08 | `PUT /api/mentors/:id` | `ADMIN` | thông tin Mentor | `200`; `400`, `404` |
| 09 | `DELETE /api/mentors/:id` | `ADMIN` | `id` | `204`; `404`, `409` nếu gắn task |
| 10 | `GET /api/tasks` | A / E | `q`, `category`, `isPublished` (A) | `200` danh sách (E chỉ thấy công bố) |
| 11 | `POST /api/tasks` | `ADMIN` | `title`, `category`, `description`, `mentorId`, `dueDays`, `isPublished` | `201`; `400`, `404` |
| 12 | `GET /api/tasks/:id` | A / E | `id` | `200`; `400`, `404` nếu ẩn với E |
| 13 | `PUT /api/tasks/:id` | `ADMIN` | các trường của Task | `200`; `409` nếu ẩn task đã có submission |
| 14 | `DELETE /api/tasks/:id` | `ADMIN` | `id` | `204`; `409` nếu đã có submission |
| 15 | `GET /api/submissions` | A / E | `status`, `taskId` | `200` (E chỉ của mình; A không thấy `DRAFT`) |
| 16 | `POST /api/submissions` | `EMPLOYEE` | `taskId`, `evidenceNote`, `evidenceUrl`, `employeeConfirmed` | `201` (`DRAFT`); `409` nếu trùng/task ẩn |
| 17 | `GET /api/submissions/:id` | Chủ / A | `id` | `200`; `403` nếu xem của người khác hoặc A xem `DRAFT` |
| 18 | `PUT /api/submissions/:id` | Chủ (`E`) | `evidenceNote`, `evidenceUrl`, `employeeConfirmed` | `200`; `403`, `409` nếu khác `DRAFT` |
| 19 | `DELETE /api/submissions/:id` | Chủ (`E`) | `id` | `204`; `403`, `409` nếu khác `DRAFT` |
| 20 | `PUT /api/submissions/:id/submit` | Chủ (`E`) | `{}` | `200` (`SUBMITTED`); `400`, `409` |
| 21 | `PUT /api/submissions/:id/review` | `ADMIN` | `decision` (`APPROVED`/`REJECTED`), `reviewNote` | `200`; `400`, `409` nếu khác `SUBMITTED` |
| 22 | `GET /api/questions` | A / E | `status`, `taskId` | `200` (E chỉ của mình, A tất cả) |
| 23 | `POST /api/questions` | `EMPLOYEE` | `taskId?`, `question` | `201` (`OPEN`); `400`, `404` |
| 24 | `PUT /api/questions/:id` | A / Chủ | `answer` (A) hoặc `question` (E khi `OPEN`) | `200`; `403`, `409` |
| 25 | `DELETE /api/questions/:id` | A / Chủ | `id` | `204`; `403`, `409` nếu E xóa câu đã trả lời |
| 26 | `GET /api/dashboard` | `ADMIN` | — | `200` số liệu tổng hợp & hoạt động gần đây |

---

## 7. Thiết kế giao diện & Luồng điều hướng

- **Website + PWA:** Sidebar điều hướng cố định trên desktop (drawer trên mobile): `Login → Dashboard → Tasks / Mentors / Submissions / Questions` (hoặc `/my-onboarding` cho tài khoản Employee). Tích hợp hình ảnh thực tế (`hero-onboarding.jpg`, chân dung Mentor `mentor-1.jpg`, `mentor-2.jpg`) và icon PWA (`icon-192.png`, `icon-512.png`).
- **Mobile Expo:** `Login → MainTabs (Checklist | Minh chứng | Hỏi đáp | Đã lưu | Cá nhân)`. Luồng chi tiết dùng tham số ID: `Checklist → TaskDetail (taskId) → SubmissionForm (taskId/submissionId) → SubmissionDetail (submissionId)`.

---

## 8. Kiến trúc hệ thống

```text
Website (Pug + CSS + JS + PWA) ─┐
                                 ├──► Express REST API (NodeJS MVC) ──► MongoDB
Mobile App (React Native / Expo)─┘    routes → controllers → services → models
```

- **Tổ chức thư mục:**
  - `backend/` — `src/config/`, `src/models/`, `src/middleware/`, `src/services/`, `src/controllers/`, `src/routes/`, `src/views/`, `public/` (CSS, JS, ảnh, `manifest.webmanifest`, `sw.js`), `tests/`
  - `mobile/` — `src/config/`, `src/storage/`, `src/services/`, `src/hooks/`, `src/components/`, `src/navigation/`, `src/screens/`, `assets/`
  - `postman/` — Collection + Environment mẫu

---

## 9. Hướng dẫn cài đặt, chạy & Kế hoạch kiểm thử

### Cài đặt & Khởi chạy Backend + Website PWA
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```
Truy cập `http://localhost:3000` (trên Chrome/Edge Android hoặc Desktop có nút **Cài app PWA** để cài trực tiếp).

### Chạy kiểm thử tự động Backend
```bash
cd backend
npm test
```

### Khởi chạy Mobile React Native (Expo)
```bash
cd mobile
npm install
npx expo start
```
- Trên Android Emulator: mặc định trỏ `http://10.0.2.2:3000/api`.
- Trên điện thoại thật hoặc server HTTPS: có thể đổi trực tiếp tại mục **Cấu hình máy chủ API** ngay trên màn hình Login hoặc màn hình Cá nhân.

### Kịch bản kiểm thử tích hợp (T01–T11)
| Mã | Tình huống | Kết quả mong đợi |
|---|---|---|
| T01 | Đăng nhập cùng tài khoản Employee trên Web & Mobile; Admin trên Web | Đúng vai trò, không tin role từ client |
| T02 | Admin tạo & công bố Task mới trên Web | Mobile kéo làm mới Checklist thấy ngay Task mới |
| T03 | Mobile tạo DRAFT minh chứng, sửa và xóa nháp | `/my-onboarding` trên Web phản ánh chính xác |
| T04 | Gửi dữ liệu thiếu / `dueDays <= 0` / ID sai định dạng / ID không tồn tại | Trả đúng mã `400`, `404` với JSON `{ error }` |
| T05 | Employee B sửa/xóa hồ sơ của A; Employee tạo Task | Backend chặn `403 FORBIDDEN` |
| T06 | Tắt mạng trên Mobile khi tải danh sách hoặc gửi form | Hiển thị `ErrorView` / giữ dữ liệu form, không crash |
| T07 | Employee gửi minh chứng → Admin duyệt trên Web → Employee xem kết quả | Chuyển `APPROVED`, hiển thị nhận xét HR |
| T08 | Tạo 2 hồ sơ `DRAFT`/`SUBMITTED`/`APPROVED` trùng 1 nhiệm vụ của cùng nhân viên | Trả `409 DUPLICATE_SUBMISSION` |
| T09 | Sửa/xóa hồ sơ đã `SUBMITTED`; xóa Task đã có hồ sơ | Trả `409`, dữ liệu giữ nguyên |
| T10 | Lưu yêu thích nhiệm vụ trên Mobile, đóng mở app & đổi tài khoản | Lưu riêng theo `userId` trong `AsyncStorage` |
| T11 | Cài PWA trên trình duyệt / Build APK Expo trỏ HTTPS | Chạy ổn định không phụ thuộc localhost |

---

## 10. Ảnh minh chứng thực tế thao tác từng bước (Web Quản trị & App Nhân viên)

Toàn bộ ảnh dưới đây được chụp trực tiếp trên bản triển khai HTTPS production (https://onboardflow-coral.vercel.app) kết nối MongoDB Atlas:

### Bước 1 — Dashboard Quản trị HR: 4 thẻ KPI điều hướng nhanh & Biểu đồ tiến độ (5 nhân viên)
Cả 4 thẻ KPI (**Nhân viên mới**, **Nhiệm vụ công bố**, **Chờ nghiệm thu**, **Tỉ lệ hoàn thành**) đều bấm được trực tiếp sang trang chi tiết tương ứng. Biểu đồ donut **Tiến độ hội nhập** (60% Hoàn thành · 20% Đang thực hiện · 20% Chưa bắt đầu) và biểu đồ cột **Nhiệm vụ theo trạng thái** (4 / 4 / 12) cập nhật tức thời từ MongoDB Atlas.

![Bước 1 - Dashboard Quản trị OnboardFlow với 4 KPI bấm được và biểu đồ 5 nhân viên](docs/screenshots/01-admin-dashboard-desktop.png)

### Bước 2 — Bấm thẻ KPI "Chờ nghiệm thu" → Danh sách Nghiệm thu minh chứng kèm nút `← Quay lại`
Khi quản trị bấm vào thẻ **Chờ nghiệm thu (4)** trên Dashboard, hệ thống mở ngay `/submissions?status=SUBMITTED` hiển thị 4 sản phẩm tác nghiệp chờ duyệt của nhân viên (Lê Thanh Tùng, Nguyễn Hoàng Long, Vũ Ngọc Mai, Trần Minh Quân), kèm nút **`← Quay lại`** ở thanh trên cùng.

![Bước 2 - Trang Nghiệm thu minh chứng có nút Quay lại và 4 hồ sơ chờ duyệt](docs/screenshots/03-admin-submissions-review.png)

### Bước 3 — Giao diện Quản lý Nhân viên trên Di động (Mobile 390×844)
Bố cục tự động chuyển sang 1 cột gọn gàng trên điện thoại, form thêm nhân viên ở trên, danh sách nhân viên có thanh cuộn ngang mượt mà ở dưới với bộ email đồng bộ theo đúng họ tên.

![Bước 3 - Giao diện Quản lý Nhân viên trên Di động](docs/screenshots/02-admin-employees-mobile.png)

### Bước 4 — Màn hình Nhân viên Hội nhập (`/my-onboarding` — Trần Minh Quân)
Nhân viên xem tiến độ cá nhân, checklist 4 nhiệm vụ được giao, các minh chứng đã nộp kèm nhận xét của HR, kho tài liệu hội nhập và mục hỏi đáp trực tiếp.

![Bước 4 - Màn hình Hội nhập Nhân viên Trần Minh Quân](docs/screenshots/04-employee-onboarding-checklist.png)

### Bước 5 — Nhân viên bấm "Nộp sản phẩm tác nghiệp" gửi quản trị duyệt
Trên từng nhiệm vụ chưa hoàn thành (hoặc bị từ chối cần làm lại), nhân viên bấm **`📤 Nộp sản phẩm tác nghiệp`** để nhập mô tả kết quả, đính kèm ảnh/PDF minh chứng, tích xác nhận hoàn thành và bấm **`✓ Nộp sản phẩm cho quản trị duyệt`** (hoặc **Lưu nháp**).

![Bước 5 - Form nộp sản phẩm tác nghiệp của nhân viên gửi quản trị duyệt](docs/screenshots/05-employee-submit-evidence.png)
