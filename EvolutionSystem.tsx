import React from 'react';
import { Award, TrendingUp, Flame, ShieldAlert, Clock } from 'lucide-react';
import { AppState } from '../types';

interface Props {
  state: AppState;
}

export const EvolutionSystem: React.FC<Props> = ({ state }) => {
  const totalAttempts = state.attempts.length;
  const avgAccuracy = totalAttempts
    ? Math.round(state.attempts.reduce((s, a) => s + a.accuracy, 0) / totalAttempts)
    : 0;
  const avgTime = totalAttempts
    ? Math.round(state.attempts.reduce((s, a) => s + a.durationSec, 0) / totalAttempts)
    : 0;
  const unlockedCount = state.achievements.filter((a) => a.unlocked).length;

  const domains = [
    { key: 'neural', label: 'Neural Center', color: 'bg-cyan-400' },
    { key: 'logic', label: 'Logic Dimension', color: 'bg-blue-400' },
    { key: 'science', label: 'Science Lab', color: 'bg-emerald-400' },
    { key: 'mystery', label: 'Mystery Room', color: 'bg-amber-400' },
    { key: 'strategy', label: 'Strategy World', color: 'bg-rose-400' },
    { key: 'boss', label: 'Boss Challenge', color: 'bg-violet-400' },
  ];

  const weakTopics = state.attempts
    .filter((a) => !a.correct)
    .reduce<Record<string, number>>((acc, a) => {
      acc[a.topic] = (acc[a.topic] || 0) + 1;
      return acc;
    }, {});
  const weakList = Object.entries(weakTopics).sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-teal-400">Module 08 • Personal Growth Analytics</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Evolution System</h2>
        <p className="text-sm text-slate-400 mt-1">Theo dõi tiến trình thực tế dựa trên dữ liệu bài làm của bạn.</p>
      </div>

      <div className="rounded-xl p-3.5 bg-slate-900/70 border border-slate-700/80 text-xs text-slate-300 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          <strong>Nguyên tắc minh bạch khoa học:</strong> NEXUS MIND không đưa ra kết luận chỉ số IQ hay chẩn đoán năng lực trí tuệ từ dữ liệu luyện tập chưa đủ tin cậy.
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Độ chính xác TB</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{avgAccuracy}%</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-amber-400" /> Chuỗi ngày</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{state.streakDays} ngày</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-400" /> Thời gian TB</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{avgTime}s</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-violet-400" /> Thành tích</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{unlockedCount}/{state.achievements.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display font-semibold text-white">Bản đồ Kỹ năng theo Lĩnh vực</h3>
          <div className="space-y-3.5">
            {domains.map((d) => {
              const score = state.domainScores[d.key] || 0;
              return (
                <div key={d.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{d.label}</span>
                    <span className="font-mono text-slate-400">{score}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${d.color}`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display font-semibold text-white">Chủ đề cần cải thiện</h3>
          {weakList.length === 0 ? (
            <p className="text-xs text-slate-400">Chưa ghi nhận chủ đề mắc lỗi lặp lại. Hãy tiếp tục luyện tập để hệ thống cập nhật gợi ý.</p>
          ) : (
            <div className="space-y-2.5">
              {weakList.map(([topic, count]) => (
                <div key={topic} className="flex items-center justify-between bg-slate-900/70 rounded-xl px-4 py-3 border border-slate-800 text-sm">
                  <span className="text-slate-200">{topic}</span>
                  <span className="text-xs font-mono text-amber-400">{count} lỗi</span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-800">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">Danh hiệu & Thành tích</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.achievements.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl p-3 border text-xs ${
                    a.unlocked
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-slate-900/50 border-slate-800 text-slate-500'
                  }`}
                >
                  <p className="font-semibold">{a.title}</p>
                  <p className="mt-0.5 opacity-80">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
