"use client";

import Image from "next/image";
import { useRef, useCallback } from "react";

// Shown normally: the cartoon. Revealed in a circle under the cursor: the real photo.
const BASE     = "/me%20cartoon%203.webp";
const REVEAL   = "/me%203.webp";
const RADIUS   = 85; // px — size of the reveal circle

export default function ProfilePhoto({
  objectPosition = "bottom",
  priority = false,
}: {
  objectPosition?: string;
  priority?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const revealRef    = useRef<HTMLDivElement>(null);

  const setClip = useCallback((x: number, y: number, r: number, animated: boolean) => {
    const el = revealRef.current;
    if (!el) return;
    el.style.transition = animated ? "clip-path 0.35s ease" : "none";
    el.style.clipPath    = `circle(${r}px at ${x}px ${y}px)`;
  }, []);

  const onMouseEnter = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setClip(e.clientX - rect.left, e.clientY - rect.top, RADIUS, true);
  }, [setClip]);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setClip(e.clientX - rect.left, e.clientY - rect.top, RADIUS, false);
  }, [setClip]);

  const onMouseLeave = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    // collapse back to cursor position so it shrinks in place
    setClip(e.clientX - rect.left, e.clientY - rect.top, 0, true);
  }, [setClip]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      onMouseEnter={onMouseEnter}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {/* Base image — always visible underneath */}
      <Image
        src={BASE}
        alt="Muhammed Rinshad"
        fill
        className="object-contain"
        style={{ objectPosition }}
        priority={priority}
      />

      {/* Reveal image — clipped to a circle that follows the cursor */}
      <div
        ref={revealRef}
        className="absolute inset-0"
        style={{ clipPath: "circle(0px at 50% 50%)" }}
      >
        <Image
          src={REVEAL}
          alt=""
          fill
          className="object-contain"
          style={{ objectPosition }}
          priority={priority}
        />
      </div>
    </div>
  );
}
