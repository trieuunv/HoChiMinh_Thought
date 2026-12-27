# Tư tưởng Hồ Chí Minh — Web App Học Tập & Ôn Luyện

Ứng dụng web học tập tối giản xây dựng bằng **React + Vite** với font **Inter**, hỗ trợ đọc lý thuyết theo slide bài giảng, ôn tập trọng tâm (trích dẫn, hội nghị, tác phẩm) và luyện trắc nghiệm chuyên sâu kèm giải thích, theo dõi tiến trình và chế độ **Thẻ gợi nhớ (Flashcard)**.

## Tính năng chính

- **Lý thuyết (6 chương theo slide bài giảng):** Nạp động từ `public/lithuyet.md`, hỗ trợ mục lục nhanh (TOC), tìm kiếm toàn văn, tùy chỉnh cỡ chữ (`A-` / `A` / `A+`), lưu bookmark từng mục và đánh dấu tiến độ học từng chương.
- **Trọng tâm (Tóm tắt, Trích dẫn & Tác phẩm):** Nạp động từ `public/trongtam.md`, tổng hợp các câu nói trích dẫn tiêu biểu, hội nghị lịch sử, hành trình 1911–1920 và các tác phẩm kinh điển (*Bản án chế độ thực dân Pháp*, *Đường Kách Mệnh*, *Nhật ký trong tù*, *Tuyên ngôn Độc lập 1945*).
- **Trắc nghiệm (736 câu hỏi chia thành 25 phần):** Nạp động từ `public/quizzes.json`, tách thành 2 phần **Đề ôn trọng tâm VKU** và 23 phần theo từng chương/chuyên đề:
  - **Luyện tập có giải thích:** Có nút mở gợi ý từ khóa (`H`) trước khi chọn; hiển thị ngay giải thích chi tiết phía dưới, mẹo ghi nhớ và liên kết xem lại chương lý thuyết tương ứng.
  - **Chế độ Thẻ gợi nhớ (Flashcard):** Lật thẻ (`Space`) học thuộc nhanh, tự động lặp lại những câu đánh dấu *"Chưa nhớ"* cho đến khi thuộc.
  - **Thi thử tính giờ:** Chấm điểm thang 10, đánh dấu cờ câu phân vân và xem lại chi tiết giải thích từng câu.
  - **Theo dõi tiến trình & Ghi chú cá nhân:** Lưu tự động trên `localStorage` tiến độ từng phần, danh sách câu làm sai, mục lý thuyết đã lưu và ghi chú gợi nhớ riêng của người học.
- **Giao diện tối giản:** Hỗ trợ chế độ **Sáng / Tối** và hiển thị responsive trên máy tính, máy tính bảng và điện thoại.

## Công nghệ sử dụng

- **React 19** + **Vite 6**
- **Inter** (`@fontsource/inter` hỗ trợ đầy đủ tiếng Việt)
- **Lucide React** (bộ icon tối giản)
- Lưu trữ tiến trình cục bộ bằng **LocalStorage**

## Cấu trúc thư mục

```text
├── documents/                  # Tài liệu nguồn (slide .pptx, tài liệu lý thuyết, đề trắc nghiệm)
├── public/
│   ├── lithuyet.md             # File tổng hợp Lý thuyết cốt lõi 6 chương (load động)
│   ├── trongtam.md             # File tổng hợp Trọng tâm, trích dẫn & tác phẩm (load động)
│   └── quizzes.json            # Ngân hàng 736 câu trắc nghiệm chia 25 phần (load động)
├── src/
│   ├── components/             # DashboardView, TheoryView, QuizView, SavedView, Sidebar
│   ├── hooks/                  # useTheoryData, useQuizData, useLocalStorage
│   ├── styles/                 # Hệ thống thiết kế CSS tối giản (Light/Dark)
│   └── utils/                  # Bộ parse & render Markdown
├── index.html
├── package.json
└── vite.config.js
```

## Cài đặt và chạy dự án

```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển (mặc định http://localhost:5173)
npm run dev

# Build bản production
npm run build

# Xem trước bản production
npm run preview
```

## Cập nhật nội dung không cần sửa code

- **Chỉnh sửa hoặc bổ sung Lý thuyết:** Sửa trực tiếp file `public/lithuyet.md`.
- **Chỉnh sửa hoặc bổ sung mục Trọng tâm:** Sửa trực tiếp file `public/trongtam.md`.
- **Cập nhật bộ câu hỏi Trắc nghiệm:** Sửa trực tiếp file `public/quizzes.json`.
