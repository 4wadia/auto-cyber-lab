import { useState, type PointerEvent } from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Divider } from "@astryxdesign/core/Divider";

const LAYERS = [
  { id: "hsm", name: "HSM / Secure Boot", spec: "Root of Trust, ECDSA", zBase: 0 },
  { id: "mcu", name: "MCU / AUTOSAR Core", spec: "C/C++, CSM, SecOC, IdsM", zBase: 28 },
  { id: "can", name: "UDS / CAN Interface", spec: "ISO 14229, 0x27 lockout", zBase: 56 },
] as const;

function iso(x: number, y: number, z: number): [number, number] {
  return [180 + (x - y) * 0.866, 158 + (x + y) * 0.46 - z];
}

function fmt(p: [number, number]): string {
  return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
}

function slabPaths(w: number, h: number, z: number, thick: number) {
  const top = [iso(-w, -h, z), iso(w, -h, z), iso(w, h, z), iso(-w, h, z)];
  const bot = [iso(w, -h, z - thick), iso(w, h, z - thick), iso(-w, h, z - thick)];
  return {
    top: `M${fmt(top[0])} L${fmt(top[1])} L${fmt(top[2])} L${fmt(top[3])} Z`,
    sideL: `M${fmt(top[3])} L${fmt(top[2])} L${fmt(bot[1])} L${fmt(bot[2])} Z`,
    sideR: `M${fmt(top[2])} L${fmt(top[1])} L${fmt(bot[0])} L${fmt(bot[1])} Z`,
  };
}

export function EcuDiagram() {
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [pointerNorm, setPointerNorm] = useState<number>(0);

  function handlePointer(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(r.height, 1)));
    setPointerNorm((rel - 0.5) * 2);
    setActiveIdx(rel < 0.36 ? 2 : rel < 0.68 ? 1 : 0);
  }

  const label = activeIdx >= 0 ? LAYERS[activeIdx].name : "Move over the ECU layers";
  const value = activeIdx >= 0 ? LAYERS[activeIdx].spec : "ISO 14229 / 21434";

  return (
    <Card padding={3} elevation="low">
      <VStack gap={2}>
        <svg
          viewBox="0 0 360 264"
          fill="none"
          role="img"
          aria-label="Interactive isometric automotive ECU with CAN, UDS, and HSM layers"
          style={{ width: "100%", height: "auto", display: "block", touchAction: "none", cursor: "crosshair" }}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => {
            setActiveIdx(-1);
            setPointerNorm(0);
          }}
        >
          {LAYERS.map((layer, i) => {
            const lift = activeIdx === i ? 14 : i === 2 && activeIdx === -1 ? 4 : 0;
            const z = layer.zBase + lift + (i - 1) * pointerNorm * 3;
            const p = slabPaths(88, 60, z, 11);
            const hi = activeIdx === i || (activeIdx === -1 && i === 2);
            const stroke = hi ? "var(--color-accent)" : "var(--color-border-strong)";
            const die = slabPaths(38, 26, z + 0.5, 0);
            const wf = [
              iso(-24, 0, z + 0.5),
              iso(-8, 0, z + 0.5),
              iso(0, -11, z + 0.5),
              iso(10, 12, z + 0.5),
              iso(18, 0, z + 0.5),
              iso(26, 0, z + 0.5),
            ]
              .map(fmt)
              .join(" ");

            return (
              <g key={layer.id} style={{ transition: "transform 220ms cubic-bezier(0.25, 0.9, 0.3, 1)" }}>
                <path
                  d={p.sideL}
                  fill="var(--color-background-card-secondary)"
                  stroke="var(--color-border)"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
                <path
                  d={p.sideR}
                  fill="var(--color-background-body)"
                  stroke="var(--color-border)"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
                <path
                  d={p.top}
                  fill="var(--color-background-card)"
                  stroke={stroke}
                  strokeWidth={hi ? "1.65" : "1.1"}
                  strokeLinejoin="round"
                />
                {i === 2 && (
                  <>
                    {[-60, -36, -12, 12, 36, 60].map((k) => {
                      const a = iso(k, 60, z);
                      const b = iso(k, 74, z - 2);
                      return (
                        <line
                          key={k}
                          x1={a[0]}
                          y1={a[1]}
                          x2={b[0]}
                          y2={b[1]}
                          stroke={hi ? "var(--color-accent)" : "var(--color-border-strong)"}
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                      );
                    })}
                    <path
                      d={die.top}
                      fill="var(--color-background-card-secondary)"
                      stroke={hi ? "var(--color-accent)" : "var(--color-border)"}
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points={wf}
                      stroke={hi ? "var(--color-accent)" : "var(--color-text-secondary)"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}
              </g>
            );
          })}
        </svg>
        <Divider />
        <HStack justify="between" align="center" gap={2}>
          <Text type="supporting" color="secondary">
            {label}
          </Text>
          <Text type="code" weight="medium">
            {value}
          </Text>
        </HStack>
      </VStack>
    </Card>
  );
}
