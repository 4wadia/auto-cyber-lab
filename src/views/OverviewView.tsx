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
  roadmapDone: number;
  roadmapTotal: number;
  notesCount: number;
  taraCount: number;
  bestScore: number;
  themeMode: "system" | "light" | "dark";
  onNavigate: (view: ViewId) => void;
}

export function OverviewView({
  roadmapDone,
  roadmapTotal,
  notesCount,
  taraCount,
  bestScore,
  themeMode,
  onNavigate,
}: OverviewProps) {
  const pct = roadmapTotal ? Math.round((roadmapDone / roadmapTotal) * 100) : 0;

  const labItems: Array<{ view: ViewId; title: string; sub: string }> = [
    {
      view: "hil-lab",
      title: "CAPL & Test Lab",
      sub: `${HIL_SCENARIOS.length} real HIL specs with VEOS/SCALEXIO toggles, CAPL testcases, pytest scripts, and pass/fail logs`,
    },
    {
      view: "uds-lab",
      title: "UDS Simulator",
      sub: "ISO 14229 sessions, DIDs, DTCs, and SecurityAccess lockout testing (NRC 0x37)",
    },
    {
      view: "can-lab",
      title: "CAN Decoder",
      sub: "Arbitration priority, ISO-TP headers, 64-bit matrix, DBC samples, and signal scaling",
    },
    {
      view: "library",
      title: "Library",
      sub: `${ACL_DATA.guides.length} guides and ${ACL_DATA.books.length} resources covering SCALEXIO, VEOS, CAPL, pytest, CAN FD, AUTOSAR, and C/C++`,
    },
    {
      view: "roadmap",
      title: "Roadmap",
      sub: `Five ordered Track 03 phases (${roadmapDone}/${roadmapTotal} complete) built for fast OEM/Tier-1 entry`,
    },
    {
      view: "notes",
      title: "Notes",
      sub: `${notesCount} saved notes plus CAPL, pytest, UDS, CAN, and TARA cheat-sheets`,
    },
    {
      view: "practice",
      title: "Quiz & Cards",
      sub: `${ACL_DATA.quizBank.length} interview questions, flashcards, and ${ACL_DATA.spotBugs.length} Spot-the-Bug audits`,
    },
    {
      view: "tara-lab",
      title: "TARA Builder",
      sub: `ISO/SAE 21434 4x4 risk matrix, AIS-189/190 mapping, and Markdown export (${taraCount} entries)`,
    },
    {
      view: "portfolio",
      title: "Profile",
      sub: "Resume projects, certifications, skills, GitHub, and LinkedIn",
    },
  ];

  return (
    <VStack gap={6}>
      <Grid columns={{ minWidth: 280, max: 2 }} gap={6} align="center">
        <VStack gap={3}>
          <Text type="label" color="accent">
            Track 03: AutoHIL &amp; Test Engineering
          </Text>
          <Heading level={1} type="display-2" weight="semibold">
            AutoCyberLab
          </Heading>
          <Text type="large" color="secondary">
            Fastest OEM and Tier-1 entry path covering Real-Time HIL, VEOS, CAN and CAN FD, CAPL, UDS (ISO 14229), and Python automation.
          </Text>
          <HStack gap={2} wrap="wrap">
            <Button label="Open CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
            <Button label="Browse Library" variant="secondary" onClick={() => onNavigate("library")} />
          </HStack>
        </VStack>
        <EcuDiagram themeMode={themeMode} />
      </Grid>

      {/* Four separate compact metric cards with tight 8px gap */}
      <Grid columns={{ minWidth: 140, max: 4 }} gap={2}>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {pct}%
            </Text>
            <Text type="supporting" color="secondary">
              Roadmap ({roadmapDone}/{roadmapTotal})
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {HIL_SCENARIOS.length}
            </Text>
            <Text type="supporting" color="secondary">
              HIL Test Cases
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {notesCount}
            </Text>
            <Text type="supporting" color="secondary">
              Saved Notes
            </Text>
          </VStack>
        </Card>
        <Card padding={4} elevation="low">
          <VStack gap={1}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {bestScore}%
            </Text>
            <Text type="supporting" color="secondary">
              Best Quiz Score
            </Text>
          </VStack>
        </Card>
      </Grid>

      <VStack gap={3}>
        <Text type="label" color="secondary">
          Career ladder
        </Text>
        <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
          {ACL_DATA.careerLadder.map((step) => (
            <Card key={step.role} padding={5} elevation="low" height="100%">
              <VStack gap={3} height="100%" justify="between">
                <VStack gap={2}>
                  <HStack justify="between" align="center" gap={2} wrap="wrap">
                    <Text type="code" color="accent" weight="medium">
                      {step.stage}
                    </Text>
                    <Text type="supporting" color="secondary">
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

      <VStack gap={3}>
        <Text type="label" color="secondary">
          Labs and study tools
        </Text>
        <Card padding={3} elevation="low">
          <List density="balanced" edge="padded">
            {labItems.map((item) => (
              <ListItem
                key={item.view}
                label={item.title}
                description={<Text type="supporting" color="secondary">{item.sub}</Text>}
                endContent={<Text color="secondary">›</Text>}
                onClick={() => onNavigate(item.view)}
              />
            ))}
          </List>
        </Card>
      </VStack>

      <VStack gap={3}>
        <Text type="label" color="secondary">
          4-week Track 03 entry plan
        </Text>
        <Card padding={5} elevation="low">
          <Grid columns={{ minWidth: 200, max: 4 }} gap={5}>
            {ACL_DATA.fourWeekPlan.map((w) => (
              <VStack key={w.week} gap={2}>
                <Text type="code" color="accent" weight="medium">
                  {w.week}
                </Text>
                <Heading level={4}>{w.title}</Heading>
                <Text type="supporting" color="secondary">
                  {w.desc}
                </Text>
              </VStack>
            ))}
          </Grid>
        </Card>
      </VStack>

      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <Text type="supporting" color="secondary">
          Data stays in your browser localStorage with JSON export and import.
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
