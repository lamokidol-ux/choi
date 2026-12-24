import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Atom, FlaskConical, Zap, Activity, CheckCircle2 } from 'lucide-react';
import { AttemptRecord } from '../types';

type LabTab = 'pendulum' | 'ohm' | 'atom';

interface Props {
  reducedEffects?: boolean;
  onRecordAttempt: (attempt: Omit<AttemptRecord, 'id' | 'timestamp'>, xp: number) => void;
}

const Atom3DView: React.FC<{ protons: number; reducedEffects?: boolean }> = ({ protons, reducedEffects }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const w = container.clientWidth || 320;
    const h = 240;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 50);
    camera.position.z = 7.5;
    const renderer = new THREE.WebGLRenderer({ antialias: !reducedEffects, alpha: true });
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    scene.add(nucleus);

    const shells: { pivot: THREE.Group; speed: number }[] = [];
    const shellCounts = [Math.min(2, protons), Math.max(0, Math.min(8, protons - 2)), Math.max(0, protons - 10)];

    shellCounts.forEach((count, sIdx) => {
      if (count <= 0) return;
      const radius = 1.45 + sIdx * 0.85;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.016, 8, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = Math.PI * (0.28 + sIdx * 0.25);
      ring.rotation.y = sIdx * 0.6;
      scene.add(ring);

      const pivot = new THREE.Group();
      pivot.rotation.copy(ring.rotation);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const e = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x00e5ff })
        );
        e.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        pivot.add(e);
      }
      scene.add(pivot);
      shells.push({ pivot, speed: 0.022 / (sIdx + 1) });
    });

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!reducedEffects) {
        shells.forEach((s) => (s.pivot.rotation.z += s.speed));
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
    };
  }, [protons, reducedEffects]);

  return <div ref={ref} className="w-full h-[240px]" />;
};

const ELEMENTS: Record<number, { symbol: string; name: string; mass: number }> = {
  1: { symbol: 'H', name: 'Hydro', mass: 1 },
  2: { symbol: 'He', name: 'Heli', mass: 4 },
  6: { symbol: 'C', name: 'Cacbon', mass: 12 },
  7: { symbol: 'N', name: 'Nitơ', mass: 14 },
  8: { symbol: 'O', name: 'Oxy', mass: 16 },
  11: { symbol: 'Na', name: 'Natri', mass: 23 },
  12: { symbol: 'Mg', name: 'Magie', mass: 24 },
};

export const ScienceLab: React.FC<Props> = ({ reducedEffects, onRecordAttempt }) => {
  const [tab, setTab] = useState<LabTab>('pendulum');

  // Physics Pendulum
  const [lengthM, setLengthM] = useState(1.5);
  const [gravity, setGravity] = useState(9.81);
  const period = 2 * Math.PI * Math.sqrt(lengthM / gravity);
  const freq = 1 / period;

  // Ohm's Law
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);
  const current = voltage / Math.max(0.5, resistance);
  const power = voltage * current;

  // Chemistry Atom
  const [protons, setProtons] = useState(6);
  const elem = ELEMENTS[protons] || { symbol: `Z${protons}`, name: `Nguyên tố Z=${protons}`, mass: protons * 2 };

  // Post-lab quiz
  const [quizDone, setQuizDone] = useState<Record<string, boolean>>({});

  const submitQuiz = (lab: LabTab, correct: boolean, title: string) => {
    setQuizDone((prev) => ({ ...prev, [lab]: true }));
    onRecordAttempt(
      {
        module: 'science',
        topic: lab === 'pendulum' ? 'Vật lý - Cơ học' : lab === 'ohm' ? 'Vật lý - Điện học' : 'Hóa học - Nguyên tử',
        title,
        score: correct ? 1 : 0,
        maxScore: 1,
        accuracy: correct ? 100 : 0,
        durationSec: 15,
        correct,
      },
      correct ? 80 : 25
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-emerald-400">Module 03 • Interactive Simulations</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Science Lab</h2>
        <p className="text-sm text-slate-400 mt-1">Điều chỉnh thông số thời gian thực, quan sát kết quả mô phỏng 3D và kiểm tra hiểu biết sau thí nghiệm.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pendulum', label: 'Cơ học: Con lắc đơn', icon: Activity },
          { id: 'ohm', label: 'Điện học: Định luật Ohm', icon: Zap },
          { id: 'atom', label: 'Hóa học: Nguyên tử 3D', icon: Atom },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as LabTab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                tab === t.id
                  ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                  : 'glass-panel text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          {tab === 'pendulum' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-white">Mô phỏng Con lắc đơn</h3>
                <span className="text-xs font-mono text-emerald-400">T = 2π√(L/g)</span>
              </div>
              <div className="h-44 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col items-center pt-3 overflow-hidden relative">
                <div className="w-20 h-1.5 bg-slate-600 rounded-full" />
                <div
                  className="origin-top flex flex-col items-center"
                  style={{
                    animation: reducedEffects ? 'none' : `pendulumSwing ${Math.min(4, Math.max(0.7, period))}s ease-in-out infinite alternate`,
                  }}
                >
                  <div className="w-0.5 bg-cyan-400" style={{ height: `${Math.min(115, 40 + lengthM * 25)}px` }} />
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-300 to-blue-600 shadow-lg shadow-cyan-500/40" />
                </div>
                <style>{`@keyframes pendulumSwing { from { transform: rotate(-28deg); } to { transform: rotate(28deg); } }`}</style>
              </div>
              <div className="space-y-3 text-sm">
                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Chiều dài dây L</span>
                    <span className="font-mono text-cyan-300">{lengthM.toFixed(1)} m</span>
                  </div>
                  <input type="range" min="0.5" max="4" step="0.1" value={lengthM} onChange={(e) => setLengthM(parseFloat(e.target.value))} className="w-full accent-emerald-400" />
                </label>
                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Gia tốc trọng trường g</span>
                    <span className="font-mono text-cyan-300">{gravity.toFixed(2)} m/s²</span>
                  </div>
                  <input type="range" min="1.62" max="24.79" step="0.1" value={gravity} onChange={(e) => setGravity(parseFloat(e.target.value))} className="w-full accent-emerald-400" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 block">Chu kỳ dao động (T)</span>
                  <span className="text-xl font-mono font-bold text-white">{period.toFixed(2)} s</span>
                </div>
                <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 block">Tần số (f)</span>
                  <span className="text-xl font-mono font-bold text-emerald-300">{freq.toFixed(2)} Hz</span>
                </div>
              </div>
            </>
          )}

          {tab === 'ohm' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-white">Mạch điện Định luật Ohm</h3>
                <span className="text-xs font-mono text-emerald-400">I = U / R</span>
              </div>
              <div className="h-36 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-center gap-6 px-4">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300 font-mono font-bold">
                    {voltage}V
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">Nguồn</span>
                </div>
                <div className="h-1 flex-1 bg-slate-700 relative overflow-hidden rounded-full">
                  <div
                    className="h-full bg-cyan-400"
                    style={{ width: `${Math.min(100, (current / 6) * 100)}%` }}
                  />
                </div>
                <div className="text-center">
                  <div className="w-14 h-12 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 font-mono font-bold">
                    {resistance}Ω
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 block">Điện trở</span>
                </div>
              </div>
              <div className="space-y-3">
                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Hiệu điện thế (U)</span>
                    <span className="font-mono text-cyan-300">{voltage} V</span>
                  </div>
                  <input type="range" min="1" max="24" step="1" value={voltage} onChange={(e) => setVoltage(parseInt(e.target.value, 10))} className="w-full accent-cyan-400" />
                </label>
                <label className="block">
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Điện trở (R)</span>
                    <span className="font-mono text-amber-300">{resistance} Ω</span>
                  </div>
                  <input type="range" min="1" max="20" step="1" value={resistance} onChange={(e) => setResistance(parseInt(e.target.value, 10))} className="w-full accent-amber-400" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 block">Cường độ dòng điện (I)</span>
                  <span className="text-xl font-mono font-bold text-white">{current.toFixed(2)} A</span>
                </div>
                <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 block">Công suất tiêu thụ (P)</span>
                  <span className="text-xl font-mono font-bold text-emerald-300">{power.toFixed(1)} W</span>
                </div>
              </div>
            </>
          )}

          {tab === 'atom' && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-white">Mô hình Nguyên tử Bohr 3D</h3>
                <span className="text-xs font-mono text-emerald-400">{elem.symbol} • Z={protons}</span>
              </div>
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 overflow-hidden">
                <Atom3DView protons={protons} reducedEffects={reducedEffects} />
              </div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 6, 7, 8, 11, 12].map((z) => (
                  <button
                    key={z}
                    onClick={() => setProtons(z)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                      protons === z
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    {ELEMENTS[z].symbol} ({z})
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-300">
                Nguyên tố <strong>{elem.name} ({elem.symbol})</strong>: {protons} proton, {protons} electron phân bố theo lớp vỏ, khối lượng nguyên tử xấp xỉ {elem.mass} u.
              </p>
            </>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h4 className="font-display font-semibold text-white flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-emerald-400" /> Giải thích cơ chế & Kiểm tra nhanh
          </h4>
          {tab === 'pendulum' && (
            <div className="space-y-4 text-sm text-slate-300">
              <p>Chu kỳ con lắc đơn tỷ lệ thuận với căn bậc hai chiều dài dây (L) và tỷ lệ nghịch với căn bậc hai gia tốc trọng trường (g). Khối lượng quả nặng không làm thay đổi chu kỳ trong dao động góc nhỏ.</p>
              <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 space-y-3">
                <p className="text-xs font-semibold text-white">Câu hỏi: Nếu tăng chiều dài dây gấp 4 lần (giữ nguyên g), chu kỳ T thay đổi thế nào?</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => submitQuiz('pendulum', false, 'Kiểm tra Con lắc đơn')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">Tăng 4 lần</button>
                  <button onClick={() => submitQuiz('pendulum', true, 'Kiểm tra Con lắc đơn')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">Tăng 2 lần</button>
                  <button onClick={() => submitQuiz('pendulum', false, 'Kiểm tra Con lắc đơn')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">Không đổi</button>
                </div>
                {quizDone.pendulum && (
                  <p className="text-xs text-emerald-300 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Đã ghi nhận! Vì √4 = 2 nên chu kỳ tăng 2 lần.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'ohm' && (
            <div className="space-y-4 text-sm text-slate-300">
              <p>Định luật Ohm phát biểu cường độ dòng điện chạy qua dây dẫn tỷ lệ thuận với hiệu điện thế (U) và tỷ lệ nghịch với điện trở (R). Công suất tiêu thụ P = U · I.</p>
              <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 space-y-3">
                <p className="text-xs font-semibold text-white">Câu hỏi: Khi U = 12V và R = 4Ω, cường độ dòng điện I bằng bao nhiêu?</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => submitQuiz('ohm', false, 'Kiểm tra Định luật Ohm')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">48 A</button>
                  <button onClick={() => submitQuiz('ohm', true, 'Kiểm tra Định luật Ohm')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">3 A</button>
                  <button onClick={() => submitQuiz('ohm', false, 'Kiểm tra Định luật Ohm')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">0.33 A</button>
                </div>
                {quizDone.ohm && (
                  <p className="text-xs text-emerald-300 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Đã ghi nhận! I = 12 / 4 = 3 A.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'atom' && (
            <div className="space-y-4 text-sm text-slate-300">
              <p>Trong mô hình Bohr, các electron chuyển động trên những lớp vỏ xác định quanh hạt nhân. Lớp thứ nhất chứa tối đa 2 electron, lớp thứ hai tối đa 8 electron.</p>
              <div className="bg-slate-900/70 rounded-xl p-4 border border-slate-800 space-y-3">
                <p className="text-xs font-semibold text-white">Câu hỏi: Nguyên tử Cacbon (Z = 6) có bao nhiêu electron ở lớp ngoài cùng?</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => submitQuiz('atom', false, 'Kiểm tra Nguyên tử Bohr')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">2 electron</button>
                  <button onClick={() => submitQuiz('atom', true, 'Kiểm tra Nguyên tử Bohr')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">4 electron</button>
                  <button onClick={() => submitQuiz('atom', false, 'Kiểm tra Nguyên tử Bohr')} className="px-3 py-2 rounded-lg text-xs bg-slate-800 border border-slate-700 hover:border-cyan-400">6 electron</button>
                </div>
                {quizDone.atom && (
                  <p className="text-xs text-emerald-300 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Đã ghi nhận! Lớp 1 có 2 electron, lớp 2 còn lại 4 electron.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
