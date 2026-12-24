import React, { useEffect, useState } from 'react';
import { Brain, Focus, Grid3x3, Lightbulb, Play, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { AttemptRecord } from '../types';

type Tab = 'memory' | 'focus' | 'pattern';

interface Props {
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
  recentAttempts: AttemptRecord[];
}

const STROOP_COLORS = [
  { name: 'XANH LÁ', hex: '#34d399' },
  { name: 'XANH DƯƠNG', hex: '#38bdf8' },
  { name: 'ĐỎ', hex: '#f87171' },
  { name: 'VÀNG', hex: '#fbbf24' },
];

export const NeuralCenter: React.FC<Props> = ({ onRecordAttempt, recentAttempts }) => {
  const [tab, setTab] = useState<Tab>('memory');

  // --- MEMORY MATRIX STATE ---
  const [memLevel, setMemLevel] = useState(1);
  const [memPhase, setMemPhase] = useState<'idle' | 'show' | 'input' | 'result'>('idle');
  const [memPattern, setMemPattern] = useState<number[]>([]);
  const [memSelected, setMemSelected] = useState<number[]>([]);
  const [memResult, setMemResult] = useState<{ ok: boolean; accuracy: number; note: string } | null>(null);
  const [startTime, setStartTime] = useState(0);

  const gridSize = memLevel <= 2 ? 3 : 4;
  const totalCells = gridSize * gridSize;
  const targetCount = Math.min(totalCells - 2, 2 + memLevel);

  const startMemory = () => {
    const picks = new Set<number>();
    while (picks.size < targetCount) {
      picks.add(Math.floor(Math.random() * totalCells));
    }
    setMemPattern(Array.from(picks));
    setMemSelected([]);
    setMemResult(null);
    setMemPhase('show');
    setStartTime(Date.now());
    setTimeout(() => setMemPhase('input'), 1300 + memLevel * 200);
  };

  const toggleCell = (idx: number) => {
    if (memPhase !== 'input') return;
    setMemSelected((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const submitMemory = () => {
    const correctHits = memSelected.filter((i) => memPattern.includes(i)).length;
    const wrongHits = memSelected.filter((i) => !memPattern.includes(i)).length;
    const accuracy = Math.max(0, Math.round(((correctHits - wrongHits * 0.5) / memPattern.length) * 100));
    const ok = correctHits === memPattern.length && wrongHits === 0;
    const durationSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const note = ok
      ? 'Tuyệt vời! Bạn nhớ chính xác toàn bộ vị trí.'
      : `Bạn chọn đúng ${correctHits}/${memPattern.length} ô và nhầm ${wrongHits} ô. Hãy thử chia lưới thành các cụm hình học.`;
    setMemResult({ ok, accuracy, note });
    setMemPhase('result');
    onRecordAttempt(
      {
        module: 'neural',
        topic: 'Memory Training',
        title: `Memory Matrix Cấp ${memLevel}`,
        score: correctHits,
        maxScore: memPattern.length,
        accuracy,
        durationSec,
        correct: ok,
        errorNote: ok ? undefined : note,
      },
      ok ? 60 + memLevel * 15 : 25
    );
    if (ok && memLevel < 5) setMemLevel((l) => l + 1);
  };

  // --- FOCUS / STROOP STATE ---
  const [stroopActive, setStroopActive] = useState(false);
  const [stroopWord, setStroopWord] = useState(STROOP_COLORS[0]);
  const [stroopColor, setStroopColor] = useState(STROOP_COLORS[1]);
  const [stroopScore, setStroopScore] = useState(0);
  const [stroopRound, setStroopRound] = useState(0);
  const [stroopFeedback, setStroopFeedback] = useState<string | null>(null);

  const nextStroop = () => {
    const w = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
    let c = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
    if (Math.random() > 0.25) {
      while (c.name === w.name) c = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
    }
    setStroopWord(w);
    setStroopColor(c);
  };

  const startStroop = () => {
    setStroopActive(true);
    setStroopScore(0);
    setStroopRound(0);
    setStroopFeedback(null);
    setStartTime(Date.now());
    nextStroop();
  };

  const answerStroop = (chosenName: string) => {
    if (!stroopActive) return;
    const isCorrect = chosenName === stroopColor.name;
    const newScore = stroopScore + (isCorrect ? 1 : 0);
    const newRound = stroopRound + 1;
    setStroopScore(newScore);
    setStroopRound(newRound);
    if (newRound >= 6) {
      setStroopActive(false);
      const accuracy = Math.round((newScore / 6) * 100);
      const durationSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setStroopFeedback(`Hoàn thành 6 lượt! Chính xác ${newScore}/6 (${accuracy}%) trong ${durationSec}s.`);
      onRecordAttempt(
        {
          module: 'neural',
          topic: 'Focus Training',
          title: 'Stroop Color Focus',
          score: newScore,
          maxScore: 6,
          accuracy,
          durationSec,
          correct: newScore >= 5,
          errorNote: newScore < 5 ? 'Chú ý chọn MÀU SẮC của chữ, bỏ qua ý nghĩa của từ.' : undefined,
        },
        newScore >= 5 ? 70 : 30
      );
    } else {
      nextStroop();
    }
  };

  // --- PATTERN RECOGNITION STATE ---
  const [patternIdx, setPatternIdx] = useState(0);
  const [patternDone, setPatternDone] = useState<string | null>(null);
  const patterns = [
    { q: '2, 6, 12, 20, 30, ?', options: ['36', '40', '42', '44'], ans: '42', exp: 'Hiệu liên tiếp tăng dần: +4, +6, +8, +10, +12 → 30 + 12 = 42.' },
    { q: '▲, ▲▲, ▲▲▲, ▲▲▲▲, ... (hàng thứ 7 có bao nhiêu ▲?)', options: ['6', '7', '8', '9'], ans: '7', exp: 'Mỗi hàng tăng thêm đúng 1 tam giác: hàng n có n tam giác.' },
    { q: '1, 4, 9, 16, 25, ?', options: ['30', '35', '36', '49'], ans: '36', exp: 'Dãy số chính phương: 1², 2², 3², 4², 5², 6² = 36.' },
  ];

  const handlePatternAnswer = (opt: string) => {
    const p = patterns[patternIdx];
    const ok = opt === p.ans;
    setPatternDone(ok ? `Chính xác! ${p.exp}` : `Chưa đúng. Đáp án là ${p.ans}. ${p.exp}`);
    onRecordAttempt(
      {
        module: 'neural',
        topic: 'Pattern Recognition',
        title: `Quy luật #${patternIdx + 1}`,
        score: ok ? 1 : 0,
        maxScore: 1,
        accuracy: ok ? 100 : 0,
        durationSec: 10,
        correct: ok,
        errorNote: ok ? undefined : p.exp,
      },
      ok ? 50 : 15
    );
  };

  useEffect(() => {
    setPatternDone(null);
  }, [patternIdx]);

  const neuralHistory = recentAttempts.filter((a) => a.module === 'neural').slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">Module 01 • Cognitive Training</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Neural Center</h2>
        <p className="text-sm text-slate-400 mt-1">Rèn luyện trí nhớ làm việc, sự tập trung chọn lọc và nhận diện quy luật với phản hồi phân tích lỗi sai.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'memory', label: 'Memory Matrix', icon: Grid3x3 },
          { id: 'focus', label: 'Focus Stroop', icon: Focus },
          { id: 'pattern', label: 'Pattern Recognition', icon: Lightbulb },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                tab === t.id
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                  : 'glass-panel text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6">
          {tab === 'memory' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-lg text-white">Memory Matrix — Cấp {memLevel}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ghi nhớ {targetCount} ô sáng trên lưới {gridSize}×{gridSize}, sau đó chạm lại đúng vị trí.
                  </p>
                </div>
                <button
                  onClick={startMemory}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm flex items-center gap-1.5 hover:bg-cyan-400 transition"
                >
                  <Play className="w-4 h-4" /> {memPhase === 'idle' ? 'Bắt đầu' : 'Chơi lại'}
                </button>
              </div>

              <div
                className="grid gap-2.5 max-w-xs mx-auto"
                style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: totalCells }).map((_, idx) => {
                  const isTarget = memPattern.includes(idx);
                  const isSelected = memSelected.includes(idx);
                  let cls = 'bg-slate-900/90 border-slate-700/80';
                  if (memPhase === 'show' && isTarget) cls = 'bg-cyan-400 border-cyan-300 shadow-lg shadow-cyan-500/40';
                  if (memPhase === 'input' && isSelected) cls = 'bg-violet-500/80 border-violet-300';
                  if (memPhase === 'result') {
                    if (isTarget && isSelected) cls = 'bg-emerald-500/80 border-emerald-300';
                    else if (isTarget && !isSelected) cls = 'bg-amber-500/60 border-amber-300';
                    else if (!isTarget && isSelected) cls = 'bg-rose-500/70 border-rose-300';
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleCell(idx)}
                      disabled={memPhase !== 'input'}
                      className={`aspect-square rounded-xl border transition-all duration-150 ${cls}`}
                      aria-label={`Ô ${idx + 1}`}
                    />
                  );
                })}
              </div>

              {memPhase === 'input' && (
                <div className="flex justify-center">
                  <button
                    onClick={submitMemory}
                    className="px-6 py-2.5 rounded-xl bg-violet-600 text-white font-semibold text-sm hover:bg-violet-500 transition"
                  >
                    Xác nhận ({memSelected.length}/{targetCount})
                  </button>
                </div>
              )}

              {memResult && (
                <div
                  className={`rounded-xl p-4 border text-sm flex items-start gap-3 ${
                    memResult.ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {memResult.ok ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                  <div>
                    <p className="font-semibold">Độ chính xác: {memResult.accuracy}%</p>
                    <p className="text-xs opacity-90 mt-1">{memResult.note}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'focus' && (
            <div className="space-y-6 text-center">
              <div>
                <h3 className="font-display font-semibold text-lg text-white">Focus Stroop Test</h3>
                <p className="text-xs text-slate-400 mt-1">Chọn đúng <span className="text-cyan-400 font-semibold">MÀU HIỂN THỊ</span> của chữ, không đọc theo nghĩa từ.</p>
              </div>

              {!stroopActive ? (
                <div className="py-8 space-y-4">
                  {stroopFeedback && (
                    <div className="max-w-md mx-auto rounded-xl p-4 bg-cyan-500/10 border border-cyan-500/30 text-sm text-cyan-200">
                      {stroopFeedback}
                    </div>
                  )}
                  <button
                    onClick={startStroop}
                    className="px-6 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 hover:bg-cyan-400"
                  >
                    <Play className="w-4 h-4" /> Bắt đầu 6 lượt
                  </button>
                </div>
              ) : (
                <div className="space-y-6 py-4">
                  <p className="text-xs font-mono text-slate-400">Lượt {stroopRound + 1} / 6 • Điểm: {stroopScore}</p>
                  <div className="text-4xl sm:text-5xl font-display font-extrabold tracking-wide" style={{ color: stroopColor.hex }}>
                    {stroopWord.name}
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
                    {STROOP_COLORS.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => answerStroop(c.name)}
                        className="py-3 px-4 rounded-xl bg-slate-900 border border-slate-700 text-sm font-semibold text-white hover:border-cyan-400 transition"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'pattern' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-white">Nhận diện Quy luật #{patternIdx + 1}</h3>
                <button
                  onClick={() => setPatternIdx((i) => (i + 1) % patterns.length)}
                  className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Câu tiếp
                </button>
              </div>
              <div className="bg-slate-900/70 rounded-xl p-5 border border-slate-800 text-lg font-mono text-cyan-200">
                {patterns[patternIdx].q}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {patterns[patternIdx].options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handlePatternAnswer(opt)}
                    className="py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold hover:border-cyan-400 transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {patternDone && (
                <div className="rounded-xl p-4 bg-slate-900/80 border border-cyan-500/30 text-sm text-slate-200">
                  {patternDone}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h4 className="font-display font-semibold text-white flex items-center gap-2">
            <Brain className="w-4 h-4 text-cyan-400" /> Lịch sử gần đây
          </h4>
          {neuralHistory.length === 0 ? (
            <p className="text-xs text-slate-400 leading-relaxed">
              Chưa có dữ liệu. Hãy hoàn thành một bài tập để hệ thống lưu kết quả và phân tích lỗi sai.
            </p>
          ) : (
            <div className="space-y-2.5">
              {neuralHistory.map((h) => (
                <div key={h.id} className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{h.title}</span>
                    <span className={h.correct ? 'text-emerald-400 font-mono' : 'text-amber-400 font-mono'}>{h.accuracy}%</span>
                  </div>
                  <p className="text-slate-400 mt-1">{h.topic} • {h.durationSec}s</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
