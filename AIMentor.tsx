import React, { useState } from 'react';
import { Bot, Send, AlertCircle, Sparkles } from 'lucide-react';
import { AttemptRecord } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  mode?: 'live-ai' | 'fallback';
}

interface Props {
  attempts: AttemptRecord[];
}

function buildLocalFallback(prompt: string, attempts: AttemptRecord[]): string {
  const p = prompt.toLowerCase();
  const weak = attempts.filter((a) => !a.correct).slice(0, 3);

  if (p.includes('lịch sử') || p.includes('phân tích') || p.includes('yếu')) {
    if (attempts.length === 0) {
      return 'Hiện bạn chưa có dữ liệu bài làm. Hãy thử hoàn thành 1 bài ở Neural Center hoặc Logic Dimension để mình phân tích lỗi sai thực tế cho bạn.';
    }
    const acc = Math.round(attempts.reduce((s, a) => s + a.accuracy, 0) / attempts.length);
    const topics = weak.length ? weak.map((w) => w.topic).join(', ') : 'Chưa có chủ đề sai nổi bật';
    return `Phân tích từ ${attempts.length} lượt làm bài:\n• Độ chính xác trung bình: ${acc}%\n• Chủ đề cần ôn tập thêm: ${topics}\n• Gợi ý: Tập trung làm lại 2 bài ở chủ đề trên với độ khó vừa phải trước khi nâng cấp.`;
  }

  if (p.includes('kế hoạch') || p.includes('lộ trình')) {
    return 'Kế hoạch luyện tập 7 ngày đề xuất:\n• Ngày 1–2: Neural Center (Memory Matrix + Stroop) mỗi ngày 10 phút.\n• Ngày 3–4: Logic Dimension (Dãy số, Mệnh đề, Không gian 3D).\n• Ngày 5: Science Lab (Con lắc đơn & Định luật Ohm).\n• Ngày 6: Mystery Room (Giải mã mật thư).\n• Ngày 7: Thử thách Boss Challenge liên ngành.';
  }

  if (p.includes('định luật ohm') || p.includes('ohm')) {
    return 'Định luật Ohm: I = U / R\n• I: cường độ dòng điện (Ampe - A)\n• U: hiệu điện thế (Vôn - V)\n• R: điện trở (Ohm - Ω)\nBước giải nhanh: xác định 2 đại lượng đã cho rồi thế vào công thức. Bạn có thể kéo thanh trượt trực tiếp trong module Science Lab để kiểm chứng!';
  }

  return 'Đây là phản hồi từ chế độ dự phòng (không phải AI thực vì backend chưa được cấu hình OPENAI_API_KEY hoặc GEMINI_API_KEY).\n\nBạn có thể hỏi: "Phân tích lịch sử làm bài", "Lập kế hoạch luyện tập 7 ngày", hoặc "Giải thích định luật Ohm".';
}

export const AIMentor: React.FC<Props> = ({ attempts }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Chào bạn! Mình là AI Mentor của NEXUS MIND. Hãy hỏi kiến thức, xin gợi ý từng bước, hoặc nhờ mình phân tích lịch sử làm bài của bạn.',
      mode: 'fallback',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'unknown' | 'live-ai' | 'fallback'>('unknown');

  const send = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: query }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          recentAttempts: attempts.slice(0, 10),
        }),
      });
      if (!res.ok) throw new Error('Backend offline');
      const data = (await res.json()) as { reply: string; mode: 'live-ai' | 'fallback' };
      setMode(data.mode);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply, mode: data.mode }]);
    } catch {
      setMode('fallback');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: buildLocalFallback(query, attempts),
          mode: 'fallback',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-sky-400">Module 06 • Protected Backend Proxy</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">AI Mentor</h2>
          <p className="text-sm text-slate-400 mt-1">Trợ lý học tập cá nhân kết nối API an toàn qua backend riêng (không lộ khóa API ở frontend).</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border ${
            mode === 'live-ai'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
          }`}
        >
          {mode === 'live-ai' ? <Sparkles className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
          {mode === 'live-ai' ? 'AI Thực (API Connected)' : 'Chế độ Dự phòng (Chưa có API Key)'}
        </span>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 mb-1">
                    <Bot className="w-3.5 h-3.5" />
                    {m.mode === 'live-ai' ? 'AI Mentor (Live)' : 'Hệ thống nội dung dự phòng'}
                  </div>
                )}
                {m.content}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400 font-mono">Đang xử lý câu hỏi...</div>}
        </div>

        <div className="border-t border-slate-800 p-3 space-y-2.5 bg-slate-950/60">
          <div className="flex flex-wrap gap-1.5">
            {['Phân tích lịch sử làm bài', 'Lập kế hoạch luyện tập 7 ngày', 'Giải thích định luật Ohm'].map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="px-2.5 py-1 rounded-lg text-[11px] bg-slate-900 border border-slate-700 text-slate-300 hover:border-cyan-400"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi AI Mentor về khoa học, logic hoặc lộ trình học..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm flex items-center gap-1.5 hover:bg-cyan-400 disabled:opacity-50"
            >
              <Send className="w-4 h-4" /> Gửi
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
