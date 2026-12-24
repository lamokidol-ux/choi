# NEXUS MIND — The Intelligence Universe

> **Explore. Think. Discover. Evolve.**

Nền tảng web app giáo dục, khoa học và phát triển tư duy tương tác 3D với 8 hệ thống cốt lõi, Boss Challenge liên ngành, AI Mentor có backend bảo vệ API key và chế độ tối ưu riêng cho iPhone.

## 8 Hệ thống Chính
1. **Neural Center**: Memory Matrix, Focus Stroop Test, Pattern Recognition kèm lưu lịch sử và phân tích lỗi sai.
2. **Logic Dimension**: Ngân hàng câu hỏi dãy số, mệnh đề, toán tư duy, suy luận, không gian 3D và tối ưu hóa kèm gợi ý & lời giải chi tiết.
3. **Science Lab**: Mô phỏng con lắc đơn (Cơ học), mạch điện định luật Ohm (Điện học) và mô hình nguyên tử Bohr 3D bằng Three.js kèm kiểm tra sau thí nghiệm.
4. **Cosmos Explorer**: Bản đồ Hệ Mặt Trời & Hố đen 3D tương tác (xoay, phóng to/thu nhỏ, chạm xem dữ liệu thiên văn).
5. **Mystery Room**: Giải mã mật thư Caesar và phát hiện mâu thuẫn lời khai.
6. **AI Mentor**: Proxy backend (`/api/ai/chat`) bảo vệ `OPENAI_API_KEY` / `GEMINI_API_KEY`, kèm chế độ dự phòng minh bạch khi chưa cấu hình API key.
7. **Strategy World**: Mô phỏng quản lý nền văn minh cân bằng Năng lượng, Sinh thái, Kinh tế và Hạnh phúc trước biến cố thiên tai.
8. **Evolution System**: Theo dõi tiến trình, chuỗi ngày, điểm kỹ năng theo lĩnh vực và chủ đề cần ôn tập (không kết luận IQ/chẩn đoán).

## Cấu trúc Dự án
```text
nexus-mind/
├── database/schema.sql     # Schema PostgreSQL / Supabase đầy đủ
├── server/index.mjs        # Backend Node API proxy bảo vệ AI API key
├── src/
│   ├── components/         # NexusCore3D (Three.js hero)
│   ├── modules/            # 8 modules + BossChallenge + AdminConsole
│   ├── store/              # State, XP/Level, Missions, Achievements, localStorage
│   ├── types/              # TypeScript interfaces
│   ├── App.tsx             # App shell, navigation & mobile bottom bar
│   └── index.css           # Design tokens, glassmorphism, reduce-effects mode
├── .env.example            # Mẫu biến môi trường
└── package.json
```

## Chạy Local
```bash
# 1. Cài dependencies
npm install

# 2. Tạo file .env (tùy chọn nếu muốn AI thực)
cp .env.example .env

# 3. Chạy backend API (cổng 3001)
npm run server

# 4. Chạy frontend Vite (cổng 5173) trong terminal khác
npm run dev
```

## Build Production
```bash
npm run build
npm run preview
```

## Deploy (Vercel / Railway / Render)
- **Frontend**: Deploy thư mục gốc lên Vercel (`npm run build`, output `dist`).
- **Backend**: Deploy `server/index.mjs` lên Render/Railway với biến môi trường `OPENAI_API_KEY` hoặc `GEMINI_API_KEY`.
- **Database**: Chạy `database/schema.sql` trong Supabase SQL Editor.

## Đưa lên GitHub
```bash
git init
git add .
git commit -m "Initial commit: NEXUS MIND"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/<ten-repo>.git
git push -u origin main
```
