"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface AutoPlayVideoSectionProps {
  videoSrc: string;
  posterSrc: string;
  alt: string;
  priorityLoad?: boolean;
  className?: string;
  objectPosition?: "center" | "top";
}

/**
 * Visibility-controlled native HTML5 video player.
 * - Starts automatically from 0s when entering the viewport (>= 30% visible).
 * - Plays at natural speed independently of page scrolling.
 * - Holds the final frame when playback reaches the end while still visible.
 * - Pauses and resets to 0s when leaving the viewport (< 8% visible), ready to replay on return.
 */
export function AutoPlayVideoSection({
  videoSrc,
  posterSrc,
  alt,
  priorityLoad = false,
  className = "",
  objectPosition = "center",
}: AutoPlayVideoSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isActiveRef = useRef(false);
  const hasEndedRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [manualPlaying, setManualPlaying] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion || videoError) return;
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const tryPlayFromStart = () => {
      hasEndedRef.current = false;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is ready
      }
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Browser blocked autoplay; poster remains cleanly visible
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const ratio = entry.intersectionRatio;
        const visible = entry.isIntersecting;

        // Hysteresis: enter at >= 0.30, exit at < 0.08
        if (!isActiveRef.current && visible && ratio >= 0.3) {
          isActiveRef.current = true;
          tryPlayFromStart();
        } else if (isActiveRef.current && (!visible || ratio < 0.08)) {
          isActiveRef.current = false;
          hasEndedRef.current = false;
          video.pause();
          try {
            video.currentTime = 0;
          } catch {
            // Ignore seek errors
          }
        }
      },
      { threshold: [0, 0.08, 0.3, 0.5] }
    );

    observer.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isActiveRef.current && !hasEndedRef.current) {
          video.pause();
        }
      } else if (isActiveRef.current && !hasEndedRef.current) {
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      video.pause();
    };
  }, [reducedMotion, videoError]);

  const handleEnded = () => {
    hasEndedRef.current = true;
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setManualPlaying(true);
    hasEndedRef.current = false;
    try {
      video.currentTime = 0;
    } catch {
      // ignore
    }
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#07142B] ${className}`}
    >
      {videoError ? (
        <img
          src={posterSrc}
          alt={alt}
          className={`h-full w-full object-cover ${
            objectPosition === "top" ? "object-top" : "object-center"
          }`}
        />
      ) : (
        <>
          <video
            ref={videoRef}
            muted
            playsInline
            preload={priorityLoad ? "auto" : "metadata"}
            poster={posterSrc}
            aria-label={alt}
            onEnded={handleEnded}
            onError={() => setVideoError(true)}
            className={`h-full w-full object-cover ${
              objectPosition === "top" ? "object-top" : "object-center"
            }`}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>

          {reducedMotion && !manualPlaying && (
            <button
              type="button"
              onClick={handleManualPlay}
              aria-label={`Play video: ${alt}`}
              className="absolute bottom-4 right-4 z-10 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#64D9FF]/40 bg-[#07142B]/85 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#102D63]"
            >
              <Play className="h-4 w-4 text-[#64D9FF]" />
              Play Video
            </button>
          )}
        </>
      )}
    </div>
  );
}
