import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  reducedEffects?: boolean;
  className?: string;
}

export const NexusCore3D: React.FC<Props> = ({ reducedEffects = false, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const renderer = new THREE.WebGLRenderer({ antialias: !reducedEffects, alpha: true, powerPreference: 'low-power' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, reducedEffects ? 1 : 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Core icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(1.15, reducedEffects ? 0 : 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Inner glowing nucleus
    const innerGeo = new THREE.SphereGeometry(0.62, reducedEffects ? 12 : 24, reducedEffects ? 12 : 24);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.38,
    });
    group.add(new THREE.Mesh(innerGeo, innerMat));

    // Orbit rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.02, 8, reducedEffects ? 40 : 80),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55 })
    );
    ring1.rotation.x = Math.PI * 0.35;
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.018, 8, reducedEffects ? 40 : 80),
      new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.45 })
    );
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.25;
    group.add(ring2);

    // Particle field
    const count = reducedEffects ? 80 : 240;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 2.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.055, transparent: true, opacity: 0.85 });
    const particles = new THREE.Points(pGeo, pMat);
    group.add(particles);

    // Touch / pointer drag rotation
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0;
    let targetRotX = 0.2;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!reducedEffects) {
        coreMesh.rotation.y += 0.004;
        coreMesh.rotation.x += 0.002;
        ring1.rotation.z += 0.005;
        ring2.rotation.z -= 0.004;
        particles.rotation.y -= 0.0015;
        if (!dragging) targetRotY += 0.002;
      }
      group.rotation.y += (targetRotY - group.rotation.y) * 0.08;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.08;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    };
  }, [reducedEffects]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-[280px] sm:h-[340px] lg:h-[380px] select-none ${className}`}
      aria-label="Mô hình trung tâm 3D tương tác Nexus Mind"
    />
  );
};
