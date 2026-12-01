"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState } from "react";

/** three + drei ถูกแยกเป็น chunk ของตัวเอง และโหลดเฉพาะฝั่ง client */
const CosmicCanvas = dynamic(
  () =>
    import("@/components/three/cosmic-background").then(
      (module) => module.CosmicBackground,
    ),
  { ssr: false, loading: () => null },
);

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number },
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

type CosmicBackgroundLayerProps = {
  className?: string;
};

/**
 * CosmicBackgroundLayer — ตัวห่อแบบ lazy สำหรับวางเป็น background layer
 * ---------------------------------------------------------------------------
 * 1) ยังไม่โหลด three จนกว่าเบราว์เซอร์ว่าง (`requestIdleCallback`, fallback 900ms)
 *    → ไม่แย่ง bandwidth กับการ paint/LCP ของ hero
 * 2) หยุด render (`frameloop="demand"`) เมื่อเลื่อนออกจาก viewport
 * 3) ถ้าเครื่องไม่รองรับ WebGL → Canvas `fallback` เป็น null, CSS star field เดิมยังอยู่
 */
export function CosmicBackgroundLayer({
  className = "",
}: CosmicBackgroundLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const idleWindow = window as IdleWindow;

    if (typeof idleWindow.requestIdleCallback === "function") {
      const handle = idleWindow.requestIdleCallback(() => setMounted(true), {
        timeout: 2500,
      });
      return () => idleWindow.cancelIdleCallback?.(handle);
    }

    const timer = window.setTimeout(() => setMounted(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} aria-hidden className={className}>
      {mounted ? (
        <Suspense fallback={null}>
          <CosmicCanvas paused={!visible} />
        </Suspense>
      ) : null}
    </div>
  );
}
