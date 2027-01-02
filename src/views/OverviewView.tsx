import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";
import { Link } from "@astryxdesign/core/Link";
import { ACL_DATA } from "../data/curriculum";
import { HIL_SCENARIOS } from "../data/hilScenarios";
import { EcuDiagram } from "../components/EcuDiagram";

export type ViewId =
  | "dashboard"
  | "roadmap"
  | "library"
  | "notes"
  | "hil-lab"
  | "uds-lab"
  | "can-lab"
  | "tara-lab"
  | "practice"
  | "portfolio";

interface OverviewProps {
  isDesktop: boolean;
  roadmapDone: number;
  roadmapTotal: number;
  notesCount: number;
  taraCount: number;
  hilPassedCount: number;
  dueQuizCount: number;
  bestScore: number;
  themeMode: "system" | "light" | "dark";
  onNavigate: (view: ViewId) => void;
}

export function OverviewView({
  isDesktop,
  roadmapDone,
  roadmapTotal,
  notesCount,
  taraCount,
  hilPassedCount,
  dueQuizCount,
  bestScore,
  themeMode,
  onNavigate,
}: OverviewProps) {
  const pct = roadmapTotal ? Math.round((roadmapDone / roadmapTotal) * 100) : 0;

  // Desktop highlights the 3 core interactive labs (SideNav + / jumper list all 10).
  const coreLabs: Array<{ num: string; view: ViewId; title: string; sub: string; tag: string }> = [
    {
      num: "01",
      view: "hil-lab",
      title: "CAPL & Test Lab",
      tag: `${HIL_SCENARIOS.length} specs`,
      sub: "VEOS and SCALEXIO testcases with CAPL, pytest automation, and fault-injection logs.",
    },
    {
      num: "02",
      view: "uds-lab",
      title: "UDS Simulator",
      tag: "ISO 14229",
      sub: "Interactive sessions, DIDs, DTCs, live signal flow, and NRC 0x37 lockout drills.",
    },
    {
      num: "03",
      view: "can-lab",
      title: "CAN Decoder",
      tag: "CAN / FD",
      sub: "Arbitration priority, ISO-TP headers, 64-bit matrix, and DBC signal scaling.",
    },
  ];

  // Mobile lists only the 5 routes missing from MobilePillNav (Home, Lab, Read, Quiz, Me).
  const mobileMoreRoutes: Array<{ num: string; view: ViewId; title: string; sub: string }> = [
    { num: "02", view: "uds-lab", title: "UDS Simulator", sub: "ISO 14229 sessions, flow strip & NRC 0x37" },
    { num: "03", view: "can-lab", title: "CAN Decoder", sub: "ISO-TP, bit matrix, and DBC scaling" },
    { num: "04", view: "tara-lab", title: "TARA Builder", sub: `${taraCount} ISO/SAE 21434 entries` },
    { num: "06", view: "roadmap", title: "Roadmap", sub: `${roadmapDone}/${roadmapTotal} Track 03 milestones` },
    { num: "08", view: "notes", title: "Notes", sub: `${notesCount} saved notes & cheat-sheets` },
  ];

  return (
    <VStack gap={6}>
      {isDesktop ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)",
            gap: 32,
            alignItems: "center",
          }}
        >
          <VStack gap={4}>
            <HStack gap={3} align="end">
              <span className="din-numeral" style={{ fontSize: 64, color: "var(--color-accent)" }}>
                00
              </span>
              <VStack gap={1}>
                <Text type="code" color="secondary">
                  DIN-B · Track 03
                </Text>
                <Heading level={1} type="display-2" weight="semibold">
                  AutoCyberLab
                </Heading>
              </VStack>
            </HStack>
            <Text type="large" color="secondary">
              Field manual and live test bench for Real-Time HIL, VEOS, CAN FD, CAPL, UDS (ISO 14229), and Python automation.
            </Text>
            <HStack gap={2} wrap="wrap">
              <Button label="Open CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
              <Button label="Read Guides" variant="secondary" onClick={() => onNavigate("library")} />
            </HStack>
          </VStack>
          <EcuDiagram themeMode={themeMode} caption="FIG. 01" />
        </div>
      ) : (
        <VStack gap={4}>
          <VStack gap={3}>
            <HStack gap={3} align="end">
              <span className="din-numeral" style={{ fontSize: 48, color: "var(--color-accent)" }}>
                00
              </span>
              <VStack gap={1}>
                <Text type="code" color="secondary">
                  DIN-B · Track 03
                </Text>
                <Heading level={1} type="display-2" weight="semibold">
                  AutoCyberLab
                </Heading>
              </VStack>
            </HStack>
            <Text type="large" color="secondary">
              Field manual and live test bench for Real-Time HIL, VEOS, CAN FD, CAPL, UDS, and Python automation.
            </Text>
            <HStack gap={2} wrap="wrap">
              <Button label="Open CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
              <Button label="Read Guides" variant="secondary" onClick={() => onNavigate("library")} />
            </HStack>
          </VStack>
          <EcuDiagram themeMode={themeMode} caption="FIG. 01" />
        </VStack>
      )}

      {/* Calibrated spec tray */}
      <Grid columns={{ minWidth: 140, max: 4 }} gap={2}>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {pct}%
            </Text>
            <Text type="code" color="secondary">
              Roadmap {roadmapDone}/{roadmapTotal}
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {hilPassedCount}/{HIL_SCENARIOS.length}
            </Text>
            <Text type="code" color="secondary">
              HIL Passed
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {dueQuizCount}
            </Text>
            <Text type="code" color="secondary">
              Due Reviews
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {bestScore}%
            </Text>
            <Text type="code" color="secondary">
              Best Quiz
            </Text>
          </VStack>
        </Card>
      </Grid>

      {isDesktop ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
            gap: 24,
            alignItems: "start",
          }}
        >
          <VStack gap={3}>
            <Text type="code" color="secondary">
              Bench modules
            </Text>
            <Card padding={5} elevation="low">
              <List density="balanced" edge="flush">
                {coreLabs.map((lab) => (
                  <ListItem
                    key={lab.view}
                    label={
                      <HStack justify="between" align="center" gap={3}>
                        <HStack gap={3} align="center">
                          <Text type="code" color="accent" weight="medium">{lab.num}</Text>
                          <Text weight="semibold">{lab.title}</Text>
                        </HStack>
                        <Text type="code" color="secondary">{lab.tag}</Text>
                      </HStack>
                    }
                    description={<Text type="supporting" color="secondary">{lab.sub}</Text>}
                    onClick={() => onNavigate(lab.view)}
                  />
                ))}
              </List>
            </Card>
          </VStack>

          <VStack gap={3}>
            <Text type="code" color="secondary">
              4-week schedule
            </Text>
            <VStack gap={4}>
              {ACL_DATA.fourWeekPlan.map((w, wi) => (
                <VStack key={w.week} gap={1}>
                  <Text type="code" color="accent" weight="medium">
                    0{wi + 1} · {w.week}
                  </Text>
                  <Heading level={4}>{w.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {w.desc}
                  </Text>
                </VStack>
              ))}
            </VStack>
          </VStack>
        </div>
      ) : (
        <VStack gap={2}>
          <Text type="code" color="secondary">
            More chapters
          </Text>
          <Card padding={3} elevation="low">
            <List density="balanced" edge="padded">
              {mobileMoreRoutes.map((item) => (
                <ListItem
                  key={item.view}
                  label={
                    <HStack gap={2} align="center">
                      <Text type="code" color="accent">{item.num}</Text>
                      <Text weight="semibold">{item.title}</Text>
                    </HStack>
                  }
                  description={<Text type="supporting" color="secondary">{item.sub}</Text>}
                  onClick={() => onNavigate(item.view)}
                />
              ))}
            </List>
          </Card>
        </VStack>
      )}

      <VStack gap={3}>
        <Text type="code" color="secondary">
          Career ladder
        </Text>
        <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
          {ACL_DATA.careerLadder.map((step, i) => (
            <Card key={step.role} padding={5} elevation="low" height="100%">
              <VStack gap={3} height="100%" justify="between">
                <VStack gap={2}>
                  <HStack justify="between" align="center" gap={2}>
                    <span className="din-numeral" style={{ fontSize: 28, color: "var(--color-accent)" }}>
                      0{i + 1}
                    </span>
                    <Text type="code" color="secondary">
                      {step.horizon}
                    </Text>
                  </HStack>
                  <Heading level={3}>{step.role}</Heading>
                  <Text type="supporting" color="secondary">
                    {step.outcomes}
                  </Text>
                </VStack>
                <Text type="code" color="secondary">
                  {step.stack}
                </Text>
              </VStack>
            </Card>
          ))}
        </Grid>
      </VStack>

      {!isDesktop && (
        <VStack gap={3}>
          <Text type="code" color="secondary">
            4-week schedule
          </Text>
          <VStack gap={4}>
            {ACL_DATA.fourWeekPlan.map((w, wi) => (
              <VStack key={w.week} gap={1}>
                <Text type="code" color="accent" weight="medium">
                  0{wi + 1} · {w.week}
                </Text>
                <Heading level={4}>{w.title}</Heading>
                <Text type="supporting" color="secondary">
                  {w.desc}
                </Text>
              </VStack>
            ))}
          </VStack>
        </VStack>
      )}

      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <Text type="supporting" color="secondary">
          Stored in your browser localStorage with JSON export/import. Press / anywhere to jump.
        </Text>
        <HStack gap={3} wrap="wrap">
          <Link href="https://github.com/WAZSAM/UDS_HIL_ECU_SIMULATOR" isExternalLink>
            UDS repo
          </Link>
          <Link href="https://github.com/WAZSAM" isExternalLink>
            GitHub
          </Link>
          <Link href="https://linkedin.com/in/parth-wadia" isExternalLink>
            LinkedIn
          </Link>
        </HStack>
      </HStack>
    </VStack>
  );
}
