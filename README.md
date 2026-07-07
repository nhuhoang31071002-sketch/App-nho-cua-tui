# Ecolingo Sound Lab

App học tiếng Anh, tiếng Trung, pinyin và luyện viết chữ Hán.

## Chạy local

```bash
npm start
```

Sau đó mở:

```text
http://127.0.0.1:4175
```

## AI

App có 2 chế độ AI.

### 1. Ollama local

Phù hợp khi chạy trên máy cá nhân, không tốn API cloud.

Tạo file `.env` từ `.env.example`:

```env
AI_PROVIDER=ollama
OLLAMA_URL=http://127.0.0.1:11434
```

Mở Ollama và tải model, ví dụ:

```bash
ollama pull qwen3:8b
```

### 2. Cloud AI

Phù hợp khi deploy app có backend Node.js. API key chỉ nằm ở server, không lộ ra trình duyệt.

```env
AI_PROVIDER=cloud
AI_API_KEY=your_api_key_here
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=your_chat_model
AI_FAST_MODEL=your_fast_model
AI_PHONETIC_MODEL=your_phonetic_model
```

`AI_BASE_URL` hỗ trợ các API tương thích chuẩn OpenAI `/chat/completions`.

## Không đưa lên GitHub

Không commit các file/thư mục này:

```text
node_modules
dist
build
.env
.env.local
.DS_Store
```
