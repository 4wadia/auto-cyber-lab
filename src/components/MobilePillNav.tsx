import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ViewId } from "../views/OverviewView";

const MOBILE_TABS: Array<{ id: ViewId; label: string }> = [
  { id: "dashboard", label: "Home" },
  { id: "hil-lab", label: "Lab" },
  { id: "library", label: "Read" },
  { id: "practice", label: "Quiz" },
  { id: "portfolio", label: "Me" },
];

const MAX_IDX = MOBILE_TABS.length - 1;
const DRAG_THRESHOLD_PX = 8;

/** Apple rubber-band resistance past capsule edges. */
function rubberband(overshoot: number, dim: number, c = 0.55): number {
  return (overshoot * dim * c) / (dim + c * Math.abs(overshoot));
}

/** Apple exponential-decay momentum projection (WWDC 2018 Designing Fluid Interfaces). */
function project(velocityPxPerSec: number, decel = 0.99): number {
  return ((velocityPxPerSec / 1000) * decel) / (1 - decel);
}

interface MobilePillNavProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
}

/**
 * Floating Liquid Glass pill slider for mobile navigation.
 * Track phase writes transform directly (zero React re-renders per frame) with
 * rubber-band edges, 8px tap hysteresis, and velocity-projected flick snapping.
 */
export function MobilePillNav({ activeView, onNavigate }: MobilePillNavProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const springRef = useRef<{ raf: number; x: number; v: number }>({ raf: 0, x: 0, v: 0 });
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    grabOffsetPct: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    hoverIdx: -1,
  });
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragHoverIdx, setDragHoverIdx] = useState<number | null>(null);

  const activeIdx = MOBILE_TABS.findIndex((t) => t.id === activeView);
  const hasActive = activeIdx >= 0;
  const didMountRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);

  function clearSuppressTimer() {
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
      suppressTimerRef.current = null;
    }
  }

  function metrics() {
    const rect = trackRef.current?.getBoundingClientRect();
    const innerW = Math.max((rect?.width ?? 320) - 8, 1);
    const left = (rect?.left ?? 0) + 4;
    const tabW = innerW / MOBILE_TABS.length;
    return { left, tabW };
  }

  function applyThumbPct(pct: number) {
    springRef.current.x = pct;
    if (thumbRef.current) {
      thumbRef.current.style.transform = `translateX(${pct}%)`;
    }
  }

  function stopSpring() {
    if (springRef.current.raf) {
      window.cancelAnimationFrame(springRef.current.raf);
      springRef.current.raf = 0;
    }
  }

  function springToPct(targetPct: number, velPctPerSec = 0, damping = 1.0, response = 0.28) {
    stopSpring();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      springRef.current.v = 0;
      applyThumbPct(targetPct);
      return;
    }
    const omega = (2 * Math.PI) / response;
    const stiffness = omega * omega;
    const c = 2 * damping * omega;
    springRef.current.v = Math.max(-2800, Math.min(2800, velPctPerSec));
    let lastT = performance.now();
    function step(now: number) {
      const dt = Math.min((now - lastT) / 1000, 0.032);
      lastT = now;
      const s = springRef.current;
      const disp = s.x - targetPct;
      s.v += (-stiffness * disp - c * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x - targetPct) < 0.25 && Math.abs(s.v) < 2) {
        s.v = 0;
        s.raf = 0;
        applyThumbPct(targetPct);
        return;
      }
      if (thumbRef.current) thumbRef.current.style.transform = `translateX(${s.x}%)`;
      s.raf = window.requestAnimationFrame(step);
    }
    springRef.current.raf = window.requestAnimationFrame(step);
  }

  function pctFromPointer(clientX: number, grabOffsetPct: number): { pct: number; idx: number } {
    const { left, tabW } = metrics();
    const rawIdx = (clientX - left) / tabW - 0.5 - grabOffsetPct / 100;
    let clampedPct = rawIdx * 100;
    if (rawIdx < 0) {
      clampedPct = (rubberband(rawIdx * tabW, tabW) / tabW) * 100;
    } else if (rawIdx > MAX_IDX) {
      clampedPct = (MAX_IDX + rubberband((rawIdx - MAX_IDX) * tabW, tabW) / tabW) * 100;
    }
    const idx = Math.max(0, Math.min(MAX_IDX, Math.round(rawIdx)));
    return { pct: clampedPct, idx };
  }

  // Snap immediately on first mount; spring smoothly on subsequent view changes
  useEffect(() => {
    const targetPct = Math.max(0, activeIdx) * 100;
    if (!didMountRef.current) {
      didMountRef.current = true;
      applyThumbPct(targetPct);
      return;
    }
    if (!dragRef.current.active) {
      springToPct(targetPct, 0, 1.0, 0.28);
    }
  }, [activeIdx]);

  useEffect(() => {
    return () => {
      stopSpring();
      clearSuppressTimer();
    };
  }, []);

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    // Ignore secondary touches mid-drag so switching fingers never makes the thumb jump
    if (dragRef.current.active) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    clearSuppressTimer();
    suppressClickRef.current = false;
    stopSpring();
    const { left, tabW } = metrics();
    const pointerTab = Math.max(0, Math.min(MAX_IDX, Math.floor((e.clientX - left) / tabW)));
    let livePct = pointerTab * 100;
    let grabOffsetPct = 0;
    if (hasActive) {
      const transform = thumbRef.current ? getComputedStyle(thumbRef.current).transform : "none";
      const livePx = transform && transform !== "none" ? new DOMMatrix(transform).m41 : 0;
      livePct = (livePx / tabW) * 100;
      const pointerPct = ((e.clientX - left) / tabW - 0.5) * 100;
      grabOffsetPct = Math.max(-50, Math.min(50, pointerPct - livePct));
    } else {
      applyThumbPct(livePct);
    }
    springRef.current.x = livePct;
    const now = performance.now();
    dragRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      grabOffsetPct,
      lastX: e.clientX,
      lastT: now,
      velocity: 0,
      hoverIdx: hasActive ? activeIdx : pointerTab,
    };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.startX) < DRAG_THRESHOLD_PX) return;

    if (!d.moved) {
      d.moved = true;
      try {
        trackRef.current?.setPointerCapture(d.pointerId);
      } catch {}
      setIsDragging(true);
    }

    const now = performance.now();
    const elapsed = now - d.lastT;
    const dt = Math.max(elapsed, 8);
    if (e.clientX !== d.lastX) {
      const instant = ((e.clientX - d.lastX) / dt) * 1000;
      const reversed = d.velocity !== 0 && Math.sign(instant) !== Math.sign(d.velocity);
      d.velocity = elapsed > 40 || reversed ? instant : instant * 0.65 + d.velocity * 0.35;
      d.lastX = e.clientX;
      d.lastT = now;
    }

    const { pct, idx } = pctFromPointer(e.clientX, d.grabOffsetPct);
    applyThumbPct(pct);
    if (idx !== d.hoverIdx) {
      d.hoverIdx = idx;
      setDragHoverIdx(idx);
    }
  }

  function finishDrag(pointerId: number, clientX: number, cancelled: boolean) {
    const d = dragRef.current;
    if (!d.active || pointerId !== d.pointerId) return;
    const wasMoved = d.moved;
    const startX = d.startX;
    const grabOffsetPct = d.grabOffsetPct;
    const rested = performance.now() - d.lastT > 50;
    const velocity = cancelled || rested ? 0 : d.velocity;
    d.active = false;
    d.moved = false;
    d.pointerId = -1;
    setIsDragging(false);
    setDragHoverIdx(null);

    if (cancelled || !wasMoved) {
      springToPct(Math.max(0, activeIdx) * 100, 0, 1.0, 0.28);
      return;
    }

    // Suppress only the immediate synthetic click after drag; never swallow a later tap
    suppressClickRef.current = true;
    clearSuppressTimer();
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 80);

    const { left, tabW } = metrics();
    const offset = clientX - startX;
    const flickedBack =
      velocity !== 0 &&
      offset !== 0 &&
      Math.sign(velocity) === -Math.sign(offset) &&
      Math.abs(velocity) > 110;
    const projectedX = flickedBack
      ? startX - left
      : clientX - left - (grabOffsetPct / 100) * tabW + project(velocity, 0.99) * 0.35;
    const nextIdx = Math.max(0, Math.min(MAX_IDX, Math.floor(projectedX / tabW)));
    const velPct = (velocity / tabW) * 100;
    springToPct(nextIdx * 100, velPct, Math.abs(velocity) > 120 ? 0.85 : 1.0, 0.3);

    if (MOBILE_TABS[nextIdx].id !== activeView) {
      if (navigator.vibrate) {
        try {
          navigator.vibrate(7);
        } catch {}
      }
      onNavigate(MOBILE_TABS[nextIdx].id);
    }
  }

  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        position: "fixed",
        left: "50%",
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        transform: "translateX(-50%)",
        zIndex: 50,
        width: "min(calc(100% - 24px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)), 400px)",
      }}
    >
      <div
        ref={trackRef}
        className="acl-pill-nav"
        data-dragging={isDragging ? "true" : "false"}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e.pointerId, e.clientX, false)}
        onPointerCancel={(e) => finishDrag(e.pointerId, e.clientX, true)}
        onLostPointerCapture={(e) => finishDrag(e.pointerId, e.clientX, true)}
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: `repeat(${MOBILE_TABS.length}, minmax(0, 1fr))`,
          padding: 4,
          borderRadius: "var(--radius-full, 999px)",
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        <span
          ref={thumbRef}
          aria-hidden="true"
          className="acl-pill-thumb"
          data-dragging={isDragging ? "true" : "false"}
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 4,
            width: `calc((100% - 8px) / ${MOBILE_TABS.length})`,
            borderRadius: "var(--radius-full, 999px)",
            background: "var(--color-accent)",
            opacity: hasActive || isDragging ? 1 : 0,
            transform: `translateX(${Math.max(0, activeIdx) * 100}%)`,
            pointerEvents: "none",
          }}
        />
        {MOBILE_TABS.map((tab, i) => {
          const isCurrent = tab.id === activeView;
          const isLit = isDragging ? dragHoverIdx === i : isCurrent;
          return (
            <button
              key={tab.id}
              type="button"
              className="acl-pill-btn"
              data-lit={isLit ? "true" : "false"}
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  clearSuppressTimer();
                  return;
                }
                if (tab.id !== activeView) {
                  if (navigator.vibrate) {
                    try {
                      navigator.vibrate(7);
                    } catch {}
                  }
                  onNavigate(tab.id);
                }
              }}
              style={{
                position: "relative",
                zIndex: 1,
                minHeight: 44,
                padding: 0,
                border: 0,
                borderRadius: "var(--radius-full, 999px)",
                fontFamily: "inherit",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
