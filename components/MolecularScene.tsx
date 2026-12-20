'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Compound } from '@/lib/domain/types';

type Motif = Compound['visualMotif'] | 'triad';

export interface MolecularSceneProps {
  motif?: Motif;
  accentHex?: string;
  theme?: 'light' | 'dark';
  className?: string;
  ariaLabel?: string;
  interactive?: boolean;
}

function buildCurveForMotif(motif: Motif): THREE.Curve<THREE.Vector3> {
  const points: THREE.Vector3[] = [];
  const count = 96;

  if (motif === 'cyclic_ring') {
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2;
      const r = 1.65 + Math.sin(t * 3) * 0.24;
      const y = Math.cos(t * 2) * 0.58;
      points.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
    }
    return new THREE.CatmullRomCurve3(points, true);
  }

  if (motif === 'linear_chain') {
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const x = (u - 0.5) * 4.4;
      const y = Math.sin(u * Math.PI * 3.1) * 0.65 + Math.cos(u * Math.PI * 1.4) * 0.28;
      const z = Math.cos(u * Math.PI * 2.6) * 0.55;
      points.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(points, false);
  }

  if (motif === 'copper_chelate') {
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2.15;
      const r = 1.4 + Math.cos(t * 2.5) * 0.35;
      const x = Math.cos(t) * r;
      const y = Math.sin(t * 1.5) * 1.05;
      const z = Math.sin(t) * r;
      points.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(points, false);
  }

  if (motif === 'lipidated_helix') {
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const angle = u * Math.PI * 6.2;
      const radius = u < 0.7 ? 0.92 : 0.92 * (1 - (u - 0.7) * 1.8) + 0.22;
      const x = Math.cos(angle) * radius;
      const y = (u - 0.5) * 4.0;
      const z = Math.sin(angle) * radius + (u > 0.72 ? (u - 0.72) * 2.4 : 0);
      points.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(points, false);
  }

  // Default: sculptural single-stranded quartz helix (triad / helix)
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const angle = u * Math.PI * 5.2;
    const envelope = 0.78 + Math.sin(u * Math.PI) * 0.42;
    const x = Math.cos(angle) * envelope;
    const y = (u - 0.5) * 4.05;
    const z = Math.sin(angle) * envelope;
    points.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(points, false);
}

export function MolecularScene({
  motif = 'helix',
  accentHex = '#193C40',
  theme = 'light',
  className = '',
  ariaLabel = 'Conceptual translucent quartz-glass and brushed-brass molecular sculpture',
  interactive = true,
}: MolecularSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let rafId: number | null = null;
    let paceTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    const triggerFallback = () => {
      queueMicrotask(() => {
        if (!disposed) setFallbackActive(true);
      });
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      triggerFallback();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      triggerFallback();
      return;
    }

    // Detect software WebGL rasterizers so we pace frames politely
    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareGl = /swiftshader|llvmpipe|software|mesa/i.test(rendererStr);
      }
    } catch {
      isSoftwareGl = false;
    }

    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 160);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.25 : 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'light' ? 1.08 : 1.15;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setFallbackActive(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();

    pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.35, 7.6);
    camera.lookAt(0, 0, 0);

    // Balanced studio lighting — no harsh neon rims
    const keyLight = new THREE.DirectionalLight('#FFFBF4', theme === 'light' ? 2.1 : 1.8);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#C7D5D2', theme === 'light' ? 1.2 : 0.85);
    fillLight.position.set(-5, 1.5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#DECBB1', theme === 'light' ? 0.9 : 1.35);
    rimLight.position.set(-2, -4, -5);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(
      theme === 'light' ? '#FAF9F5' : '#D5D2CA',
      theme === 'light' ? '#D6D1C6' : '#111C25',
      theme === 'light' ? 0.85 : 0.45
    );
    scene.add(hemiLight);

    const sculptureGroup = new THREE.Group();
    sculptureGroup.rotation.z = motif === 'cyclic_ring' ? 0.38 : 0.16;
    sculptureGroup.rotation.x = motif === 'cyclic_ring' ? 0.25 : 0.08;
    scene.add(sculptureGroup);

    const curve = buildCurveForMotif(motif);
    const tubeGeo = new THREE.TubeGeometry(curve, 128, 0.21, 28, motif === 'cyclic_ring');

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? new THREE.Color('#E3EAE8') : new THREE.Color('#C8D4D2'),
      transmission: isSoftwareGl ? 0.42 : 0.72,
      opacity: 1,
      transparent: true,
      thickness: 0.9,
      roughness: 0.14,
      metalness: 0.04,
      ior: 1.48,
      reflectivity: 0.85,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      envMapIntensity: theme === 'light' ? 1.25 : 1.15,
    });

    const tubeMesh = new THREE.Mesh(tubeGeo, glassMat);
    sculptureGroup.add(tubeMesh);

    // Subtle inner mineral filament running along the backbone
    const coreGeo = new THREE.TubeGeometry(curve, 96, 0.048, 12, motif === 'cyclic_ring');
    const accentColor = new THREE.Color(accentHex || '#193C40');
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.32,
      metalness: 0.28,
      transparent: true,
      opacity: theme === 'light' ? 0.72 : 0.82,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    // Brushed warm-metal residue collar rings
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B69A76'),
      metalness: 0.88,
      roughness: 0.26,
      envMapIntensity: 1.15,
    });
    const collarCount = motif === 'cyclic_ring' ? 9 : motif === 'linear_chain' ? 7 : 12;
    const collarGeo = new THREE.TorusGeometry(0.245, 0.032, 16, 36);
    const beadGeo = new THREE.SphereGeometry(0.088, 20, 20);
    const beadMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? accentColor : new THREE.Color('#E3D7C4'),
      roughness: 0.22,
      metalness: 0.35,
      clearcoat: 0.65,
    });

    const up = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < collarCount; i++) {
      const u = motif === 'cyclic_ring' ? i / collarCount : (i + 0.6) / (collarCount + 0.2);
      const pos = curve.getPointAt(u);
      const tangent = curve.getTangentAt(u).normalize();
      const ring = new THREE.Mesh(collarGeo, brassMat);
      ring.position.copy(pos);
      ring.quaternion.setFromUnitVectors(up, tangent);
      sculptureGroup.add(ring);

      // Architectural side-chain accent bead on alternating collars
      if (i % 2 === 0) {
        const normal = new THREE.Vector3(-tangent.z, 0.2, tangent.x).normalize();
        const stemLen = 0.42 + (i % 3) * 0.08;
        const stemGeo = new THREE.CylinderGeometry(0.016, 0.016, stemLen, 10);
        const stem = new THREE.Mesh(stemGeo, brassMat);
        const mid = pos.clone().addScaledVector(normal, stemLen * 0.5 + 0.14);
        stem.position.copy(mid);
        stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        sculptureGroup.add(stem);

        const bead = new THREE.Mesh(beadGeo, beadMat);
        bead.position.copy(pos.clone().addScaledVector(normal, stemLen + 0.16));
        sculptureGroup.add(bead);
      }
    }

    // Soft mineral shadow disc below sculpture on light paper backdrop
    let shadowMesh: THREE.Mesh | null = null;
    if (theme === 'light') {
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const ctx = shadowCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
        grad.addColorStop(0, 'rgba(17, 28, 37, 0.13)');
        grad.addColorStop(0.55, 'rgba(17, 28, 37, 0.05)');
        grad.addColorStop(1, 'rgba(17, 28, 37, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
      }
      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowGeo = new THREE.PlaneGeometry(4.4, 2.4);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -2.42;
      scene.add(shadowMesh);
    }

    // Pointer tilt interaction
    let targetRotX = sculptureGroup.rotation.x;
    let targetRotY = 0.28;
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || prefersReduced) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetRotY = nx * 0.42;
      targetRotX = (motif === 'cyclic_ring' ? 0.25 : 0.08) + ny * 0.22;
    };
    if (interactive) {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !renderer) return;
      const w = Math.max(container.clientWidth, 160);
      const h = Math.max(container.clientHeight, 160);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (prefersReduced) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // Pause rendering when scrolled out of viewport
    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const startTime = performance.now();
    const renderFrame = () => {
      if (disposed || !renderer) return;
      if (isVisible) {
        const elapsed = (performance.now() - startTime) * 0.001;
        if (!prefersReduced) {
          sculptureGroup.rotation.y += (targetRotY + elapsed * 0.19 - sculptureGroup.rotation.y) * 0.05;
          sculptureGroup.rotation.x += (targetRotX - sculptureGroup.rotation.x) * 0.05;
          sculptureGroup.position.y = Math.sin(elapsed * 0.65) * 0.09;
        }
        renderer.render(scene, camera);
      }

      if (prefersReduced) return;

      if (isSoftwareGl) {
        paceTimer = setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(renderFrame);
        }, 50);
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (paceTimer !== null) clearTimeout(paceTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (interactive) {
        container.removeEventListener('pointermove', onPointerMove);
      }
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);

      tubeGeo.dispose();
      coreGeo.dispose();
      collarGeo.dispose();
      beadGeo.dispose();
      glassMat.dispose();
      coreMat.dispose();
      brassMat.dispose();
      beadMat.dispose();
      if (shadowMesh) {
        shadowMesh.geometry.dispose();
        const mat = shadowMesh.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
      envTarget?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
    };
  }, [motif, accentHex, theme, interactive]);

  if (fallbackActive) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        role="img"
        aria-label={ariaLabel}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/atlas-hero-quartz-helix.jpg"
          alt={ariaLabel}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative w-full h-full select-none ${className}`}
    />
  );
}
