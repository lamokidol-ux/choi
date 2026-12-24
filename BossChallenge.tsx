import React, { useState } from 'react';
import { Swords, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { AttemptRecord } from '../types';

const STAGES = [
  {
    domain: 'Toán học',
    question: 'Một tàu vũ trụ đi 300 km trong 5 phút. Tốc độ trung bình theo km/h là bao nhiêu?',
    options: ['1,800 km/h', '3,600 km/h', '600 km/h', '60 km/h'],
    answer: '3,600 km/h',
  },
  {
    domain: 'Logic',
    question: 'Nếu P đúng và (P ⇒ Q) đúng, thì giá trị chân lý của Q là gì?',
    options: ['Đúng', 'Sai', 'Không xác định', 'Vừa đúng vừa sai'],
    answer: 'Đúng',
  },
  {
    domain: 'Vật lý',
    question: 'Theo định luật Ohm, khi giữ nguyên R và tăng hiệu điện thế U lên gấp đôi thì cường độ I thế nào?',
    options: ['Giảm một nửa', 'Tăng gấp đôi', 'Tăng 4 lần', 'Không đổi'],
    answer: 'Tăng gấp đôi',
  },
  {
    domain: 'Phân tích dữ liệu',
    question: 'Tập dữ liệu [10, 12, 12, 14, 100]. Thước đo nào ít bị ảnh hưởng bởi giá trị ngoại lai 100 nhất?',
    options: ['Trung bình cộng (Mean)', 'Trung vị (Median)', 'Khoảng biến thiên (Range)', 'Tổng (Sum)'],
    answer: 'Trung vị (Median)',
  },
];

interface Props {
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
}

export const BossChallenge: React.FC<Props> = ({ onRecordAttempt }) => {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const answer = (opt: string) => {
    const ok = opt === STAGES[step].answer;
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);
    if (step + 1 >= STAGES.length) {
      setFinished(true);
      const accuracy = Math.round((nextScore / STAGES.length) * 100);
      onRecordAttempt(
        {
          module: 'boss',
          topic: 'Liên ngành',
          title: 'Boss Challenge: Toán • Logic • Lý • Dữ liệu',
          score: nextScore,
          maxScore: STAGES.length,
          accuracy,
          durationSec: 45,
          correct: nextScore >= 3,
        },
        nextScore >= 3 ? 250 : 60
      );
    } else {
      setStep((s) => s + 1);
    }
  };

  const restart = () => {
    setStep(0);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-rose-400">Gamification • Multi-Domain Chain</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1 flex items-center gap-2.5">
          <Swords className="w-7 h-7 text-rose-400" /> Boss Challenge
        </h2>
        <p className="text-sm text-slate-400 mt-1">Vượt qua chuỗi 4 thử thách liên ngành gồm Toán học, Logic, Vật lý và Phân tích dữ liệu.</p>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-5">
        {!finished ? (
          <>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                Giai đoạn {step + 1}/4: {STAGES[step].domain}
              </span>
              <span className="text-slate-400">Điểm hiện tại: {score}</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
              <div className="h-full bg-rose-400 transition-all" style={{ width: `${((step + 1) / STAGES.length) * 100}%` }} />
            </div>
            <h3 className="text-lg sm:text-xl font-medium text-white">{STAGES[step].question}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAGES[step].options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => answer(opt)}
                  className="p-4 rounded-xl bg-slate-900 border border-slate-700 text-left text-sm font-medium text-slate-200 hover:border-rose-400 transition"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-6 space-y-4">
            {score >= 3 ? (
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            ) : (
              <XCircle className="w-12 h-12 text-amber-400 mx-auto" />
            )}
            <h3 className="text-2xl font-display font-bold text-white">
              {score >= 3 ? 'Chinh phục Boss thành công!' : 'Cần thêm luyện tập!'}
            </h3>
            <p className="text-sm text-slate-300">
              Bạn trả lời đúng <strong className="text-cyan-300">{score}/{STAGES.length}</strong> giai đoạn liên ngành.
            </p>
            <button
              onClick={restart}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-rose-400"
            >
              <RotateCcw className="w-4 h-4" /> Thử thách lại
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
