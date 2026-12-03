# 🍜 FoodVibe - Review Quán Ăn, Hôm Nay Ăn Gì & Rủ Bạn Đi Ăn

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?logo=prisma)

**FoodVibe** là nền tảng khám phá và đánh giá ẩm thực chân thực, tích hợp vòng quay chọn món ăn ngẫu nhiên cùng hệ thống mạng xã hội kết bạn và **"rủ nhau đi ăn"**. Ứng dụng hỗ trợ giao diện **Dark Mode** và được tối ưu hóa toàn diện cho thiết bị di động (**Mobile Web**).

---

## ✨ Tính Năng Nổi Bật

1. **📝 Review Quán Ăn & Ảnh Thực Tế (`/restaurants/[id]`):**
   - Thực khách tự do đánh giá 1–5 sao, viết cảm nhận và tải lên nhiều ảnh chụp thực tế của quán ăn (lưu trữ trực tiếp tại `/public/uploads`).
2. **🏪 Khu Vực Chủ Quán (`/owner`):**
   - Chủ quán tạo địa điểm quán ăn mới, cập nhật địa chỉ, giờ mở cửa, khoảng giá, ảnh đại diện và quản lý thực đơn món ăn kèm giá tiền chi tiết.
3. **🛡️ Hệ Thống Quản Trị Admin (`/admin`):**
   - Phê duyệt hoặc từ chối (kèm lý do) các quán ăn mới đăng ký của chủ quán.
   - Kiểm duyệt và xóa các bài review sai sự thật, phá hoại quán.
   - Tiếp nhận và xử lý danh sách báo xấu từ cộng đồng.
4. **🚩 Hệ Thống Báo Xấu (Report):**
   - Toàn bộ người dùng có thể báo cáo quán ăn hoặc review vi phạm (spam, sai sự thật, ngôn từ không phù hợp).
5. **🎲 Hôm Nay Ăn Gì? - Chọn Món Ngẫu Nhiên (`/trua-nay-an-gi`):**
   - Vòng quay dải thẻ món ăn mượt mà, tích hợp hiệu ứng âm thanh (Web Audio API), pháo giấy confetti, lọc theo danh mục/thành phố và nút **"Rủ bạn đi ăn món này ngay"**.
6. **👥 Kết Bạn & Rủ Nhau Đi Ăn (`/friends`, `/invitations`):**
   - Tìm kiếm người dùng, gửi/chấp nhận lời mời kết bạn.
   - Gửi lời mời cụ thể: *"Rủ bạn X đi ăn món A tại quán B vào lúc..."* và theo dõi trạng thái (Chờ trả lời / Đồng ý / Từ chối).
7. **🌙 Dark Mode & 📱 Giao Diện Mobile:**
   - Chuyển đổi Sáng / Tối trực quan ngay trên Navbar, tự động lưu vào `localStorage`.
   - Thanh điều hướng đáy (Bottom Navigation) thiết kế riêng cho màn hình điện thoại.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Local

### Yêu cầu hệ thống
- [Node.js](https://nodejs.org/) (phiên bản 18 trở lên)

### Cách 1: Chạy nhanh 1-Click (Khuyên dùng)

Clone repository về máy:
```bash
git clone https://github.com/phanharany/foodvibe.git
cd foodvibe
```

- **Windows:** Nhấp đúp chuột vào file `start.bat`.
- **macOS / Linux:**
  ```bash
  chmod +x start.sh
  ./start.sh
  ```

Script sẽ tự động cài thư viện (`npm install`), khởi tạo SQLite database, nạp dữ liệu mẫu và mở trình duyệt tại `http://localhost:3000`.

### Cách 2: Chạy thủ công bằng dòng lệnh

```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Khởi tạo cơ sở dữ liệu SQLite & nạp dữ liệu mẫu
npx prisma db push
node prisma/seed.js

# 3. Khởi động máy chủ Development
npm run dev

# Hoặc Build & chạy bản Production:
npm run build
npm start
```

Mở trình duyệt và truy cập: **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 Tài Khoản Trải Nghiệm Mẫu (Demo)

Tại trang Đăng nhập (`/login`), hệ thống có sẵn **4 nút điền nhanh 1-click**:

| Vai Trò | Email | Mật Khẩu | Quyền Hạn |
| :--- | :--- | :--- | :--- |
| **👑 Quản trị viên (Admin)** | `admin@foodvibe.vn` | `admin123` | Phê duyệt quán, xóa review vi phạm, xử lý báo xấu |
| **🏪 Chủ quán (Owner)** | `owner.lan@foodvibe.vn` | `owner123` | Tạo địa điểm quán, upload ảnh, quản lý thực đơn & giá |
| **🍜 Thực khách (User)** | `viet@foodvibe.vn` | `user123` | Viết review kèm ảnh, quay chọn món, kết bạn, nhận kèo ăn |
| **📸 Reviewer (User)** | `mai@foodvibe.vn` | `user123` | Đánh giá quán, gửi lời mời rủ bạn bè đi ăn |

---

## 📂 Cấu Trúc Thư Mục

```text
foodvibe/
├── prisma/
│   ├── schema.prisma        # Định nghĩa lược đồ SQLite (User, Restaurant, Dish, Review, Report, Friendship, Invitation)
│   └── seed.js              # Dữ liệu mẫu (quán ăn, món ăn, tài khoản demo)
├── public/
│   └── uploads/             # Lưu trữ hình ảnh thực tế người dùng tải lên
├── src/
│   ├── app/
│   │   ├── admin/           # Trang quản trị (Duyệt quán, kiểm duyệt review, xử lý báo xấu)
│   │   ├── api/             # REST API routes (auth, restaurants, dishes, reviews, reports, friends, invitations, upload)
│   │   ├── friends/         # Quản lý bạn bè
│   │   ├── invitations/     # Quản lý kèo "Rủ nhau đi ăn"
│   │   ├── login/ & register/ # Đăng nhập & Đăng ký tài khoản
│   │   ├── owner/           # Cổng quản lý cho Chủ quán
│   │   ├── profile/         # Trang cá nhân
│   │   ├── restaurants/     # Danh sách quán & Chi tiết quán ăn
│   │   └── trua-nay-an-gi/  # Vòng quay chọn món ngẫu nhiên
│   ├── components/          # Navbar, Footer, MobileBottomNav, InviteModal, ReportModal
│   ├── context/             # AuthContext, ThemeContext (Dark Mode)
│   └── lib/                 # Prisma client, JWT auth helpers, tiện ích định dạng
├── start.bat                # Script khởi chạy nhanh cho Windows
└── start.sh                 # Script khởi chạy nhanh cho macOS / Linux
```

---

## 🛠️ Công Nghệ Sử Dụng

- **Framework:** Next.js 14 (App Router, React 18, TypeScript)
- **Styling & UI:** Tailwind CSS (Dark Mode `class`), Lucide Icons, Canvas Confetti
- **Audio:** Web Audio API
- **Database & ORM:** Prisma ORM + SQLite (không cần cài đặt server database ngoài)
- **Authentication:** JWT HTTP-only Cookies & `bcryptjs`
