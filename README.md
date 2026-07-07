# Ecolingo Sound Lab

MVP app học tiếng Anh theo kế hoạch đã cung cấp.

- Nạp dữ liệu thật từ `data/data.js`.
- Có từ điển, tìm kiếm, lọc loại từ, câu ví dụ và phân tích câu.
- Có audio dock dùng file audio nếu có, tự rơi về giọng đọc của trình duyệt khi chưa có file.
- Có bookmark, trạng thái cần ôn/đã thuộc, dictation, tiến độ cục bộ và export TSV cho Anki.
- Có Chat AI qua Ollama local tại `http://127.0.0.1:11434`, tự gửi kèm từ/câu đang học làm ngữ cảnh.

Chạy app:

```bash
node server.js
```

Sau đó mở `http://127.0.0.1:4175`.

Phiên đang chạy trong workspace này dùng `PORT=4176`, nên mở `http://127.0.0.1:4176`.

AI local:

- Mở Ollama trước.
- Tải ít nhất một model, ví dụ `qwen3:8b`.
- Có thể đổi địa chỉ Ollama bằng biến môi trường `OLLAMA_URL`.
