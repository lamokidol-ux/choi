import React, { useState } from 'react';
import { Globe2, Zap, Leaf, Coins, Smile, RefreshCw } from 'lucide-react';
import { AttemptRecord } from '../types';

interface Props {
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
}

const ACTIONS = [
  {
    id: 'solar',
    title: 'Đầu tư Năng lượng Mặt Trời',
    desc: 'Tăng năng lượng sạch & giảm ô nhiễm nhưng tiêu tốn ngân sách.',
    cost: 25,
    delta: { energy: 18, eco: 12, economy: -15, happy: 5 },
    reason: 'Năng lượng tái tạo giúp lưới điện ổn định lâu dài và cải thiện chất lượng không khí.',
  },
  {
    id: 'research',
    title: 'Mở rộng Viện Nghiên cứu AI',
    desc: 'Thúc đẩy kinh tế tri thức và hiệu suất thành phố.',
    cost: 20,
    delta: { energy: -8, eco: 0, economy: 22, happy: 6 },
    reason: 'Đổi mới công nghệ tăng năng suất lao động nhưng đòi hỏi thêm điện năng cho trung tâm dữ liệu.',
  },
  {
    id: 'park',
    title: 'Xây dựng Vành đai Sinh thái',
    desc: 'Cải thiện hạnh phúc và hệ sinh thái đô thị.',
    cost: 15,
    delta: { energy: 0, eco: 18, economy: -10, happy: 14 },
    reason: 'Mảng xanh hấp thụ nhiệt, giảm căng thẳng đô thị và tăng khả năng chống chịu thiên tai.',
  },
  {
    id: 'industry',
    title: 'Mở rộng Công nghiệp nặng',
    desc: 'Tạo nguồn thu ngân sách nhanh nhưng gây áp lực môi trường.',
    cost: 0,
    delta: { energy: -10, eco: -18, economy: 28, happy: -8 },
    reason: 'Sản xuất ngắn hạn giúp tăng GDP nhưng phát thải cao làm giảm chất lượng sống và tăng rủi ro khí hậu.',
  },
];

export const StrategyWorld: React.FC<Props> = ({ onRecordAttempt }) => {
  const [turn, setTurn] = useState(1);
  const [stats, setStats] = useState({ energy: 65, eco: 65, economy: 65, happy: 70 });
  const [log, setLog] = useState<string[]>(['Năm 1: Thành phố Nova khởi động với các chỉ số cân bằng. Hãy đưa ra chiến lược phát triển.']);

  const applyAction = (a: (typeof ACTIONS)[number]) => {
    const disaster = Math.random() < 0.28;
    const next = {
      energy: Math.max(0, Math.min(100, stats.energy + a.delta.energy - (disaster ? 8 : 0))),
      eco: Math.max(0, Math.min(100, stats.eco + a.delta.eco - (disaster ? 6 : 0))),
      economy: Math.max(0, Math.min(100, stats.economy + a.delta.economy)),
      happy: Math.max(0, Math.min(100, stats.happy + a.delta.happy - (disaster ? 5 : 0))),
    };
    setStats(next);
    setTurn((t) => t + 1);
    const msg = `Năm ${turn + 1}: Chọn "${a.title}". ${a.reason}${
      disaster ? ' ⚠️ Sự kiện ngẫu nhiên: Bão từ/nắng nóng làm giảm nhẹ Năng lượng, Sinh thái và Hạnh phúc.' : ''
    }`;
    setLog((prev) => [msg, ...prev].slice(0, 6));

    const avg = Math.round((next.energy + next.eco + next.economy + next.happy) / 4);
    onRecordAttempt(
      {
        module: 'strategy',
        topic: 'Quản trị chiến lược',
        title: `Năm ${turn + 1}: ${a.title}`,
        score: avg,
        maxScore: 100,
        accuracy: avg,
        durationSec: 15,
        correct: avg >= 60,
      },
      avg >= 60 ? 55 : 20
    );
  };

  const reset = () => {
    setTurn(1);
    setStats({ energy: 65, eco: 65, economy: 65, happy: 70 });
    setLog(['Năm 1: Thành phố Nova được khởi tạo lại.']);
  };

  const statItems = [
    { label: 'Năng lượng', value: stats.energy, icon: Zap, color: 'bg-cyan-400' },
    { label: 'Sinh thái', value: stats.eco, icon: Leaf, color: 'bg-emerald-400' },
    { label: 'Kinh tế', value: stats.economy, icon: Coins, color: 'bg-amber-400' },
    { label: 'Hạnh phúc', value: stats.happy, icon: Smile, color: 'bg-rose-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-rose-400">Module 07 • Civilization Simulation</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Strategy World</h2>
          <p className="text-sm text-slate-400 mt-1">Cân bằng Năng lượng, Sinh thái, Kinh tế và Hạnh phúc trước các biến cố môi trường.</p>
        </div>
        <button
          onClick={reset}
          className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 hover:border-cyan-400"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Khởi tạo lại (Năm {turn})
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statItems.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="glass-panel rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><Icon className="w-3.5 h-3.5 text-white" /> {s.label}</span>
                <span className="font-mono font-bold text-white">{s.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                <div className={`h-full transition-all duration-300 ${s.color}`} style={{ width: `${s.value}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ACTIONS.map((a) => (
            <button
              key={a.id}
              onClick={() => applyAction(a)}
              className="glass-panel glass-panel-hover rounded-2xl p-5 text-left space-y-2"
            >
              <h3 className="font-display font-semibold text-white">{a.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{a.desc}</p>
              <div className="flex flex-wrap gap-1.5 pt-2 text-[11px] font-mono">
                {a.delta.energy !== 0 && <span className="px-2 py-0.5 rounded bg-slate-900 text-cyan-300">NL {a.delta.energy > 0 ? `+${a.delta.energy}` : a.delta.energy}</span>}
                {a.delta.eco !== 0 && <span className="px-2 py-0.5 rounded bg-slate-900 text-emerald-300">ST {a.delta.eco > 0 ? `+${a.delta.eco}` : a.delta.eco}</span>}
                {a.delta.economy !== 0 && <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300">KT {a.delta.economy > 0 ? `+${a.delta.economy}` : a.delta.economy}</span>}
                {a.delta.happy !== 0 && <span className="px-2 py-0.5 rounded bg-slate-900 text-rose-300">HP {a.delta.happy > 0 ? `+${a.delta.happy}` : a.delta.happy}</span>}
              </div>
            </button>
          ))}
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h4 className="font-display font-semibold text-white flex items-center gap-2 text-sm">
            <Globe2 className="w-4 h-4 text-rose-400" /> Nhật ký Hệ quả & Nguyên nhân
          </h4>
          <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed max-h-[260px] overflow-y-auto">
            {log.map((l, i) => (
              <div key={i} className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
