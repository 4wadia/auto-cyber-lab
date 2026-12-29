import { useRef, useState, type PointerEvent } from "react";
import type { ViewId } from "../views/OverviewView";

const MOBILE_TABS: Array<{ id: ViewId; label: string }> = [
  { id: "dashboard", label: "Home" },
  { id: "library", label: "Learn" },
  { id: "uds-lab", label: "UDS" },
  { id: "tara-lab", label: "TARA" },
  { id: "practice", label: "Quiz" },
];

interface MobilePillNavProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
}

/**
 * Fixed floating glass pill slider for mobile navigation.
 * Supports both tap and 1:1 horizontal drag/swipe to glide between pages.
 */
export function MobilePillNav({ activeView, onNavigate }: MobilePillNavProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragPct, setDragPct] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const activeIdx = MOBILE_TABS.findIndex((t) => t.id === activeView);
  const hasActive = activeIdx >= 0;

  function indexFromClientX(clientX: number): number {
    const el = trackRef.current;
    if (!el) return activeIdx >= 0 ? activeIdx : 0;
    const rect = el.getBoundingClientRect();
    const innerWidth = Math.max(rect.width - 8, 1);
    const rel = Math.max(0, Math.min(1, (clientX - (rect.left + 4)) / innerWidth));
    return Math.min(MOBILE_TABS.length - 1, Math.floor(rel * MOBILE_TABS.length));
  }

  function pctFromClientX(clientX: number): number {
    const el = trackRef.current;
    if (!el) return Math.max(0, activeIdx) * 100;
    const rect = el.getBoundingClientRect();
    const tabW = Math.max((rect.width - 8) / MOBILE_TABS.length, 1);
    const raw = ((clientX - (rect.left + 4)) / tabW - 0.5) * 100;
    return Math.max(0, Math.min((MOBILE_TABS.length - 1) * 100, raw));
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragPct(pctFromClientX(e.clientX));
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setDragPct(pctFromClientX(e.clientX));
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const nextIdx = indexFromClientX(e.clientX);
    setIsDragging(false);
    setDragPct(null);
    if (MOBILE_TABS[nextIdx].id !== activeView) {
      if (navigator.vibrate) {
        try {
          navigator.vibrate(7);
        } catch {}
      }
      onNavigate(MOBILE_TABS[nextIdx].id);
    }
  }

  const thumbX = dragPct !== null ? dragPct : Math.max(0, activeIdx) * 100;

  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        position: "fixed",
        left: "50%",
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        transform: "translateX(-50%)",
        zIndex: 50,
        width: "min(calc(100% - 24px), 400px)",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          setIsDragging(false);
          setDragPct(null);
        }}
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: `repeat(${MOBILE_TABS.length}, minmax(0, 1fr))`,
          padding: 4,
          borderRadius: "var(--radius-full, 999px)",
          background: "color-mix(in srgb, var(--color-background-card) 82%, transparent)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          border: "1px solid var(--color-border)",
          boxShadow: "0 8px 28px rgba(0, 0, 0, 0.16)",
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        {/* Sliding pill thumb */}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 4,
            width: `calc((100% - 8px) / ${MOBILE_TABS.length})`,
            borderRadius: "var(--radius-full, 999px)",
            background: "var(--color-accent)",
            opacity: hasActive || isDragging ? 1 : 0,
            transform: `translateX(${thumbX}%)`,
            transition: isDragging
              ? "none"
              : "transform 280ms cubic-bezier(0.25, 0.9, 0.3, 1), opacity 180ms ease",
            pointerEvents: "none",
          }}
        />
        {MOBILE_TABS.map((tab, i) => {
          const isCurrent = tab.id === activeView;
          const isHoveredDrag = isDragging && Math.round((dragPct ?? 0) / 100) === i;
          const isLit = isDragging ? isHoveredDrag : isCurrent;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => onNavigate(tab.id)}
              style={{
                position: "relative",
                zIndex: 1,
                minHeight: 44,
                padding: 0,
                border: 0,
                borderRadius: "var(--radius-full, 999px)",
                background: "transparent",
                color: isLit ? "var(--color-on-accent)" : "var(--color-text-secondary)",
                font: "inherit",
                fontSize: 13,
                fontWeight: isLit ? 600 : 500,
                cursor: "pointer",
                outline: "none",
                transition: "color 180ms ease",
                WebkitTapHighlightColor: "transparent",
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
