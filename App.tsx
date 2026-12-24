import React, { useEffect, useState } from 'react';
import {
  Brain,
  Puzzle,
  FlaskConical,
  Orbit,
  SearchCode,
  Bot,
  Globe2,
  TrendingUp,
  Swords,
  ShieldCheck,
  Home,
  Sparkles,
  User,
  LogOut,
  Gauge,
  CheckCircle2,
  ChevronRight,
  X,
} from 'lucide-react';
import { AppState, AttemptRecord, ModuleId } from './types';
import { applyAttempt, createLocalUser, loadState, saveState } from './store/useAppStore';
import { NexusCore3D } from './components/NexusCore3D';
import { NeuralCenter } from './modules/NeuralCenter';
import { LogicDimension } from './modules/LogicDimension';
import { ScienceLab } from './modules/ScienceLab';
import { CosmosExplorer } from './modules/CosmosExplorer';
import { MysteryRoom } from './modules/MysteryRoom';
import { AIMentor } from './modules/AIMentor';
import { StrategyWorld } from './modules/StrategyWorld';
import { EvolutionSystem } from './modules/EvolutionSystem';
import { BossChallenge } from './modules/BossChallenge';
import { AdminConsole } from './modules/AdminConsole';

const CORE_MODULES: { id: ModuleId; title: string; subtitle: string; icon: React.ElementType; accent: string }[] = [
  { id: 'neural', title: 'Neural Center', subtitle: 'Memory, Focus, Pattern', icon: Brain, accent: 'text-cyan-400' },
  { id: 'logic', title: 'Logic Dimension', subtitle: 'Suy luận & toán tư duy', icon: Puzzle, accent: 'text-blue-400' },
  { id: 'science', title: 'Science Lab', subtitle: 'Vật lý, Hóa học 3D', icon: FlaskConical, accent: 'text-emerald-400' },
  { id: 'cosmos', title: 'Cosmos Explorer', subtitle: 'Hệ Mặt Trời & Hố đen 3D', icon: Orbit, accent: 'text-violet-400' },
  { id: 'mystery', title: 'Mystery Room', subtitle: 'Mật thư & phá án logic', icon: SearchCode, accent: 'text-amber-400' },
  { id: 'ai', title: 'AI Mentor', subtitle: 'Trợ lý API bảo mật', icon: Bot, accent: 'text-sky-400' },
  { id: 'strategy', title: 'Strategy World', subtitle: 'Quản lý nền văn minh', icon: Globe2, accent: 'text-rose-400' },
  { id: 'evolution', title: 'Evolution System', subtitle: 'Phân tích tiến trình', icon: TrendingUp, accent: 'text-teal-400' },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [active, setActive] = useState<ModuleId>('home');
  const [toast, setToast] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authRole, setAuthRole] = useState<'user' | 'admin'>('user');

  useEffect(() => {
    saveState(state);
    if (state.reducedEffects) {
      document.documentElement.classList.add('reduce-effects');
    } else {
      document.documentElement.classList.remove('reduce-effects');
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleRecordAttempt = (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => {
    setState((prev) => applyAttempt(prev, attempt, xp));
    showToast(`+${xp} XP • Đã lưu kết quả ${attempt.topic}`);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim() || !authEmail.trim()) return;
    const user = createLocalUser(authName, authEmail, authRole);
    setState((prev) => ({ ...prev, user }));
    setAuthOpen(false);
    setAuthName('');
    setAuthEmail('');
    showToast(`Chào mừng, ${user.name}!`);
  };

  const navigate = (id: ModuleId) => {
    setActive(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const xpInLevel = state.xp % 500;
  const xpPct = Math.round((xpInLevel / 500) * 100);

  return (
    <div className="min-h-screen flex flex-col safe-pt">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass-panel border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button onClick={() => navigate('home')} className="flex items-center gap-2.5 text-left shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-base sm:text-lg tracking-wide text-white block leading-none">
                NEXUS MIND
              </span>
              <span className="text-[10px] font-mono text-cyan-400 tracking-widest hidden sm:block">
                INTELLIGENCE UNIVERSE
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-1">
            {[
              { id: 'home', label: 'Trang chủ' },
              { id: 'neural', label: 'Neural' },
              { id: 'logic', label: 'Logic' },
              { id: 'science', label: 'Science' },
              { id: 'cosmos', label: 'Cosmos' },
              { id: 'ai', label: 'AI Mentor' },
              { id: 'boss', label: 'Boss' },
              { id: 'evolution', label: 'Evolution' },
              { id: 'admin', label: 'Admin' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id as ModuleId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  active === item.id
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setState((s) => ({ ...s, reducedEffects: !s.reducedEffects }))}
              className={`p-2 rounded-lg border text-xs flex items-center gap-1 transition ${
                state.reducedEffects
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-cyan-400/50'
              }`}
              title="Chế độ giảm hiệu ứng (tối ưu cho iPhone/máy yếu)"
              aria-label="Chế độ giảm hiệu ứng"
            >
              <Gauge className="w-4 h-4" />
              <span className="hidden md:inline">{state.reducedEffects ? 'Nhẹ' : '3D'}</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-mono">
              <span className="text-cyan-400">LV.{state.level}</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-200">{state.xp} XP</span>
            </div>

            {state.user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs text-slate-200 font-medium">{state.user.name}</span>
                <button
                  onClick={() => {
                    setState((s) => ({ ...s, user: null }));
                    showToast('Đã đăng xuất');
                  }}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-rose-400"
                  aria-label="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 hover:bg-cyan-400"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tài khoản</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 xl:pb-12">
        {active === 'home' && (
          <div className="space-y-10">
            {/* Hero Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-mono uppercase tracking-[0.22em] text-cyan-400">
                  Explore • Think • Discover • Evolve
                </p>
                <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white leading-[1.12]">
                  Vũ trụ trí tuệ tương tác{' '}
                  <span className="text-cyan-300">NEXUS MIND</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {state.user
                    ? `Chào mừng trở lại, ${state.user.name}. Bạn đang ở Cấp ${state.level} với ${state.xp} XP và chuỗi ${state.streakDays} ngày luyện tập.`
                    : 'Trung tâm nghiên cứu công nghệ tương lai kết hợp mô phỏng 3D, khoa học, toán logic, AI Mentor và phân tích năng lực tư duy cá nhân.'}
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={() => navigate('neural')}
                    className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400 transition inline-flex items-center gap-2"
                  >
                    Bắt đầu rèn luyện <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigate('cosmos')}
                    className="px-5 py-3 rounded-xl glass-panel text-white font-semibold text-sm hover:border-cyan-400/60 transition inline-flex items-center gap-2"
                  >
                    <Orbit className="w-4 h-4 text-violet-400" /> Khám phá Vũ trụ 3D
                  </button>
                  <button
                    onClick={() => navigate('boss')}
                    className="px-5 py-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 font-semibold text-sm hover:bg-rose-500/25 transition inline-flex items-center gap-2"
                  >
                    <Swords className="w-4 h-4" /> Boss Challenge
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 glass-panel rounded-3xl p-3 relative overflow-hidden">
                <NexusCore3D reducedEffects={state.reducedEffects} />
                <div className="px-4 pb-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Kéo để xoay mô hình 3D</span>
                  <span className="text-cyan-400">LIVE CORE</span>
                </div>
              </div>
            </section>

            {/* 8 Core Modules */}
            <section className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-white">8 Hệ thống cốt lõi</h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Chọn một khu vực để bắt đầu tương tác, thí nghiệm hoặc giải mã.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CORE_MODULES.map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      onClick={() => navigate(m.id)}
                      className="glass-panel glass-panel-hover rounded-2xl p-5 text-left group flex flex-col justify-between min-h-[140px]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-center">
                          <Icon className={`w-5 h-5 ${m.accent}`} />
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 transition" />
                      </div>
                      <div className="mt-4">
                        <h3 className="font-display font-semibold text-white">{m.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{m.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Missions, Progress & Recent Activity */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="font-display font-semibold text-white">Nhiệm vụ hằng ngày</h3>
                <div className="space-y-3">
                  {state.missions.map((ms) => (
                    <div key={ms.id} className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                      <div className="flex items-start justify-between gap-2 text-xs">
                        <span className={ms.completed ? 'text-emerald-300 line-through' : 'text-slate-200'}>
                          {ms.title}
                        </span>
                        {ms.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <span className="font-mono text-cyan-400 shrink-0">+{ms.xpReward} XP</span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full ${ms.completed ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                            style={{ width: `${Math.min(100, (ms.progress / ms.target) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">{ms.progress}/{ms.target}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="font-display font-semibold text-white">Tiến trình cấp độ</h3>
                <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-display font-bold text-white">Level {state.level}</span>
                    <span className="text-xs font-mono text-cyan-400">{xpInLevel}/500 XP</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${xpPct}%` }} />
                  </div>
                  <p className="text-xs text-slate-400">Chuỗi luyện tập: {state.streakDays} ngày • Tổng lượt làm: {state.attempts.length}</p>
                </div>
                <button
                  onClick={() => navigate('ai')}
                  className="w-full py-3 rounded-xl bg-sky-500/15 border border-sky-500/35 text-sky-200 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-sky-500/25"
                >
                  <Bot className="w-4 h-4" /> Mở AI Mentor để phân tích lộ trình
                </button>
              </div>

              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h3 className="font-display font-semibold text-white">Hoạt động gần đây</h3>
                {state.attempts.length === 0 ? (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Chưa có hoạt động nào được lưu. Mọi kết quả làm bài, thí nghiệm và vụ án sẽ hiển thị tại đây.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {state.attempts.slice(0, 4).map((a) => (
                      <div key={a.id} className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 text-xs flex items-center justify-between gap-2">
                        <div className="truncate">
                          <p className="text-slate-200 font-medium truncate">{a.title}</p>
                          <p className="text-slate-500 mt-0.5">{a.topic}</p>
                        </div>
                        <span className={`font-mono shrink-0 ${a.correct ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {a.accuracy}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {active === 'neural' && <NeuralCenter onRecordAttempt={handleRecordAttempt} recentAttempts={state.attempts} />}
        {active === 'logic' && <LogicDimension onRecordAttempt={handleRecordAttempt} />}
        {active === 'science' && <ScienceLab reducedEffects={state.reducedEffects} onRecordAttempt={handleRecordAttempt} />}
        {active === 'cosmos' && (
          <CosmosExplorer
            reducedEffects={state.reducedEffects}
            onExploreXP={(title) =>
              handleRecordAttempt(
                { module: 'cosmos', topic: 'Thiên văn 3D', title, score: 1, maxScore: 1, accuracy: 100, durationSec: 10, correct: true },
                20
              )
            }
          />
        )}
        {active === 'mystery' && <MysteryRoom onRecordAttempt={handleRecordAttempt} />}
        {active === 'ai' && <AIMentor attempts={state.attempts} />}
        {active === 'strategy' && <StrategyWorld onRecordAttempt={handleRecordAttempt} />}
        {active === 'evolution' && <EvolutionSystem state={state} />}
        {active === 'boss' && <BossChallenge onRecordAttempt={handleRecordAttempt} />}
        {active === 'admin' && <AdminConsole state={state} />}
      </main>

      {/* Mobile Bottom Navigation (iPhone-friendly) */}
      <nav className="xl:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-x-0 border-b-0 safe-pb">
        <div className="grid grid-cols-5 h-16 px-1">
          {[
            { id: 'home', label: 'Trang chủ', icon: Home },
            { id: 'neural', label: 'Neural', icon: Brain },
            { id: 'cosmos', label: 'Cosmos', icon: Orbit },
            { id: 'ai', label: 'AI', icon: Bot },
            { id: 'evolution', label: 'Tiến độ', icon: TrendingUp },
          ].map((item) => {
            const Icon = item.icon;
            const isAct = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id as ModuleId)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition ${
                  isAct ? 'text-cyan-400' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Auth Modal */}
      {authOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-2xl p-6 w-full max-w-md space-y-4 relative">
            <button onClick={() => setAuthOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white" aria-label="Đóng">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display font-bold text-xl text-white">Đăng nhập / Tạo hồ sơ</h3>
            <p className="text-xs text-slate-400">
              Lưu cục bộ trên trình duyệt ngay lập tức. Khi kết nối Supabase trong backend, dữ liệu sẽ đồng bộ lên cloud.
            </p>
            <form onSubmit={handleLogin} className="space-y-3">
              <input
                required
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                placeholder="Tên hiển thị"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
              <select
                value={authRole}
                onChange={(e) => setAuthRole(e.target.value as 'user' | 'admin')}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="user">Vai trò: Học viên (User)</option>
                <option value="admin">Vai trò: Quản trị viên (Admin)</option>
              </select>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm hover:bg-cyan-400">
                Vào NEXUS MIND
              </button>
            </form>
            <button
              onClick={() => {
                setAuthOpen(false);
                navigate('admin');
              }}
              className="w-full text-xs text-slate-400 hover:text-cyan-400 flex items-center justify-center gap-1.5 pt-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Mở Admin Console
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 xl:bottom-6 right-4 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-cyan-500/40 text-cyan-200 text-xs font-medium shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
