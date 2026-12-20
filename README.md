# 🚀 CF-ViCode — Bộ khung Vibe-Coding trên Cloudflare Free Tier

> 🌐 **Ngôn ngữ / Language:** **Tiếng Việt** | [English](./README.en.md)  
> 🔗 Trang tài liệu & Hệ sinh thái: [https://t4vn.com](https://t4vn.com) | Chủ quản: [T4VN](https://t4vn.com)

**CF-ViCode** là bộ khởi tạo mã nguồn mở (100% Open Source) giúp bất kỳ ai cũng có thể dùng **AI Agent** (Claude Code, Gemini CLI, Cursor, Windsurf, OpenAI Codex...) để tự tạo một website hoàn chỉnh, **miễn phí hạ tầng trọn đời** trên Cloudflare, đạt chuẩn **SEO & Google PageSpeed 95–100 điểm**, bảo mật đa lớp và tuân thủ pháp lý Việt Nam.

<img width="2879" height="1408" alt="banner" src="https://github.com/user-attachments/assets/4e4c052d-5b33-440f-9117-18e13e4a05c5" />

---

## ✨ Tại sao nên dùng CF-ViCode?

Khi "vibe-code" (lập trình bằng cách ra lệnh cho AI), người dùng thường gặp 4 vấn đề lớn: **tốn tiền thuê server**, **lộ mật khẩu/API key**, **web tải chậm & không chuẩn SEO**, và **thiếu các trang chính sách theo luật Việt Nam**. **CF-ViCode** giải quyết triệt để nhờ bộ quy tắc tích hợp sẵn trong `AGENTS.md`:

- **💸 0đ Chi phí Hạ tầng (100% Cloudflare Free Tier):** Chạy trọn gói Frontend + Backend API trên Cloudflare Workers (`src/index.ts`), kết hợp D1 (Database SQL), KV (Cache/Session), R2 (Lưu trữ ảnh/CDN không phí băng thông) và Durable Objects (Realtime).
- **⚡ Sử dụng Cloudflare CLI (`cf`) thế hệ mới:** Quản lý toàn bộ dự án, database và DNS chỉ bằng các câu lệnh `cf` ngắn gọn (`cf dev`, `cf deploy`).
- **🚀 Chuẩn SEO & Google PageSpeed (95–100 Điểm):** Ép AI tối ưu Core Web Vitals (`CLS = 0`, `LCP < 1.5s`, System Font, `fetchpriority`, `lazy-loading`), tích hợp sẵn JSON-LD Schema, Meta/Open Graph, `/robots.txt` và `/sitemap.xml` tự động.
- **🔒 Bảo mật Đa lớp Chuẩn Edge:** Băm mật khẩu bằng **Web Crypto API (PBKDF2 + Salt ngẫu nhiên)**, mã hóa biến môi trường trên server (`cf workers secrets`), chống bot bằng **Cloudflare Turnstile** và gợi ý khóa chặt khu vực `/admin` bằng **Cloudflare Zero Trust**.
- **🇻🇳 Tuân thủ Pháp lý Việt Nam (Cập nhật Luật 2025–2026):** Tự động sinh sẵn các trang Chính sách bảo mật, Điều khoản sử dụng (Luật BVDLCN 2025), bộ chính sách Bộ Công Thương (Luật TMĐT 2025), nhãn nhận diện AI (Luật AI 2025), phân loại/cảnh báo độ tuổi Game (Nghị định 147/2024/NĐ-CP) kèm hướng dẫn nộp hồ sơ chi tiết.

---

## 📂 Cấu trúc Dự án

```text
cf-vicode/
├── AGENTS.md              # Bộ luật kiến trúc, bảo mật, SEO & pháp lý VN cho AI Agent
├── CLAUDE.md              # Tự động kích hoạt luật cho Claude Code
├── GEMINI.md              # Tự động kích hoạt luật cho Gemini CLI / Google AI Studio
├── .cursorrules           # Tự động kích hoạt luật cho Cursor / Windsurf
├── cloudflare.config.ts   # Cấu hình Cloudflare Worker & Static Assets
├── package.json           # Các lệnh chạy nhanh (cf dev, cf build, cf deploy)
├── tsconfig.json          # Cấu hình TypeScript chuẩn Edge Runtime
├── .dev.vars.example      # Mẫu biến môi trường bảo mật khi chạy local
├── README.md              # Tài liệu hướng dẫn (Tiếng Việt)
├── README.en.md           # Documentation (English)
└── src/
    ├── index.ts           # Entry point của Cloudflare Worker (Backend API + Frontend)
    ├── config/            # Định nghĩa Env bindings, site.ts và từ điển song ngữ i18n.ts
    ├── api/               # Các route API backend (/api/*, /api/me/personal-data, /api/admin/*)
    ├── migrations/        # Các file .sql quản lý cơ sở dữ liệu Cloudflare D1 (0001_init.sql)
    ├── public/            # Giao diện Frontend, favicon.svg (64x64), logo.svg, _headers
    └── utils/             # Bảo mật (crypto, jwt, turnstile, storage, realtime), seo.ts, compliance.ts
```

Các route mặc định tích hợp sẵn: `/privacy`, `/terms`, `/robots.txt`, `/sitemap.xml`, `/api/health`.
Kiểm tra nhanh trước khi chạy hoặc deploy: `npm run typecheck`, `npm test`, `npm run build`.

---

## 🛠️ Bước 1: Chuẩn bị trước khi bắt đầu (Chỉ làm 1 lần)

1. **Đăng ký tài khoản Cloudflare miễn phí:** Truy cập [https://cloudflare.com](https://cloudflare.com) và tạo tài khoản.
2. **Mua tên miền giá rẻ (Tùy chọn):** Bạn có thể mua tên miền ở bất kỳ nhà cung cấp nào. Gợi ý các đuôi tên miền Việt Nam được trợ giá rất rẻ (khoảng 400k – 500k cho 5 năm sử dụng): **`.io.vn`**, **`.id.vn`**, **`.ai.vn`**, sau đó trỏ Nameserver về Cloudflare.
3. **Cài đặt Node.js:** Tải và cài đặt phiên bản **Node.js LTS mới nhất** từ [nodejs.org](https://nodejs.org) *(Lưu ý: Không dùng Bun)*.
4. **Cài đặt Cloudflare CLI (`cf`) và đăng nhập:** Mở Terminal / Command Prompt và chạy 2 lệnh sau:
   ```bash
   npm install --global cf
   cf auth login
   ```

---

## 💻 Bước 2: Tải CF-ViCode về máy

Mở Terminal tại thư mục bạn muốn lưu dự án và chạy:

```bash
git clone https://github.com/T4VN/cf-ViCode
cd cf-ViCode
npm install
```

---

## 🤖 Bước 3: Ra lệnh (Prompt) cho AI Agent xây web

Mở thư mục `cf-ViCode` bằng công cụ AI yêu thích của bạn (**Claude Code**, **Gemini CLI**, **Cursor**, **Windsurf**, **VS Code Copilot**...) và nhập yêu cầu bằng tiếng Việt tự nhiên.

### 💡 Một số mẫu Prompt gợi ý:

* **Làm Web Giới thiệu / Portfolio / Blog cá nhân:**
  > *"Hãy đọc kỹ quy tắc trong AGENTS.md và xây dựng cho tôi một website giới thiệu bản thân kết hợp blog chia sẻ kiến thức công nghệ. Giao diện tối giản, chuẩn SEO 100 điểm PageSpeed, có trang `/admin` bảo vệ bằng Zero Trust để đăng bài lưu vào Cloudflare D1 và upload ảnh lên R2."*

* **Làm Web Bán hàng / Dịch vụ số (SaaS / Khóa học):**
  > *"Dựa theo chuẩn trong AGENTS.md, hãy tạo cho tôi website bán tài khoản phần mềm và khóa học online. Có hệ thống đăng ký/đăng nhập bảo mật, chống bot Turnstile, lịch sử đơn hàng trên D1 và đầy đủ các trang chính sách thương mại điện tử theo luật Việt Nam."*

* **Làm Web Game Mini / Ứng dụng Realtime:**
  > *"Tuân thủ AGENTS.md, hãy code cho tôi một web game đố vui trực tuyến nhiều người chơi theo phòng (realtime dùng Cloudflare Durable Objects), có bảng xếp hạng lưu trên D1 và gắn đầy đủ cảnh báo độ tuổi theo quy định."*

---

## 👀 Bước 4: Xem trước Local & Đưa website lên Internet

1. Sau khi AI Agent viết code xong, AI sẽ tự động khởi chạy máy chủ thử nghiệm và gửi cho bạn đường dẫn xem trước mà `cf dev` in ra (ví dụ: **`http://localhost:5173`**).
2. Bạn mở đường dẫn đó trên trình duyệt để kiểm tra. Nếu chưa ưng chỗ nào, chỉ cần nhắn tiếp cho AI sửa lại.
3. Khi đã hài lòng, hãy trả lời AI: **"Chạy `cf deploy` giúp tôi"** (hoặc yêu cầu AI gắn luôn tên miền `.io.vn` / `.id.vn` của bạn). Website của bạn sẽ chính thức hoạt động trên toàn cầu!

---

## 📄 Giấy phép (License)
Dự án được phát hành dưới giấy phép **MIT License** — Hoàn toàn miễn phí cho mục đích cá nhân và thương mại. Đóng góp mã nguồn (Pull Request) luôn được chào đón tại [T4VN/cf-vicode](https://github.com).
