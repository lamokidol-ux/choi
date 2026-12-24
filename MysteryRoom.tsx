import React, { useState } from 'react';
import { SearchCode, KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AttemptRecord } from '../types';

interface CaseItem {
  id: string;
  title: string;
  type: string;
  story: string;
  clues: string[];
  question: string;
  options: string[];
  answer: string;
  solution: string;
}

const CASES: CaseItem[] = [
  {
    id: 'case-1',
    title: 'Mật thư Trạm Nghiên cứu 09',
    type: 'Giải mã Caesar',
    story: 'Hệ thống an ninh nhận được một chuỗi mã hóa ngắn từ phòng máy chủ: "QHYXV". Nhật ký ghi chú: "Mỗi chữ cái đã bị dịch tiến +3 trong bảng chữ cái tiếng Anh."',
    clues: [
      'Q → dịch lùi 3 bước → N',
      'H → dịch lùi 3 bước → E',
      'Áp dụng tương tự cho Y, X, V.',
    ],
    question: 'Từ gốc của mật thư "QHYXV" là gì?',
    options: ['NEXUS', 'NOVAS', 'NINJA', 'NORTH'],
    answer: 'NEXUS',
    solution: 'Dịch lùi 3 ký tự: Q→N, H→E, Y→X, X→U, V→S ⇒ "NEXUS".',
  },
  {
    id: 'case-2',
    title: 'Vụ án Mâu thuẫn Thời gian',
    type: 'Phát hiện mâu thuẫn',
    story: 'Một mẫu tinh thể quý biến mất khỏi phòng lab giữa 20:00 và 21:00. Ba nghi phạm khai như sau:',
    clues: [
      'Minh: "Tôi rời phòng lab lúc 19:50 và không quay lại."',
      'Lan: "Lúc 20:15 tôi thấy đèn phòng lab còn sáng, nhưng cửa đã khóa."',
      'Huy: "Tôi chỉ ở phòng lab lúc 20:30 cùng với Minh để tắt hệ thống làm lạnh."',
    ],
    question: 'Lời khai của hai người nào mâu thuẫn trực tiếp với nhau?',
    options: ['Minh và Lan', 'Lan và Huy', 'Minh và Huy', 'Không ai mâu thuẫn'],
    answer: 'Minh và Huy',
    solution: 'Minh khẳng định rời đi lúc 19:50 và không quay lại, trong khi Huy nói ở cùng Minh lúc 20:30.',
  },
];

interface Props {
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
}

export const MysteryRoom: React.FC<Props> = ({ onRecordAttempt }) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const current = CASES[caseIdx];

  const handleSolve = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    const ok = opt === current.answer;
    onRecordAttempt(
      {
        module: 'mystery',
        topic: current.type,
        title: current.title,
        score: ok ? 1 : 0,
        maxScore: 1,
        accuracy: ok ? 100 : 0,
        durationSec: 25,
        correct: ok,
      },
      ok ? 120 : 25
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-amber-400">Module 05 • Investigation & Cipher</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Mystery Room</h2>
        <p className="text-sm text-slate-400 mt-1">Giải mã mật thư, phân tích dữ kiện và phát hiện mâu thuẫn trong các vụ án hư cấu.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CASES.map((c, idx) => (
          <button
            key={c.id}
            onClick={() => {
              setCaseIdx(idx);
              setPicked(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-medium border transition ${
              idx === caseIdx
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'glass-panel text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            Hồ sơ #{idx + 1}: {c.title}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl p-6 max-w-3xl space-y-5">
        <div className="flex items-center gap-2 text-xs text-amber-300 font-mono">
          <SearchCode className="w-4 h-4" /> {current.type}
        </div>
        <h3 className="text-xl font-display font-bold text-white">{current.title}</h3>
        <p className="text-sm text-slate-300 leading-relaxed">{current.story}</p>

        <div className="bg-slate-900/75 rounded-xl p-4 border border-slate-800 space-y-2">
          <p className="text-xs font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Dữ kiện thu thập
          </p>
          <ul className="space-y-1.5 text-sm text-slate-200 list-disc list-inside">
            {current.clues.map((clue, i) => (
              <li key={i}>{clue}</li>
            ))}
          </ul>
        </div>

        <p className="text-sm font-semibold text-white">{current.question}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleSolve(opt)}
              disabled={!!picked}
              className={`p-3.5 rounded-xl border text-left text-sm font-medium transition ${
                !picked
                  ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                  : opt === current.answer
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : opt === picked
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-slate-900/40 border-slate-800 text-slate-500'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {picked && (
          <div
            className={`rounded-xl p-4 border text-sm flex items-start gap-3 ${
              picked === current.answer
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            {picked === current.answer ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
            <div>
              <p className="font-semibold">{picked === current.answer ? 'Phá án thành công!' : `Kết luận đúng: ${current.answer}`}</p>
              <p className="text-xs mt-1 opacity-90">{current.solution}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
