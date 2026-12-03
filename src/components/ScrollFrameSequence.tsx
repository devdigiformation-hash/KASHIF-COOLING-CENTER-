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
  priorityLoad?: boolean;
  className?: string;
  objectPosition?: "center" | "top";
  progressBarRef?: React.RefObject<HTMLDivElement | null>;
  children?: React.ReactNode;
}

function padFrame(index: number): string {
  return String(Math.min(Math.max(index + 1, 1), 100)).padStart(3, "0");
}

function buildPriorityOrder(total: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  const add = (i: number) => {
    if (i >= 0 && i < total && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  // Pass 1: Coarse key frames across entire timeline (instant scrub coverage)
  for (let i = 0; i < total; i += 8) add(i);
  add(total - 1);
  // Pass 2: Medium density
  for (let i = 0; i < total; i += 4) add(i);
  // Pass 3: Even frames
  for (let i = 0; i < total; i += 2) add(i);
  // Pass 4: Remaining odd frames
  for (let i = 0; i < total; i++) add(i);
  return order;
}

export function ScrollFrameSequence({
  sequenceDir,
  frameCount,
  posterSrc,
  videoSrc,
  alt,
  pin = false,
  scrubDistance = "+=140%",
  priorityLoad = false,
  className = "",
  objectPosition = "center",
  progressBarRef,
  children,
}: ScrollFrameSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const hasPaintedRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [inViewOrNear, setInViewOrNear] = useState(priorityLoad);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (priorityLoad || inViewOrNear) return;
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInViewOrNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inViewOrNear, priorityLoad]);

  useEffect(() => {
    if (reducedMotion || !inViewOrNear) return;

    let cancelled = false;
    hasPaintedRef.current = false;
    imagesRef.current = new Array(frameCount).fill(null);

    const drawFrame = (frameIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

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
      if (rect.width < 2 || rect.height < 2) return;

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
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

      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Only hide the poster AFTER ctx.drawImage actually succeeded on non-zero canvas
      if (!hasPaintedRef.current) {
        hasPaintedRef.current = true;
        setCanvasReady(true);
      }
    };

    // Concurrency-limited progressive loader so page images & posters are never starved
    const queue = buildPriorityOrder(frameCount);
    let qIdx = 0;
    const maxConcurrent = priorityLoad ? 4 : 3;

    const loadNext = () => {
      if (cancelled || qIdx >= queue.length) return;
      const idx = queue[qIdx++];
      if (imagesRef.current[idx]) {
        loadNext();
        return;
      }
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        if (!hasPaintedRef.current || Math.abs(currentFrameRef.current - idx) <= 4) {
          drawFrame(currentFrameRef.current);
        }
        loadNext();
      };
      img.onerror = () => {
        if (!cancelled) loadNext();
      };
      img.src = `${sequenceDir}/ezgif-frame-${padFrame(idx)}.jpg`;
      imagesRef.current[idx] = img;
    };

    // Start frame 0 immediately; delay background stream slightly so critical UI assets load first
    loadNext();
    const startTimer = window.setTimeout(() => {
      if (cancelled) return;
      for (let i = 1; i < maxConcurrent; i++) {
        loadNext();
      }
    }, priorityLoad ? 250 : 120);

    const state = { frame: 0 };
    const mm = gsap.matchMedia();

    const setupTrigger = (shouldPin: boolean) => {
      gsap.to(state, {
        frame: frameCount - 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: shouldPin ? "top top" : "top 90%",
          end: shouldPin ? scrubDistance : "bottom 12%",
          scrub: 0.35,
          pin: shouldPin,
          anticipatePin: shouldPin ? 1 : 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextIdx = Math.min(
              frameCount - 1,
              Math.max(0, Math.round(state.frame))
            );
            currentFrameRef.current = nextIdx;
            drawFrame(nextIdx);
            if (progressBarRef?.current) {
              progressBarRef.current.style.width = `${Math.max(
                6,
                Math.round(self.progress * 100)
              )}%`;
            }
          },
        },
      });
    };

    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isMobile: "(max-width: 1023px)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        setupTrigger(pin && isDesktop);
      }
    );

    const ro = new ResizeObserver(() => {
      drawFrame(currentFrameRef.current);
      ScrollTrigger.refresh();
    });
    if (containerRef.current) ro.observe(containerRef.current);

    const handleVisibility = () => {
      if (!document.hidden) {
        drawFrame(currentFrameRef.current);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      mm.revert();
    };
  }, [
    frameCount,
    inViewOrNear,
    objectPosition,
    pin,
    priorityLoad,
    progressBarRef,
    reducedMotion,
    scrubDistance,
    sequenceDir,
  ]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      {/* Poster stays visible until canvas actually paints its first frame */}
      <img
        src={posterSrc}
        alt={alt}
        fetchPriority={priorityLoad ? "high" : "auto"}
        className={`absolute inset-0 h-full w-full object-cover ${
          objectPosition === "top" ? "object-top" : "object-center"
        } ${canvasReady && !reducedMotion ? "opacity-0" : "opacity-100"} transition-opacity duration-300`}
      />

      {reducedMotion ? (
        <video
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={alt}
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {children}
    </div>
  );
}
