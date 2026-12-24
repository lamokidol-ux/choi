import React, { useMemo, useState } from 'react';
import { Puzzle, CheckCircle2, XCircle, HelpCircle, ArrowRight } from 'lucide-react';
import { AttemptRecord } from '../types';

export interface LogicQuestion {
  id: string;
  category: string;
  difficulty: 1 | 2 | 3;
  question: string;
  options: string[];
  answer: string;
  hint: string;
  explanation: string;
}

export const LOGIC_BANK: LogicQuestion[] = [
  {
    id: 'l1',
    category: 'Dãy số',
    difficulty: 1,
    question: 'Tìm số tiếp theo trong dãy: 3, 9, 27, 81, ?',
    options: ['162', '243', '324', '216'],
    answer: '243',
    hint: 'So sánh tỷ lệ giữa hai số liên tiếp.',
    explanation: 'Mỗi số bằng số đứng trước nhân 3 (cấp số nhân công bội q = 3). 81 × 3 = 243.',
  },
  {
    id: 'l2',
    category: 'Logic mệnh đề',
    difficulty: 1,
    question: 'Nếu "Mọi kỹ sư đều học toán" và "An là kỹ sư", kết luận nào chắc chắn đúng?',
    options: ['An thích toán', 'An học toán', 'Mọi người học toán đều là kỹ sư', 'An không học lý'],
    answer: 'An học toán',
    hint: 'Áp dụng tam đoạn luận cơ bản: A ⊂ B, x ∈ A ⇒ x ∈ B.',
    explanation: 'Vì An thuộc tập hợp kỹ sư và mọi kỹ sư đều học toán nên suy ra An học toán.',
  },
  {
    id: 'l3',
    category: 'Toán tư duy',
    difficulty: 2,
    question: 'Một bể nước có 2 vòi. Vòi A chảy đầy bể trong 6 giờ, vòi B trong 3 giờ. Mở cả hai vòi cùng lúc thì sau bao lâu bể đầy?',
    options: ['1.5 giờ', '2 giờ', '4.5 giờ', '2.5 giờ'],
    answer: '2 giờ',
    hint: 'Tính phần bể mỗi vòi chảy được trong 1 giờ.',
    explanation: 'Trong 1 giờ cả hai vòi chảy được 1/6 + 1/3 = 1/2 bể. Vậy bể đầy sau 2 giờ.',
  },
  {
    id: 'l4',
    category: 'Suy luận',
    difficulty: 2,
    question: 'Có 3 hộp bị dán nhãn sai tất cả: [Táo], [Cam], [Hỗn hợp]. Bạn chỉ được rút 1 quả từ 1 hộp. Nên rút từ hộp nào để xác định đúng cả 3 hộp?',
    options: ['Hộp nhãn [Táo]', 'Hộp nhãn [Cam]', 'Hộp nhãn [Hỗn hợp]', 'Không thể xác định'],
    answer: 'Hộp nhãn [Hỗn hợp]',
    hint: 'Vì tất cả nhãn đều sai, hộp [Hỗn hợp] chắc chắn không chứa hỗn hợp.',
    explanation: 'Rút từ [Hỗn hợp]: nếu ra Táo thì hộp đó là [Táo]. Hai hộp còn lại suy ra duy nhất vì không hộp nào được đúng nhãn.',
  },
  {
    id: 'l5',
    category: 'Không gian 3D',
    difficulty: 3,
    question: 'Một khối lập phương lớn được sơn đỏ cả 6 mặt rồi cắt thành 27 khối lập phương nhỏ bằng nhau (3×3×3). Có bao nhiêu khối nhỏ KHÔNG bị sơn mặt nào?',
    options: ['0', '1', '3', '6'],
    answer: '1',
    hint: 'Hãy nghĩ đến phần lõi nằm chính giữa khối 3×3×3.',
    explanation: 'Công thức tổng quát cho khối n×n×n là (n-2)³. Với n = 3: (3-2)³ = 1 khối nằm chính tâm.',
  },
  {
    id: 'l6',
    category: 'Bài toán tối ưu',
    difficulty: 3,
    question: 'Bạn có 8 đồng xu giống hệt nhau, trong đó 1 đồng giả nhẹ hơn. Với cân thăng bằng hai đĩa, cần tối thiểu bao nhiêu lần cân để chắc chắn tìm ra đồng giả?',
    options: ['2 lần', '3 lần', '4 lần', '1 lần'],
    answer: '2 lần',
    hint: 'Chia 8 đồng xu thành 3 nhóm: (3, 3, 2).',
    explanation: 'Lần 1 cân 3 vs 3. Nếu lệch, nhóm nhẹ có 3 đồng → cân 1 vs 1 để tìm. Nếu bằng, nhóm còn 2 đồng → cân 1 vs 1. Tối thiểu 2 lần.',
  },
];

interface Props {
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
}

export const LogicDimension: React.FC<Props> = ({ onRecordAttempt }) => {
  const [filterDiff, setFilterDiff] = useState<'all' | 1 | 2 | 3>('all');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const filtered = useMemo(
    () => (filterDiff === 'all' ? LOGIC_BANK : LOGIC_BANK.filter((q) => q.difficulty === filterDiff)),
    [filterDiff]
  );

  const current = filtered[index % filtered.length];
  const answered = selected !== null;
  const isCorrect = selected === current.answer;

  const choose = (opt: string) => {
    if (answered) return;
    setSelected(opt);
    const ok = opt === current.answer;
    onRecordAttempt(
      {
        module: 'logic',
        topic: current.category,
        title: `Logic: ${current.category} (Cấp ${current.difficulty})`,
        score: ok ? 1 : 0,
        maxScore: 1,
        accuracy: ok ? 100 : 0,
        durationSec: 12,
        correct: ok,
        errorNote: ok ? undefined : current.explanation,
      },
      ok ? 40 + current.difficulty * 25 : 15
    );
  };

  const next = () => {
    setSelected(null);
    setShowHint(false);
    setIndex((i) => (i + 1) % filtered.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-blue-400">Module 02 • Adaptive Puzzles</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Logic Dimension</h2>
          <p className="text-sm text-slate-400 mt-1">Ngân hàng câu hỏi suy luận, mệnh đề, không gian 3D và tối ưu hóa kèm lời giải chi tiết.</p>
        </div>
        <div className="flex gap-1.5">
          {(['all', 1, 2, 3] as const).map((d) => (
            <button
              key={String(d)}
              onClick={() => {
                setFilterDiff(d);
                setIndex(0);
                setSelected(null);
                setShowHint(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                filterDiff === d
                  ? 'bg-blue-500/20 border-blue-400 text-blue-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
              }`}
            >
              {d === 'all' ? 'Tất cả' : `Cấp ${d}`}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 max-w-3xl space-y-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
            <Puzzle className="w-3.5 h-3.5" /> {current.category}
          </span>
          <span className="font-mono text-slate-400">
            Độ khó: {current.difficulty}/3 • Câu {(index % filtered.length) + 1}/{filtered.length}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-medium text-white leading-relaxed">{current.question}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {current.options.map((opt) => {
            let style = 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-blue-400/70';
            if (answered) {
              if (opt === current.answer) style = 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
              else if (opt === selected) style = 'bg-rose-500/20 border-rose-400 text-rose-200';
              else style = 'bg-slate-900/40 border-slate-800 text-slate-500';
            }
            return (
              <button
                key={opt}
                onClick={() => choose(opt)}
                disabled={answered}
                className={`p-4 rounded-xl border text-left text-sm font-medium transition ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() => setShowHint((h) => !h)}
            className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" /> {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
          </button>

          {answered && (
            <button
              onClick={next}
              className="px-4 py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-blue-400"
            >
              Câu tiếp theo <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {showHint && !answered && (
          <div className="rounded-xl p-3.5 bg-cyan-500/10 border border-cyan-500/25 text-xs text-cyan-200">
            <strong>Gợi ý:</strong> {current.hint}
          </div>
        )}

        {answered && (
          <div
            className={`rounded-xl p-4 border text-sm flex items-start gap-3 ${
              isCorrect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-100'
            }`}
          >
            {isCorrect ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" /> : <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />}
            <div>
              <p className="font-semibold">{isCorrect ? 'Chính xác!' : `Chưa chính xác. Đáp án đúng: ${current.answer}`}</p>
              <p className="text-xs mt-1.5 opacity-90 leading-relaxed">{current.explanation}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
