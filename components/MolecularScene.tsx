'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Compound } from '@/lib/domain/types';

interface MolecularSceneProps {
  motif?: Compound['visualMotif'];
  accentHex?: string;
  residueCount?: number;
  className?: string;
  interactive?: boolean;
  label?: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildBackbonePoints(
  motif: Compound['visualMotif'],
  residueCount: number
): THREE.Vector3[] {
  const n = Math.max(10, Math.min(44, residueCount || 20));
  const pts: THREE.Vector3[] = [];

  if (motif === 'cyclic_ring') {
    const ringCount = Math.max(12, Math.min(20, n));
    for (let i = 0; i <= ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const r = 2.0 + Math.sin(a * 3) * 0.28;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 2) * 0.45, Math.sin(a) * r));
    }
    return pts;
  }

  if (motif === 'copper_chelate') {
    const arms = 18;
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * Math.PI * 2.15;
      const r = 1.65 + Math.sin(a * 3) * 0.45;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.cos(a * 2) * 0.72, Math.sin(a) * r));
    }
    return pts;
  }

  if (motif === 'beta_loop') {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const u = (t - 0.5) * 2;
      pts.push(
        new THREE.Vector3(
          Math.sin(u * Math.PI * 1.45) * 2.4,
          Math.cos(u * Math.PI * 2.1) * 1.25 - 0.1,
          Math.sin(u * Math.PI * 2.8) * 1.1
        )
      );
    }
    return pts;
  }

  if (motif === 'linear_chain') {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      pts.push(
        new THREE.Vector3(
          (t - 0.5) * 6.0,
          Math.sin(t * Math.PI * 3.1) * 1.05 + Math.cos(t * 7) * 0.18,
          Math.cos(t * Math.PI * 2.4) * 1.0
        )
      );
    }
    return pts;
  }

  // 'helix' or 'lipidated_helix'
  const turns = motif === 'lipidated_helix' ? 4.2 : 3.4;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const angle = t * Math.PI * 2 * turns;
    const r = 1.35 + Math.sin(t * Math.PI) * 0.35;
    pts.push(
      new THREE.Vector3(
        (t - 0.5) * 5.8,
        Math.sin(angle) * r,
        Math.cos(angle) * r
      )
    );
  }
  return pts;
}

export function MolecularScene({
  motif = 'helix',
  accentHex = '#4ec3c7',
  residueCount = 24,
  className = '',
  interactive = true,
  label = 'Interactive 3D peptide molecular conformation',
}: MolecularSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement('canvas');
      const testCtx =
        testCanvas.getContext('webgl2') ?? testCanvas.getContext('webgl');
      if (!testCtx) {
        queueMicrotask(() => setFallbackMode(true));
        return;
      }
      testCtx.getExtension('WEBGL_lose_context')?.loseContext();

      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );

      const width = container.clientWidth || 640;
      const height = container.clientHeight || 480;
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x08101c, 0.048);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
      camera.position.set(0, 0.35, 10.6);

      // Studio lighting rig: warm key + cool hemisphere fill + cyan rim
      const hemi = new THREE.HemisphereLight(0xaadfff, 0x0b1220, 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
      keyLight.position.set(6, 7, 8);
      scene.add(keyLight);

      const rimColor = new THREE.Color(accentHex);
      const rimLight = new THREE.DirectionalLight(rimColor, 1.9);
      rimLight.position.set(-7, -2, -5);
      scene.add(rimLight);

      const group = new THREE.Group();
      scene.add(group);

      const points = buildBackbonePoints(motif, residueCount);
      const closed = motif === 'cyclic_ring';
      const curve = new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.5);

      // Primary backbone ribbon tube — satin quartz-platinum
      const tubeGeo = new THREE.TubeGeometry(curve, 110, 0.095, 16, closed);
      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: 0xe9e6df,
        metalness: 0.62,
        roughness: 0.24,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      });
      group.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Secondary accent helical strand
      const offsetPts = points.map(
        (p, idx) =>
          new THREE.Vector3(
            p.x,
            p.y + Math.sin(idx * 0.8) * 0.22,
            p.z + Math.cos(idx * 0.8) * 0.22
          )
      );
      const wireCurve = new THREE.CatmullRomCurve3(offsetPts, closed);
      const wireGeo = new THREE.TubeGeometry(wireCurve, 90, 0.025, 8, closed);
      const wireMat = new THREE.MeshStandardMaterial({
        color: rimColor,
        emissive: rimColor,
        emissiveIntensity: 0.26,
        metalness: 0.35,
        roughness: 0.3,
      });
      group.add(new THREE.Mesh(wireGeo, wireMat));

      // Alpha-carbon & side-chain node spheres (InstancedMesh for crisp performance)
      const atomCount = points.length;
      const nodeGeo = new THREE.SphereGeometry(0.18, 20, 20);
      const nodeMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6f6fa,
        metalness: 0.15,
        roughness: 0.18,
        clearcoat: 1.0,
        transmission: isSoftwareGl ? 0 : 0.35,
        transparent: isSoftwareGl,
        opacity: isSoftwareGl ? 0.85 : 1,
      });
      const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, atomCount);

      const dummy = new THREE.Object3D();
      const sideColor = new THREE.Color();
      const sideGeos: THREE.BufferGeometry[] = [];

      for (let i = 0; i < atomCount; i++) {
        const pt = points[i];
        const scale = 0.85 + (i % 3) * 0.18;
        dummy.position.copy(pt);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, dummy.matrix);

        if (i % 4 === 0) {
          sideColor.set(accentHex);
        } else if (i % 3 === 0) {
          sideColor.set('#cbd5e1');
        } else {
          sideColor.set('#e2f1f8');
        }
        nodeInstances.setColorAt(i, sideColor);

        // Side-chain stubs for structural richness
        if (i % 2 === 0) {
          const dir = new THREE.Vector3(
            Math.sin(i * 1.9),
            Math.cos(i * 1.3),
            Math.sin(i * 2.4)
          ).normalize();
          const tip = pt.clone().addScaledVector(dir, 0.52);
          const stubCurve = new THREE.LineCurve3(pt, tip);
          const stubGeo = new THREE.TubeGeometry(stubCurve, 1, 0.032, 6, false);
          sideGeos.push(stubGeo);
          const stubMesh = new THREE.Mesh(stubGeo, tubeMat);
          group.add(stubMesh);

          const capGeo = new THREE.SphereGeometry(0.11, 12, 12);
          sideGeos.push(capGeo);
          const capMesh = new THREE.Mesh(
            capGeo,
            i % 4 === 0 ? wireMat : tubeMat
          );
          capMesh.position.copy(tip);
          group.add(capMesh);
        }
      }
      nodeInstances.instanceMatrix.needsUpdate = true;
      if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
      nodeInstances.computeBoundingSphere();
      group.add(nodeInstances);

      // Central Cu2+ ion for GHK-Cu or lipid tail for Retatrutide/Cagrilintide
      if (motif === 'copper_chelate') {
        const ionGeo = new THREE.IcosahedronGeometry(0.46, 2);
        const ionMat = new THREE.MeshPhysicalMaterial({
          color: 0x0ea5b7,
          metalness: 0.9,
          roughness: 0.14,
          emissive: 0x0891b2,
          emissiveIntensity: 0.25,
        });
        group.add(new THREE.Mesh(ionGeo, ionMat));
        sideGeos.push(ionGeo);
      }

      if (motif === 'lipidated_helix') {
        const tailPts: THREE.Vector3[] = [];
        const anchor = points[Math.floor(points.length * 0.45)];
        for (let i = 0; i < 14; i++) {
          tailPts.push(
            new THREE.Vector3(
              anchor.x + i * 0.14,
              anchor.y - 0.5 - i * 0.2,
              anchor.z + Math.sin(i * 0.8) * 0.22
            )
          );
        }
        const tailCurve = new THREE.CatmullRomCurve3(tailPts);
        const tailGeo = new THREE.TubeGeometry(tailCurve, 40, 0.055, 10, false);
        sideGeos.push(tailGeo);
        group.add(new THREE.Mesh(tailGeo, wireMat));
      }

      // Subtle atmospheric molecular field particles
      const pCount = 120;
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const r = 4.2 + ((i * 73) % 100) / 14;
        const theta = i * 2.39996;
        const phi = Math.acos(1 - (2 * (i + 0.5)) / pCount);
        pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
        pPos[i * 3 + 2] = r * Math.cos(phi);
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: rimColor,
        size: 0.045,
        transparent: true,
        opacity: 0.45,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      group.rotation.set(0.24, -0.35, -0.08);

      let frameId = 0;
      let disposed = false;
      let targetRotX = 0.24;
      let targetRotY = -0.35;
      let isDragging = false;
      let lastX = 0;
      let lastY = 0;
      let prevTime = performance.now();

      const onPointerDown = (e: PointerEvent) => {
        if (!interactive) return;
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (!interactive || !isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        targetRotY += dx * 0.008;
        targetRotX = Math.max(-1.0, Math.min(1.0, targetRotX + dy * 0.006));
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onPointerUp = () => {
        isDragging = false;
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      const handleResize = () => {
        if (disposed || !container) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 480;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (prefersReduced || isSoftwareGl) {
          renderer.render(scene, camera);
        }
      };
      window.addEventListener('resize', handleResize);

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl.fenceSync) {
          frameId = window.setTimeout(cb, 120);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 90);
          }
        };
        frameId = window.setTimeout(poll, 8);
      };

      const renderFrame = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.1, (now - prevTime) / 1000);
        prevTime = now;

        if (!prefersReduced && !isDragging) {
          targetRotY += dt * 0.18;
        }
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 4.5, dt);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 4.5, dt);
        particles.rotation.y -= dt * 0.035;

        renderer.render(scene, camera);

        if (prefersReduced) return;
        if (isSoftwareGl) {
          afterDraw(() => renderFrame(performance.now()));
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      };

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      renderFrame(performance.now());

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('resize', handleResize);
        tubeGeo.dispose();
        wireGeo.dispose();
        nodeGeo.dispose();
        pGeo.dispose();
        sideGeos.forEach((g) => g.dispose());
        tubeMat.dispose();
        wireMat.dispose();
        nodeMat.dispose();
        pMat.dispose();
        envTex.dispose();
        renderer.dispose();
      };
    } catch {
      queueMicrotask(() => setFallbackMode(true));
    }
  }, [motif, accentHex, residueCount, interactive]);

  if (fallbackMode) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#08101c] overflow-hidden ${className}`}
        role="img"
        aria-label={label}
        data-testid="molecular-scene-fallback"
      >
        <Image
          src="/images/peptide-helix-macro.jpg"
          alt={label}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          referrerPolicy="no-referrer"
          className="object-cover opacity-85"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={label}
      data-testid="molecular-scene-canvas"
      className={`relative h-full w-full cursor-grab active:cursor-grabbing ${className}`}
    />
  );
}
