import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { ECU_LAYERS, mountHairlineEcu, type MountedEcu } from "../hairline/ecuStack";

const STAGE_STYLE: CSSProperties & Record<string, string> = {
  width: "100%",
  maxWidth: "460px",
  aspectRatio: "5 / 4",
  touchAction: "pan-y",
  cursor: "crosshair",
  borderRadius: "var(--radius-element)",
  "--hairline-plate": "var(--color-background-surface)",
  "--hairline-hi": "var(--color-text-accent)",
  "--hairline-edge": "var(--color-text-primary)",
  "--hairline-mid": "var(--color-border-emphasized)",
  "--hairline-lo": "var(--color-border-control)",
  "--hairline-stroke": "1.25",
};

interface EcuDiagramProps {
  themeMode: "system" | "light" | "dark";
  isFault?: boolean;
  inCard?: boolean;
  caption?: string;
}

export function EcuDiagram({ themeMode, isFault = false, inCard = false, caption = "FIG. 01" }: EcuDiagramProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const ecuRef = useRef<MountedEcu | null>(null);
  const keyIdxRef = useRef(-1);
  const didReadoutRef = useRef(false);
  const [label, setLabel] = useState("Inspect the HIL stack");
  const [spec, setSpec] = useState("HIL / VEOS / ISO 14229");
  const [isTouring, setIsTouring] = useState(false);

  const stageStyle = {
    ...STAGE_STYLE,
    "--hairline-plate": inCard ? "var(--color-background-card)" : "var(--color-background-surface)",
    "--hairline-hi": isFault ? "var(--color-accent)" : "var(--color-success)",
  } as CSSProperties;

  useEffect(() => {
    if (!didReadoutRef.current) {
      didReadoutRef.current = true;
      return;
    }
    const el = readoutRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = el.animate([{ opacity: 0.35 }, { opacity: 1 }], {
      duration: 150,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    });
    return () => anim.cancel();
  }, [label, spec, isFault]);

  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;

    let disposed = false;
    function init() {
      if (disposed || !stage || !svg || !window.HL) return;
      ecuRef.current?.destroy();
      ecuRef.current = mountHairlineEcu(stage, svg, (nextLabel, nextSpec) => {
        setLabel(nextLabel);
        setSpec(nextSpec);
      });
    }

    init();
    if (!window.HL) {
      const timer = window.setInterval(() => {
        if (window.HL) {
          window.clearInterval(timer);
          init();
        }
      }, 60);
      return () => {
        disposed = true;
        window.clearInterval(timer);
        ecuRef.current?.destroy();
        ecuRef.current = null;
      };
    }

    return () => {
      disposed = true;
      ecuRef.current?.destroy();
      ecuRef.current = null;
    };
  }, []);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      keyIdxRef.current = (keyIdxRef.current + 1) % ECU_LAYERS.length;
      ecuRef.current?.selectLayer(keyIdxRef.current);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      keyIdxRef.current = keyIdxRef.current <= 0 ? ECU_LAYERS.length - 1 : keyIdxRef.current - 1;
      ecuRef.current?.selectLayer(keyIdxRef.current);
    } else if (e.key === "Escape") {
      keyIdxRef.current = -1;
      ecuRef.current?.selectLayer(-1);
      if (isTouring) {
        ecuRef.current?.stopTour();
        setIsTouring(false);
      }
    }
  }

  function toggleTour() {
    if (isTouring) {
      ecuRef.current?.stopTour();
      setIsTouring(false);
    } else {
      ecuRef.current?.startTour();
      setIsTouring(true);
    }
  }

  return (
    <VStack gap={3} align="center" width="100%">
      {/* data-hairline="" activates kernel.js's injected SVG stroke/fill stylesheet */}
      <div
        ref={stageRef}
        className="acl-ecu-stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        data-hairline=""
        data-hairline-theme={themeMode === "system" ? undefined : themeMode}
        style={stageStyle}
        aria-label="Interactive AutoHIL stack diagram. Use arrow keys to inspect layers or Escape to reset."
      >
        <svg
          ref={svgRef}
          viewBox="0 0 400 320"
          role="img"
          aria-label="Three stacked AutoHIL validation layers: Real-Time HIL with I/O and FIU break, VEOS virtual ECU with twin FMUs, and CAN FD with CAPL and UDS testing"
        />
      </div>
      <HStack justify="between" align="center" gap={3} wrap="wrap" width="100%" style={{ maxWidth: 460 }}>
        <div
          ref={readoutRef}
          className="acl-readout"
          aria-live="polite"
          style={{
            flex: "1 1 200px",
            minWidth: 0,
            minHeight: 44,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <Text type="code" color={isFault ? "accent" : "secondary"}>
            {caption} | {isFault ? "FAULT ACTIVE" : label}
          </Text>
          <Text type="code" weight="medium">
            {spec}
          </Text>
        </div>
        <Button
          label={isTouring ? "Stop tour" : "Play tour"}
          variant={isTouring ? "primary" : "secondary"}
          size="sm"
          aria-pressed={isTouring}
          onClick={toggleTour}
        />
      </HStack>
    </VStack>
  );
}
