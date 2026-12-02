"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

interface ScrollFrameSequenceProps {
  sequenceDir: string;
  frameCount: number;
  posterSrc: string;
  videoSrc: string;
  alt: string;
  pin?: boolean;
  scrubDistance?: string;
  className?: string;
  objectPosition?: "center" | "top";
  onProgressChange?: (progress: number) => void;
  children?: React.ReactNode;
}

function padFrame(index: number): string {
  return String(Math.min(Math.max(index + 1, 1), 100)).padStart(3, "0");
}

export function ScrollFrameSequence({
  sequenceDir,
  frameCount,
  posterSrc,
  videoSrc,
  alt,
  pin = false,
  scrubDistance = "+=140%",
  className = "",
  objectPosition = "center",
  onProgressChange,
  children,
}: ScrollFrameSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    imagesRef.current = new Array(frameCount).fill(null);

    const drawFrame = (frameIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Find nearest loaded frame so scrubbing never flashes blank
      let img = imagesRef.current[frameIdx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < frameCount; offset++) {
          const prev = imagesRef.current[frameIdx - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = imagesRef.current[frameIdx + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const scale = Math.max(
        canvas.width / img.naturalWidth,
        canvas.height / img.naturalHeight
      );
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (canvas.width - drawW) / 2;
      const dy =
        objectPosition === "top"
          ? Math.min(0, (canvas.height - drawH) * 0.2)
          : (canvas.height - drawH) / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, dx, dy, drawW, drawH);
    };

    const loadSingle = (idx: number) => {
      if (cancelled || idx < 0 || idx >= frameCount) return;
      if (imagesRef.current[idx]) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = `${sequenceDir}/ezgif-frame-${padFrame(idx)}.jpg`;
      img.onload = () => {
        if (cancelled) return;
        if (idx === 0) {
          setCanvasReady(true);
        }
        if (Math.abs(currentFrameRef.current - idx) <= 2 || idx === 0) {
          drawFrame(currentFrameRef.current);
        }
      };
      imagesRef.current[idx] = img;
    };

    // Load frame 0 + key anchor frames immediately, then stream remaining frames
    loadSingle(0);
    [24, 49, 74, 99].forEach(loadSingle);

    let cursor = 1;
    const batchTimer = window.setInterval(() => {
      if (cancelled) {
        window.clearInterval(batchTimer);
        return;
      }
      for (let i = 0; i < 6 && cursor < frameCount; i++, cursor++) {
        loadSingle(cursor);
      }
      if (cursor >= frameCount) {
        window.clearInterval(batchTimer);
      }
    }, 60);

    const isDesktop = () => window.innerWidth >= 1024;
    const state = { frame: 0 };

    const ctx = gsap.context(() => {
      gsap.to(state, {
        frame: frameCount - 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: pin && isDesktop() ? "top top" : "top bottom",
          end: pin && isDesktop() ? scrubDistance : "bottom top",
          scrub: 0.4,
          pin: pin && isDesktop(),
          anticipatePin: pin && isDesktop() ? 1 : 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextIdx = Math.min(
              frameCount - 1,
              Math.max(0, Math.round(state.frame))
            );
            currentFrameRef.current = nextIdx;
            drawFrame(nextIdx);
            onProgressChange?.(self.progress);
          },
        },
      });
    }, containerRef);

    const handleResize = () => {
      drawFrame(currentFrameRef.current);
      ScrollTrigger.refresh();
    };
    const handleVisibility = () => {
      if (!document.hidden) {
        drawFrame(currentFrameRef.current);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(batchTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      ctx.revert();
    };
  }, [
    frameCount,
    objectPosition,
    onProgressChange,
    pin,
    reducedMotion,
    scrubDistance,
    sequenceDir,
  ]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      {/* Poster & native video fallback for reduced motion or pre-paint */}
      <img
        src={posterSrc}
        alt={alt}
        className={`absolute inset-0 h-full w-full object-cover ${
          objectPosition === "top" ? "object-top" : "object-center"
        } ${canvasReady && !reducedMotion ? "opacity-0" : "opacity-100"} transition-opacity duration-500`}
      />

      {reducedMotion ? (
        <video
          src={videoSrc}
          poster={posterSrc}
          muted
          playsInline
          controls={false}
          aria-label={alt}
          className="absolute inset-0 h-full w-full object-cover opacity-90"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={alt}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {children}
    </div>
  );
}
