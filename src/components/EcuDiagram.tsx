import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { mountHairlineEcu, type MountedEcu } from "../hairline/ecuStack";

const STAGE_STYLE: CSSProperties & Record<string, string> = {
  width: "100%",
  aspectRatio: "5 / 4",
  display: "grid",
  placeItems: "center",
  touchAction: "none",
  cursor: "crosshair",
  "--hl-bg": "var(--color-background-card)",
  "--hl-hi": "var(--color-accent)",
  "--hl-edge": "var(--color-border-emphasized, var(--color-text-secondary))",
  "--hl-lo": "var(--color-border)",
  "--hl-mid": "var(--color-border-emphasized, var(--color-border))",
};

export function EcuDiagram() {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ecuRef = useRef<MountedEcu | null>(null);
  const [label, setLabel] = useState("Move over the ECU layers");
  const [spec, setSpec] = useState("ISO 14229 / 21434");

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
    <Card padding={3} elevation="low">
      <VStack gap={2}>
        <div ref={stageRef} style={STAGE_STYLE} aria-label="Interactive Hairline isometric ECU diagram">
          <svg
            ref={svgRef}
            viewBox="0 0 400 320"
            role="img"
            aria-label="Three stacked automotive ECU layers: HSM, MCU/AUTOSAR, and UDS/CAN"
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>
        <Divider />
        <HStack justify="between" align="center" gap={2} wrap="wrap">
          <VStack gap={0.5}>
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
