import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { mountHairlineEcu, type MountedEcu } from "../hairline/ecuStack";

const STAGE_STYLE: CSSProperties & Record<string, string> = {
  width: "100%",
  aspectRatio: "5 / 3.4",
  touchAction: "none",
  cursor: "crosshair",
  "--hairline-plate": "var(--color-background-card)",
  "--hairline-hi": "var(--color-text-accent)",
  "--hairline-edge": "var(--color-border-emphasized)",
  "--hairline-mid": "var(--color-border-control)",
  "--hairline-lo": "var(--color-border)",
  "--hairline-stroke": "1.25",
};

interface EcuDiagramProps {
  themeMode: "system" | "light" | "dark";
}

export function EcuDiagram({ themeMode }: EcuDiagramProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ecuRef = useRef<MountedEcu | null>(null);
  const [label, setLabel] = useState("Move over the HIL stack");
  const [spec, setSpec] = useState("HIL / VEOS / ISO 14229");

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

  return (
    <Card padding={5} elevation="low">
      <VStack gap={4}>
        {/* data-hairline="" activates kernel.js's injected SVG stroke/fill stylesheet! */}
        <div
          ref={stageRef}
          data-hairline=""
          data-hairline-theme={themeMode === "system" ? undefined : themeMode}
          style={STAGE_STYLE}
          aria-label="Interactive Hairline isometric AutoHIL stack diagram"
        >
          <svg
            ref={svgRef}
            viewBox="0 0 400 320"
            role="img"
            aria-label="Three stacked AutoHIL validation layers: Real-Time HIL with I/O and FIU, VEOS Virtual ECU, and CAN FD with CAPL and UDS test automation"
          />
        </div>
        <HStack justify="between" align="center" gap={3} wrap="wrap">
          <VStack gap={1}>
            <Text type="supporting" color="secondary">
              {label}
            </Text>
            <Text type="code" weight="medium">
              {spec}
            </Text>
          </VStack>
          <Button
            label="Play tour"
            variant="secondary"
            size="sm"
            onClick={() => ecuRef.current?.startTour()}
          />
        </HStack>
      </VStack>
    </Card>
  );
}
