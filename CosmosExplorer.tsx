import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Orbit, ZoomIn, ZoomOut, RotateCcw, Sparkles } from 'lucide-react';

interface BodyInfo {
  id: string;
  name: string;
  type: string;
  color: string;
  radius: number;
  distance: number;
  speed: number;
  summary: string;
  diameter: string;
  distanceFromSun: string;
  temp: string;
  moons: string;
}

const BODIES: BodyInfo[] = [
  {
    id: 'sun',
    name: 'Mặt Trời',
    type: 'Ngôi sao lùn vàng (G2V)',
    color: '#fbbf24',
    radius: 1.5,
    distance: 0,
    speed: 0,
    summary: 'Trung tâm năng lượng của Hệ Mặt Trời, chiếm 99.86% tổng khối lượng hệ.',
    diameter: '1,392,700 km',
    distanceFromSun: '0 AU',
    temp: '~5,500 °C (bề mặt)',
    moons: '8 hành tinh quay quanh',
  },
  {
    id: 'mercury',
    name: 'Sao Thủy',
    type: 'Hành tinh đất đá',
    color: '#94a3b8',
    radius: 0.28,
    distance: 3.1,
    speed: 1.7,
    summary: 'Hành tinh nhỏ nhất và gần Mặt Trời nhất, biên độ nhiệt ngày đêm rất lớn.',
    diameter: '4,879 km',
    distanceFromSun: '0.39 AU',
    temp: '-180 đến 430 °C',
    moons: '0',
  },
  {
    id: 'venus',
    name: 'Sao Kim',
    type: 'Hành tinh đất đá',
    color: '#f59e0b',
    radius: 0.44,
    distance: 4.5,
    speed: 1.25,
    summary: 'Hành tinh nóng nhất do hiệu ứng nhà kính cực mạnh từ khí quyển CO₂ dày đặc.',
    diameter: '12,104 km',
    distanceFromSun: '0.72 AU',
    temp: '~465 °C',
    moons: '0',
  },
  {
    id: 'earth',
    name: 'Trái Đất',
    type: 'Hành tinh đất đá',
    color: '#38bdf8',
    radius: 0.48,
    distance: 6.2,
    speed: 1.0,
    summary: 'Hành tinh duy nhất hiện biết có sự sống, nước lỏng ổn định và từ trường bảo vệ.',
    diameter: '12,742 km',
    distanceFromSun: '1.00 AU',
    temp: '~15 °C (trung bình)',
    moons: '1 (Mặt Trăng)',
  },
  {
    id: 'mars',
    name: 'Sao Hỏa',
    type: 'Hành tinh đất đá',
    color: '#f97316',
    radius: 0.36,
    distance: 8.0,
    speed: 0.78,
    summary: 'Hành tinh đỏ giàu oxit sắt, sở hữu ngọn núi lửa lớn nhất hệ Olympus Mons.',
    diameter: '6,779 km',
    distanceFromSun: '1.52 AU',
    temp: '-65 °C (trung bình)',
    moons: '2 (Phobos, Deimos)',
  },
  {
    id: 'jupiter',
    name: 'Sao Mộc',
    type: 'Hành tinh khí khổng lồ',
    color: '#d97706',
    radius: 0.92,
    distance: 10.8,
    speed: 0.48,
    summary: 'Hành tinh lớn nhất Hệ Mặt Trời với Vết Đỏ Lớn tồn tại hàng trăm năm.',
    diameter: '139,820 km',
    distanceFromSun: '5.20 AU',
    temp: '-110 °C',
    moons: '95 mặt trăng',
  },
  {
    id: 'saturn',
    name: 'Sao Thổ',
    type: 'Hành tinh khí khổng lồ',
    color: '#eab308',
    radius: 0.78,
    distance: 14.0,
    speed: 0.34,
    summary: 'Nổi tiếng với hệ thống vành đai băng và đá rộng lớn, mật độ nhỏ hơn nước.',
    diameter: '116,460 km',
    distanceFromSun: '9.58 AU',
    temp: '-140 °C',
    moons: '146 mặt trăng',
  },
  {
    id: 'blackhole',
    name: 'Hố đen Sagittarius A*',
    type: 'Hố đen siêu khối lượng (minh họa)',
    color: '#7c3aed',
    radius: 0.65,
    distance: 17.5,
    speed: 0.14,
    summary: 'Mô phỏng trực quan đĩa bồi tụ quanh hố đen nằm ở tâm thiên hà Ngân Hà.',
    diameter: '~24 triệu km (chân trời sự kiện)',
    distanceFromSun: '~26,670 năm ánh sáng',
    temp: 'Đĩa bồi tụ cực nóng',
    moons: '—',
  },
];

interface Props {
  reducedEffects?: boolean;
  onExploreXP?: (title: string) => void;
}

export const CosmosExplorer: React.FC<Props> = ({ reducedEffects = false, onExploreXP }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<BodyInfo>(BODIES[3]);
  const [paused, setPaused] = useState(false);
  const [speedScale, setSpeedScale] = useState(1);
  const zoomRef = useRef(22);
  const rotRef = useRef({ x: 0.48, y: 0.2 });
  const pausedRef = useRef(paused);
  const speedRef = useRef(speedScale);
  const visitedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    speedRef.current = speedScale;
  }, [speedScale]);

  const handleSelectBody = (body: BodyInfo) => {
    setSelected(body);
    if (!visitedRef.current.has(body.id)) {
      visitedRef.current.add(body.id);
      onExploreXP?.(`Khám phá ${body.name}`);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 200);

    const renderer = new THREE.WebGLRenderer({ antialias: !reducedEffects, alpha: true, powerPreference: 'low-power' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, reducedEffects ? 1 : 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);
    const sunLight = new THREE.PointLight(0xffefc2, 2.8, 80);
    scene.add(sunLight);

    // Stars
    const starCount = reducedEffects ? 250 : 900;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 140;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 140;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.14, transparent: true, opacity: 0.8 });
    scene.add(new THREE.Points(starGeo, starMat));

    const meshes: { info: BodyInfo; mesh: THREE.Mesh; angle: number }[] = [];
    const clickable: THREE.Object3D[] = [];

    BODIES.forEach((b, idx) => {
      // Orbit ring
      if (b.distance > 0) {
        const orbitGeo = new THREE.RingGeometry(b.distance - 0.03, b.distance + 0.03, reducedEffects ? 48 : 96);
        const orbitMat = new THREE.MeshBasicMaterial({
          color: b.id === 'blackhole' ? 0x7c3aed : 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: b.id === 'blackhole' ? 0.25 : 0.16,
        });
        const orbit = new THREE.Mesh(orbitGeo, orbitMat);
        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
      }

      const geo = new THREE.SphereGeometry(b.radius, reducedEffects ? 16 : 28, reducedEffects ? 16 : 28);
      const mat =
        b.id === 'sun'
          ? new THREE.MeshBasicMaterial({ color: b.color })
          : b.id === 'blackhole'
          ? new THREE.MeshBasicMaterial({ color: 0x05050a })
          : new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.65, metalness: 0.15 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { body: b };

      if (b.id === 'saturn') {
        const rGeo = new THREE.RingGeometry(b.radius * 1.35, b.radius * 2.05, 48);
        const rMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
        const ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.x = Math.PI * 0.42;
        mesh.add(ring);
      }

      if (b.id === 'blackhole') {
        const diskGeo = new THREE.RingGeometry(b.radius * 1.25, b.radius * 2.4, 48);
        const diskMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
        const disk = new THREE.Mesh(diskGeo, diskMat);
        disk.rotation.x = Math.PI * 0.4;
        mesh.add(disk);
      }

      scene.add(mesh);
      clickable.push(mesh);
      meshes.push({ info: b, mesh, angle: idx * 0.9 });
    });

    // Pointer controls
    let dragging = false;
    let moved = false;
    let lx = 0;
    let ly = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lx = e.clientX;
      ly = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
      rotRef.current.y -= dx * 0.007;
      rotRef.current.x = Math.max(0.12, Math.min(1.45, rotRef.current.x + dy * 0.007));
      lx = e.clientX;
      ly = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (!moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickable, false);
        if (hits.length > 0) {
          const b = hits[0].object.userData.body as BodyInfo;
          if (b) handleSelectBody(b);
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomRef.current = Math.max(8, Math.min(38, zoomRef.current + e.deltaY * 0.02));
    };

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!pausedRef.current) {
        meshes.forEach((m) => {
          if (m.info.distance > 0) {
            m.angle += 0.004 * m.info.speed * speedRef.current;
            m.mesh.position.x = Math.cos(m.angle) * m.info.distance;
            m.mesh.position.z = Math.sin(m.angle) * m.info.distance;
          }
          m.mesh.rotation.y += 0.006;
        });
      }

      const d = zoomRef.current;
      const rx = rotRef.current.x;
      const ry = rotRef.current.y;
      camera.position.x = d * Math.sin(ry) * Math.cos(rx);
      camera.position.y = d * Math.sin(rx);
      camera.position.z = d * Math.cos(ry) * Math.cos(rx);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [reducedEffects]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-violet-400">Module 04 • 3D Simulation</p>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Cosmos Explorer</h2>
          <p className="text-sm text-slate-400 mt-1">Kéo để xoay, cuộn/nhấn nút để phóng to, chạm vào thiên thể để xem dữ liệu thiên văn.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setPaused((p) => !p)}
            className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800/80 border border-slate-700 text-slate-200 hover:border-cyan-400/50"
          >
            {paused ? 'Tiếp tục quỹ đạo' : 'Tạm dừng'}
          </button>
          <button
            onClick={() => (zoomRef.current = Math.max(8, zoomRef.current - 4))}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-200"
            aria-label="Phóng to"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => (zoomRef.current = Math.min(38, zoomRef.current + 4))}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-200"
            aria-label="Thu nhỏ"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              zoomRef.current = 22;
              rotRef.current = { x: 0.48, y: 0.2 };
            }}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-200"
            aria-label="Đặt lại góc nhìn"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 glass-panel rounded-2xl overflow-hidden relative">
          <div ref={mountRef} className="w-full h-[340px] sm:h-[460px]" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-slate-950/75 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Orbit className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tốc độ: {speedScale.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3"
              step="0.2"
              value={speedScale}
              onChange={(e) => setSpeedScale(parseFloat(e.target.value))}
              className="w-28 sm:w-40 accent-cyan-400"
              aria-label="Tốc độ quỹ đạo"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full shrink-0 border border-white/20" style={{ backgroundColor: selected.color }} />
              <div>
                <h3 className="font-display font-bold text-lg text-white">{selected.name}</h3>
                <p className="text-xs text-cyan-400">{selected.type}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">{selected.summary}</p>
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                <span className="text-slate-400 block">Đường kính</span>
                <span className="text-white font-semibold mt-0.5 block">{selected.diameter}</span>
              </div>
              <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                <span className="text-slate-400 block">Khoảng cách</span>
                <span className="text-white font-semibold mt-0.5 block">{selected.distanceFromSun}</span>
              </div>
              <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                <span className="text-slate-400 block">Nhiệt độ</span>
                <span className="text-white font-semibold mt-0.5 block">{selected.temp}</span>
              </div>
              <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800">
                <span className="text-slate-400 block">Vệ tinh</span>
                <span className="text-white font-semibold mt-0.5 block">{selected.moons}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Chọn thiên thể nhanh
            </p>
            <div className="flex flex-wrap gap-2">
              {BODIES.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleSelectBody(b)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    selected.id === b.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
