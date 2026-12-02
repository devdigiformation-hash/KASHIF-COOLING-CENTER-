"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function CoolingParticles3D({
  className = "",
  density = 90,
}: {
  className?: string;
  density?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
      0.1,
      100
    );
    camera.position.z = 14;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const count = window.innerWidth < 768 ? Math.floor(density * 0.55) : density;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colorCyan = new THREE.Color("#64D9FF");
    const colorBlue = new THREE.Color("#009DFF");
    const colorSilver = new THREE.Color("#F5FAFF");

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      const pick = i % 3 === 0 ? colorCyan : i % 3 === 1 ? colorBlue : colorSilver;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Subtle 3D crystalline wireframe icosahedron accent
    const crystalGeo = new THREE.IcosahedronGeometry(2.6, 0);
    const crystalMat = new THREE.MeshBasicMaterial({
      color: 0x64d9ff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.set(5.2, 0.6, -2.5);
    scene.add(crystal);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(host);

    const onResize = () => {
      if (!host || !renderer) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden || !renderer) return;

      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.045 + pointerX * 0.35;
      points.rotation.x = Math.sin(t * 0.12) * 0.08 - pointerY * 0.25;
      crystal.rotation.x = t * 0.14;
      crystal.rotation.y = t * 0.2;
      crystal.position.y = 0.6 + Math.sin(t * 0.7) * 0.35;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      crystalGeo.dispose();
      crystalMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [density]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
