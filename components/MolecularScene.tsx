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

function buildCurveForMotif(motif: Motif): {
  curve: THREE.Curve<THREE.Vector3>;
  closed: boolean;
  collarCount: number;
  baseRotX: number;
  baseRotZ: number;
  tubeRadius: number;
} {
  const points: THREE.Vector3[] = [];
  const count = 96;

  if (motif === 'cyclic_ring') {
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2;
      const r = 1.62 + Math.sin(t * 3) * 0.22;
      const y = Math.cos(t * 2) * 0.52;
      points.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
    }
    return {
      curve: new THREE.CatmullRomCurve3(points, true),
      closed: true,
      collarCount: 9,
      baseRotX: 0.28,
      baseRotZ: 0.34,
      tubeRadius: 0.19,
    };
  }

  if (motif === 'linear_chain') {
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const x = (u - 0.5) * 4.35;
      const y = Math.sin(u * Math.PI * 2.8) * 0.56 + Math.cos(u * Math.PI * 1.3) * 0.22;
      const z = Math.cos(u * Math.PI * 2.2) * 0.42;
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      curve: new THREE.CatmullRomCurve3(points, false),
      closed: false,
      collarCount: 15,
      baseRotX: 0.12,
      baseRotZ: 0.08,
      tubeRadius: 0.165,
    };
  }

  if (motif === 'beta_loop') {
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const angle = u * Math.PI * 2.6 - 0.5;
      const r = 1.15 + Math.sin(u * Math.PI) * 0.58;
      const x = Math.cos(angle) * r;
      const y = (u - 0.5) * 3.1 + Math.sin(u * Math.PI * 2) * 0.35;
      const z = Math.sin(angle) * r * 0.65;
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      curve: new THREE.CatmullRomCurve3(points, false),
      closed: false,
      collarCount: 10,
      baseRotX: 0.1,
      baseRotZ: 0.14,
      tubeRadius: 0.19,
    };
  }

  if (motif === 'copper_chelate') {
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2.1;
      const r = 1.36 + Math.cos(t * 2.5) * 0.32;
      const x = Math.cos(t) * r;
      const y = Math.sin(t * 1.5) * 0.98;
      const z = Math.sin(t) * r;
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      curve: new THREE.CatmullRomCurve3(points, false),
      closed: false,
      collarCount: 6,
      baseRotX: 0.18,
      baseRotZ: 0.2,
      tubeRadius: 0.21,
    };
  }

  if (motif === 'lipidated_helix') {
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const angle = u * Math.PI * 5.8;
      const radius = u < 0.72 ? 0.9 : 0.9 * (1 - (u - 0.72) * 1.7) + 0.24;
      const x = Math.cos(angle) * radius;
      const y = (u - 0.5) * 3.95;
      const z = Math.sin(angle) * radius + (u > 0.72 ? (u - 0.72) * 2.1 : 0);
      points.push(new THREE.Vector3(x, y, z));
    }
    return {
      curve: new THREE.CatmullRomCurve3(points, false),
      closed: false,
      collarCount: 11,
      baseRotX: 0.08,
      baseRotZ: 0.16,
      tubeRadius: 0.195,
    };
  }

  // Sculptural single-stranded quartz helix ('triad' / 'helix')
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const angle = u * Math.PI * 4.9;
    const envelope = 0.76 + Math.sin(u * Math.PI) * 0.44;
    const x = Math.cos(angle) * envelope;
    const y = (u - 0.5) * 4.0;
    const z = Math.sin(angle) * envelope;
    points.push(new THREE.Vector3(x, y, z));
  }
  return {
    curve: new THREE.CatmullRomCurve3(points, false),
    closed: false,
    collarCount: motif === 'triad' ? 7 : 10,
    baseRotX: 0.08,
    baseRotZ: 0.18,
    tubeRadius: 0.205,
  };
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

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme === 'light' ? 1.08 : 1.14;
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
    camera.position.set(0, 0.25, 8.95);
    camera.lookAt(0, 0, 0);

    // Balanced museum-case lighting (key warm, fill cool mineral, gentle brass rim)
    const keyLight = new THREE.DirectionalLight('#FFFBF4', theme === 'light' ? 2.15 : 1.85);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#C8D6D3', theme === 'light' ? 1.25 : 0.9);
    fillLight.position.set(-5, 1.5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#DFCBB0', theme === 'light' ? 0.95 : 1.3);
    rimLight.position.set(-2.5, -3.5, -5);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(
      theme === 'light' ? '#FAF9F5' : '#D5D2CA',
      theme === 'light' ? '#D6D1C6' : '#101A22',
      theme === 'light' ? 0.9 : 0.48
    );
    scene.add(hemiLight);

    const spec = buildCurveForMotif(motif);
    const sculptureGroup = new THREE.Group();
    const baseRotY = motif === 'linear_chain' ? 0.16 : 0.34;
    sculptureGroup.rotation.set(spec.baseRotX, baseRotY, spec.baseRotZ);
    scene.add(sculptureGroup);

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    const tubeSegments = isSoftwareGl ? 88 : 128;
    const radialSegments = isSoftwareGl ? 20 : 28;
    const tubeGeo = new THREE.TubeGeometry(
      spec.curve,
      tubeSegments,
      spec.tubeRadius,
      radialSegments,
      spec.closed
    );
    disposableGeometries.push(tubeGeo);

    // On software GL avoid expensive transmission render passes while preserving refined quartz translucency
    const glassMat = new THREE.MeshPhysicalMaterial(
      isSoftwareGl
        ? {
            color: theme === 'light' ? new THREE.Color('#DDE6E4') : new THREE.Color('#C3D1CE'),
            transparent: true,
            opacity: theme === 'light' ? 0.62 : 0.56,
            roughness: 0.16,
            metalness: 0.08,
            clearcoat: 0.95,
            clearcoatRoughness: 0.14,
            reflectivity: 0.9,
            envMapIntensity: theme === 'light' ? 1.3 : 1.2,
            depthWrite: false,
          }
        : {
            color: theme === 'light' ? new THREE.Color('#E4ECEA') : new THREE.Color('#C9D6D3'),
            transmission: 0.72,
            opacity: 1,
            transparent: true,
            thickness: 0.85,
            roughness: 0.12,
            metalness: 0.04,
            ior: 1.48,
            reflectivity: 0.88,
            clearcoat: 0.92,
            clearcoatRoughness: 0.1,
            envMapIntensity: theme === 'light' ? 1.28 : 1.18,
          }
    );
    disposableMaterials.push(glassMat);

    const tubeMesh = new THREE.Mesh(tubeGeo, glassMat);
    tubeMesh.renderOrder = 2;
    sculptureGroup.add(tubeMesh);

    // Inner matte-mineral core filament following the exact backbone curve
    const coreGeo = new THREE.TubeGeometry(
      spec.curve,
      isSoftwareGl ? 64 : 96,
      spec.tubeRadius * 0.24,
      12,
      spec.closed
    );
    disposableGeometries.push(coreGeo);

    const accentColor = new THREE.Color(accentHex || '#193C40');
    const coreMat = new THREE.MeshStandardMaterial({
      color: theme === 'light' ? accentColor : new THREE.Color('#8BA9AA'),
      roughness: 0.36,
      metalness: 0.24,
      transparent: true,
      opacity: theme === 'light' ? 0.82 : 0.88,
    });
    disposableMaterials.push(coreMat);

    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.renderOrder = 1;
    sculptureGroup.add(coreMesh);

    // Secondary companion glass ribbon on 'triad' motif to evoke molecular hierarchy
    if (motif === 'triad') {
      const minorPoints: THREE.Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const angle = u * Math.PI * 2.1 + 1.1;
        minorPoints.push(
          new THREE.Vector3(
            Math.cos(angle) * 1.62,
            (u - 0.5) * 2.4,
            Math.sin(angle) * 1.28
          )
        );
      }
      const minorCurve = new THREE.CatmullRomCurve3(minorPoints, false);
      const minorGeo = new THREE.TubeGeometry(minorCurve, 56, 0.032, 10, false);
      const minorMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#A98A63'),
        metalness: 0.82,
        roughness: 0.28,
        envMapIntensity: 1.1,
      });
      disposableGeometries.push(minorGeo);
      disposableMaterials.push(minorMat);
      const minorMesh = new THREE.Mesh(minorGeo, minorMat);
      sculptureGroup.add(minorMesh);
    }

    // Brushed warm-metal residue collar rings
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B59670'),
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.18,
    });
    disposableMaterials.push(brassMat);

    const collarGeo = new THREE.TorusGeometry(spec.tubeRadius * 1.18, 0.028, 14, 32);
    const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 10);
    const beadGeo = new THREE.SphereGeometry(0.078, 18, 18);
    disposableGeometries.push(collarGeo, stemGeo, beadGeo);

    const beadMat = new THREE.MeshPhysicalMaterial({
      color: theme === 'light' ? accentColor : new THREE.Color('#E3D5C0'),
      roughness: 0.24,
      metalness: 0.32,
      clearcoat: 0.65,
    });
    disposableMaterials.push(beadMat);

    const upZ = new THREE.Vector3(0, 0, 1);
    const upY = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < spec.collarCount; i++) {
      const u = spec.closed
        ? i / spec.collarCount
        : (i + 0.55) / (spec.collarCount + 0.1);
      const pos = spec.curve.getPointAt(u);
      const tangent = spec.curve.getTangentAt(u).normalize();

      const ring = new THREE.Mesh(collarGeo, brassMat);
      ring.position.copy(pos);
      ring.quaternion.setFromUnitVectors(upZ, tangent);
      ring.renderOrder = 3;
      sculptureGroup.add(ring);

      if (i % 2 === 0 && spec.collarCount <= 12) {
        const normal = new THREE.Vector3(-tangent.z, 0.22, tangent.x).normalize();
        const stemLen = 0.36 + (i % 3) * 0.07;
        const stem = new THREE.Mesh(stemGeo, brassMat);
        stem.scale.set(1, stemLen, 1);
        stem.position.copy(pos.clone().addScaledVector(normal, stemLen * 0.5 + spec.tubeRadius * 0.72));
        stem.quaternion.setFromUnitVectors(upY, normal);
        sculptureGroup.add(stem);

        const bead = new THREE.Mesh(beadGeo, beadMat);
        bead.position.copy(pos.clone().addScaledVector(normal, stemLen + spec.tubeRadius * 0.78));
        sculptureGroup.add(bead);
      }
    }

    // Soft mineral contact shadow disc on light paper backdrop
    let shadowTex: THREE.CanvasTexture | null = null;
    if (theme === 'light') {
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const ctx = shadowCanvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 118);
        grad.addColorStop(0, 'rgba(17, 28, 37, 0.14)');
        grad.addColorStop(0.55, 'rgba(17, 28, 37, 0.05)');
        grad.addColorStop(1, 'rgba(17, 28, 37, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
      }
      shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowGeo = new THREE.PlaneGeometry(4.6, 2.2);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      disposableGeometries.push(shadowGeo);
      disposableMaterials.push(shadowMat);
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = motif === 'linear_chain' ? -1.85 : -2.36;
      scene.add(shadowMesh);
    }

    // Restrained on-demand rendering: settles gently toward pointer tilt, then rests completely
    let targetRotX = spec.baseRotX;
    let targetRotY = baseRotY;
    let isVisible = true;

    const drawNow = () => {
      if (disposed || !renderer || !isVisible) return;
      renderer.render(scene, camera);
    };

    const tick = () => {
      rafId = null;
      if (disposed || !renderer || !isVisible) return;

      const dx = targetRotX - sculptureGroup.rotation.x;
      const dy = targetRotY - sculptureGroup.rotation.y;
      const damping = isSoftwareGl ? 0.24 : 0.11;

      sculptureGroup.rotation.x += dx * damping;
      sculptureGroup.rotation.y += dy * damping;
      drawNow();

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        rafId = requestAnimationFrame(tick);
      } else {
        sculptureGroup.rotation.x = targetRotX;
        sculptureGroup.rotation.y = targetRotY;
        drawNow();
      }
    };

    const scheduleRender = () => {
      if (disposed || !isVisible) return;
      if (prefersReduced) {
        sculptureGroup.rotation.x = spec.baseRotX;
        sculptureGroup.rotation.y = baseRotY;
        drawNow();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Subtle composed initial settle (no endless spinning)
    if (!prefersReduced) {
      sculptureGroup.rotation.y = baseRotY - 0.12;
      scheduleRender();
    } else {
      drawNow();
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || prefersReduced) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetRotY = baseRotY + nx * 0.3;
      targetRotX = spec.baseRotX + ny * 0.16;
      scheduleRender();
    };

    const onPointerLeave = () => {
      if (!interactive || prefersReduced) return;
      targetRotX = spec.baseRotX;
      targetRotY = baseRotY;
      scheduleRender();
    };

    if (interactive) {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !renderer) return;
      const w = Math.max(container.clientWidth, 160);
      const h = Math.max(container.clientHeight, 160);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      drawNow();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) drawNow();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (interactive) {
        container.removeEventListener('pointermove', onPointerMove);
        container.removeEventListener('pointerleave', onPointerLeave);
      }
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);

      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      shadowTex?.dispose();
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
