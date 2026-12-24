import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Minimal .env loader (no external dependency needed)
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const PORT = Number(process.env.PORT || 3001);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function fallbackReply(message = '', recentAttempts = []) {
  const q = message.toLowerCase();
  if (q.includes('lịch sử') || q.includes('phân tích') || q.includes('yếu')) {
    if (!recentAttempts.length) {
      return 'Hiện chưa có dữ liệu bài làm để phân tích. Hãy hoàn thành ít nhất 1 bài ở Neural Center hoặc Logic Dimension.';
    }
    const avg = Math.round(recentAttempts.reduce((s, a) => s + (a.accuracy || 0), 0) / recentAttempts.length);
    const weak = recentAttempts.filter((a) => !a.correct).map((a) => a.topic).slice(0, 3);
    return `Phân tích từ ${recentAttempts.length} lượt gần nhất:\n• Độ chính xác TB: ${avg}%\n• Chủ đề nên ôn lại: ${weak.length ? weak.join(', ') : 'Chưa có lỗi nổi bật'}`;
  }
  return 'Đây là chế độ dự phòng (chưa phải AI thực vì server chưa cấu hình OPENAI_API_KEY hoặc GEMINI_API_KEY trong file .env).';
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (url.pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      aiConfigured: Boolean(OPENAI_API_KEY || GEMINI_API_KEY),
      provider: OPENAI_API_KEY ? 'openai' : GEMINI_API_KEY ? 'gemini' : 'fallback',
    });
  }

  if (url.pathname === '/api/ai/chat' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const message = String(body.message || '').trim();
      const recentAttempts = Array.isArray(body.recentAttempts) ? body.recentAttempts : [];

      if (!message) return sendJson(res, 400, { error: 'Thiếu nội dung câu hỏi.' });

      if (OPENAI_API_KEY) {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'Bạn là AI Mentor của nền tảng giáo dục khoa học NEXUS MIND. Hãy trả lời bằng tiếng Việt ngắn gọn, rõ ràng, có gợi ý từng bước và tuyệt đối không kết luận chỉ số IQ của người dùng.',
              },
              {
                role: 'user',
                content: `${message}\n\n[Lịch sử làm bài gần đây: ${JSON.stringify(recentAttempts.slice(0, 5))}]`,
              },
            ],
            temperature: 0.6,
          }),
        });
        if (!resp.ok) throw new Error(`OpenAI error ${resp.status}`);
        const json = await resp.json();
        const reply = json.choices?.[0]?.message?.content || 'Không nhận được phản hồi.';
        return sendJson(res, 200, { reply, mode: 'live-ai' });
      }

      if (GEMINI_API_KEY) {
        const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Bạn là AI Mentor của NEXUS MIND. Trả lời tiếng Việt rõ ràng, không chẩn đoán IQ.\nCâu hỏi: ${message}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (!resp.ok) throw new Error(`Gemini error ${resp.status}`);
        const json = await resp.json();
        const reply = json.candidates?.[0]?.content?.parts?.[0]?.text || 'Không nhận được phản hồi.';
        return sendJson(res, 200, { reply, mode: 'live-ai' });
      }

      return sendJson(res, 200, {
        reply: fallbackReply(message, recentAttempts),
        mode: 'fallback',
      });
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`NEXUS MIND API Server listening on http://localhost:${PORT}`);
});
