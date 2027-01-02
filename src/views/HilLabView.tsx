import { useEffect, useRef, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import {
  HIL_SCENARIOS,
  type HilBusMode,
  type HilEnv,
  type HilRunMode,
  type HilRunStep,
} from "../data/hilScenarios";
import { downloadText } from "../utils/storage";
import { EcuDiagram } from "../components/EcuDiagram";

interface HilRunResult {
  verdict: "PASS" | "FAIL";
  durationMs: number;
  summary: string;
  steps: HilRunStep[];
  env: HilEnv;
  bus: HilBusMode;
  mode: HilRunMode;
}

export function HilLabView({
  themeMode,
  selectedScenarioId,
  onSelectScenario,
  onRecordVerdict,
  onToast,
}: {
  themeMode: "system" | "light" | "dark";
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  onRecordVerdict: (id: string, verdict: "PASS" | "FAIL") => void;
  onToast: (msg: string) => void;
}) {
  const verdictRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [env, setEnv] = useState<HilEnv>("veos");
  const [bus, setBus] = useState<HilBusMode>("canfd");
  const [runMode, setRunMode] = useState<HilRunMode>("nominal");
  const scenario = HIL_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? HIL_SCENARIOS[0];
  const scenarioId = scenario.id;
  const [runResult, setRunResult] = useState<HilRunResult | null>(() => {
    const initial = scenario.runSimulation("veos", "canfd", "nominal");
    return { ...initial, env: "veos", bus: "canfd", mode: "nominal" };
  });

  const capl = scenario.caplCode(env, bus);
  const python = scenario.pythonCode(env, bus);

  useEffect(() => {
    const res = scenario.runSimulation(env, bus, runMode);
    setRunResult({ ...res, env, bus, mode: runMode });
  }, [scenario.id]);

  function executeRun(
    nextScenario = scenario,
    nextEnv = env,
    nextBus = bus,
    nextMode = runMode
  ) {
    const res = nextScenario.runSimulation(nextEnv, nextBus, nextMode);
    setRunResult({ ...res, env: nextEnv, bus: nextBus, mode: nextMode });
    onRecordVerdict(nextScenario.id, res.verdict);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.requestAnimationFrame(() => {
        if (verdictRef.current) {
          verdictRef.current.getAnimations().forEach((a) => a.cancel());
          if (res.verdict === "PASS") {
            verdictRef.current.animate(
              [
                { transform: "scale(0.92)", opacity: 0.7 },
                { transform: "scale(1.04)", opacity: 1 },
                { transform: "scale(1)", opacity: 1 },
              ],
              { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
            );
          } else {
            verdictRef.current.animate(
              [
                { transform: "translateX(0)" },
                { transform: "translateX(-4px)" },
                { transform: "translateX(4px)" },
                { transform: "translateX(-2px)" },
                { transform: "translateX(0)" },
              ],
              { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
            );
          }
        }
        if (logRef.current) {
          logRef.current.getAnimations().forEach((a) => a.cancel());
          logRef.current.animate(
            [
              { opacity: 0.65, transform: "translateY(3px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
          );
        }
      });
    }
  }

  function exportReport() {
    const envName = env === "veos" ? "VEOS (SiL)" : "SCALEXIO (Real-Time HIL)";
    const busName = bus === "canfd" ? "CAN FD 500k/2M" : "CAN 500 kbps";
    const lines = [
      `# AutoHIL Test Report: ${scenario.title}`,
      "",
      `- **Track:** Track 03 AutoHIL & Test Engineering`,
      `- **Category:** ${scenario.category}`,
      `- **Traceability:** ${scenario.traceability}`,
      `- **Target:** ${scenario.target}`,
      `- **Environment:** ${envName} | ${busName}`,
      `- **Latest Verdict:** ${runResult ? `${runResult.verdict} (${runResult.durationMs} ms)` : "Not run"}`,
      "",
      "## Specification",
      `- **Precondition:** ${scenario.precondition}`,
      `- **Stimulus:** ${scenario.stimulus}`,
      `- **Expected Response:** ${scenario.expected}`,
      `- **Pass/Fail Criteria:** ${scenario.passCriteria}`,
      "",
      "## Simulated Execution Log",
      ...(runResult
        ? [
            runResult.summary,
            "",
            "```text",
            ...runResult.steps.map((s) => `[${s.tMs}] [${s.status}] ${s.phase}: ${s.detail}`),
            "```",
          ]
        : ["No execution recorded."]),
      "",
      "## CAPL Test Case",
      "```c",
      capl,
      "```",
      "",
      "## Python pytest Automation",
      "```python",
      python,
      "```",
      "",
    ];
    downloadText(`hil-report-${scenario.id}.md`, lines.join("\n"), "text/markdown");
    onToast("Exported HIL Markdown report.");
  }

  const logText = runResult
    ? [
        `ENV: ${runResult.env === "veos" ? "VEOS (SiL)" : "SCALEXIO (Real-Time HIL)"} | BUS: ${runResult.bus === "canfd" ? "CAN FD 500k/2M" : "CAN 500 kbps"} | MODE: ${runResult.mode === "nominal" ? "Nominal Pass" : "Injected Fault"}`,
        `VERDICT: ${runResult.verdict} (${runResult.durationMs} ms)`,
        `SUMMARY: ${runResult.summary}`,
        "",
        ...runResult.steps.map((s) => `[${s.tMs}] [${s.status.padEnd(4, " ")}] ${s.phase.padEnd(8, " ")} ${s.detail}`),
      ].join("\n")
    : "No run recorded yet. Press Run Test Case to execute this scenario.";

  return (
    <VStack gap={5}>
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={1}>
          <Heading level={1}>CAPL &amp; Test Lab</Heading>
          <Text color="secondary">
            OEM and Tier-1 HIL test specs with ready-to-run CAPL testcases, Python pytest scripts, and simulated pass/fail verdicts.
          </Text>
        </VStack>
        <HStack gap={2} wrap="wrap">
          <Button label="Run Test Case" variant="primary" onClick={() => executeRun()} />
          <Button label="Export Report" variant="secondary" onClick={exportReport} />
        </HStack>
      </HStack>

      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <Grid columns={{ minWidth: 220, max: 2 }} gap={4} align="end">
            <Selector
              label="Test Scenario"
              options={HIL_SCENARIOS.map((s) => ({
                value: s.id,
                label: `${s.title} (${s.category})`,
              }))}
              value={scenarioId}
              onChange={(v) => {
                const nextId = v ?? HIL_SCENARIOS[0].id;
                const nextSc = HIL_SCENARIOS.find((s) => s.id === nextId) ?? HIL_SCENARIOS[0];
                onSelectScenario(nextId);
                executeRun(nextSc, env, bus, runMode);
              }}
            />
            <VStack gap={1}>
              <Text type="label" color="secondary">
                Environment
              </Text>
              <div style={{ maxWidth: "100%", overflowX: "auto", overscrollBehaviorX: "contain" }}>
                <SegmentedControl
                  label="Execution environment"
                  value={env}
                  onChange={(v) => {
                    const next = v as HilEnv;
                    setEnv(next);
                    executeRun(scenario, next, bus, runMode);
                  }}
                >
                  <SegmentedControlItem value="veos" label="VEOS (SiL)" />
                  <SegmentedControlItem value="scalexio" label="SCALEXIO (HIL)" />
                </SegmentedControl>
              </div>
            </VStack>
          </Grid>

          <Grid columns={{ minWidth: 220, max: 2 }} gap={4} align="end">
            <VStack gap={1}>
              <Text type="label" color="secondary">
                Bus Mode
              </Text>
              <div style={{ maxWidth: "100%", overflowX: "auto", overscrollBehaviorX: "contain" }}>
                <SegmentedControl
                  label="CAN bus mode"
                  value={bus}
                  onChange={(v) => {
                    const next = v as HilBusMode;
                    setBus(next);
                    executeRun(scenario, env, next, runMode);
                  }}
                >
                  <SegmentedControlItem value="can" label="CAN 500 kbps" />
                  <SegmentedControlItem value="canfd" label="CAN FD 500k/2M" />
                </SegmentedControl>
              </div>
            </VStack>
            <VStack gap={1}>
              <Text type="label" color="secondary">
                Bench Condition
              </Text>
              <div style={{ maxWidth: "100%", overflowX: "auto", overscrollBehaviorX: "contain" }}>
                <SegmentedControl
                  label="Test injection condition"
                  value={runMode}
                  onChange={(v) => {
                    const next = v as HilRunMode;
                    setRunMode(next);
                    executeRun(scenario, env, bus, next);
                  }}
                >
                  <SegmentedControlItem value="nominal" label="Nominal Pass" />
                  <SegmentedControlItem value="fault" label="Inject Fault" />
                </SegmentedControl>
              </div>
            </VStack>
          </Grid>
        </VStack>
      </Card>

      <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="stretch">
        <Card padding={5} elevation="low" height="100%">
          <VStack gap={4}>
            <HStack justify="between" align="start" wrap="wrap" gap={3}>
              <VStack gap={2}>
                <HStack gap={2} wrap="wrap" align="center">
                  <Badge variant="neutral" label={scenario.category} />
                  <Text type="code" color="secondary">
                    {scenario.traceability}
                  </Text>
                </HStack>
                <Heading level={2}>{scenario.title}</Heading>
                <Text type="supporting" color="secondary">
                  Target: {scenario.target}
                </Text>
              </VStack>
              {runResult && (
                <div ref={verdictRef}>
                  <HStack gap={2} align="center" wrap="wrap">
                    <Badge
                      variant={runResult.verdict === "PASS" ? "success" : "error"}
                      label={runResult.verdict === "PASS" ? "PASS" : "FAIL"}
                    />
                    <Text type="code" color="secondary" hasTabularNumbers>
                      {runResult.durationMs} ms
                    </Text>
                  </HStack>
                </div>
              )}
            </HStack>

            <Grid columns={{ minWidth: 200, max: 2 }} gap={4}>
              <VStack gap={1}>
                <Text type="label" color="accent">Precondition</Text>
                <Text type="supporting" display="block">{scenario.precondition}</Text>
              </VStack>
              <VStack gap={1}>
                <Text type="label" color="accent">Stimulus</Text>
                <Text type="supporting" display="block">{scenario.stimulus}</Text>
              </VStack>
              <VStack gap={1}>
                <Text type="label" color="accent">Expected Response</Text>
                <Text type="supporting" display="block">{scenario.expected}</Text>
              </VStack>
              <VStack gap={1}>
                <Text type="label" color="accent">Pass/Fail Criteria</Text>
                <Text type="supporting" display="block">{scenario.passCriteria}</Text>
              </VStack>
            </Grid>
          </VStack>
        </Card>
        <Card padding={5} elevation="low" height="100%">
          <VStack height="100%" justify="center" align="center">
            <EcuDiagram
              themeMode={themeMode}
              inCard
              isFault={runResult?.verdict === "FAIL"}
              caption={`FIG. ${String(HIL_SCENARIOS.findIndex((s) => s.id === scenario.id) + 1).padStart(2, "0")}`}
            />
          </VStack>
        </Card>
      </Grid>

      <Card padding={5} elevation="low">
        <VStack gap={3}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <VStack gap={1}>
              <Heading level={2}>Simulated Test Run</Heading>
              <Text type="supporting" color="secondary">
                Deterministic client-side walkthrough. Switch Bench Condition to inspect nominal vs fault-detection logs.
              </Text>
            </VStack>
            <HStack gap={2} wrap="wrap">
              <Button label="Run Test Case" variant="secondary" size="sm" onClick={() => executeRun()} />
              <Button label="Clear Log" variant="ghost" size="sm" onClick={() => setRunResult(null)} />
            </HStack>
          </HStack>
          <div ref={logRef}>
            <CodeBlock
              code={logText}
              title="Test execution log"
              width="100%"
              isWrapped
              hasLanguageLabel={false}
            />
          </div>
        </VStack>
      </Card>

      <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
        <Card padding={5} elevation="low">
          <VStack gap={3}>
            <HStack justify="between" align="center" gap={2} wrap="wrap">
              <Heading level={2}>CAPL Script</Heading>
              <Text type="code" color="secondary">Vector CANoe</Text>
            </HStack>
            <CodeBlock
              code={capl}
              title="CAPL Test Case"
              language="c"
              width="100%"
              isWrapped
            />
          </VStack>
        </Card>

        <Card padding={5} elevation="low">
          <VStack gap={3}>
            <HStack justify="between" align="center" gap={2} wrap="wrap">
              <Heading level={2}>Python Automation</Heading>
              <Text type="code" color="secondary">python-can + pytest</Text>
            </HStack>
            <CodeBlock
              code={python}
              title="Python pytest"
              language="python"
              width="100%"
              isWrapped
            />
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}
