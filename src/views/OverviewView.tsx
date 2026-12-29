import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";
import { Divider } from "@astryxdesign/core/Divider";
import { Link } from "@astryxdesign/core/Link";
import { ACL_DATA } from "../data/curriculum";
import { EcuDiagram } from "../components/EcuDiagram";

export type ViewId =
  | "dashboard"
  | "roadmap"
  | "library"
  | "notes"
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

const LAB_ITEMS: Array<{ view: ViewId; title: string; sub: string }> = [
  {
    view: "uds-lab",
    title: "UDS Virtual ECU Simulator",
    sub: "ISO 14229 sessions, DIDs, DTCs and SecurityAccess lockout (NRC 0x37)",
  },
  {
    view: "can-lab",
    title: "CAN and ISO-TP Frame Decoder",
    sub: "Arbitration priority, 64-bit matrix, DBC samples and signal scaling",
  },
  {
    view: "tara-lab",
    title: "ISO/SAE 21434 TARA Builder",
    sub: "4x4 risk matrix, AIS-189/190 mapping and Markdown export",
  },
  {
    view: "library",
    title: "Guides and Books Library",
    sub: "C/C++, Python, CAN FD, LIN, Ethernet, AUTOSAR, dSPACE, and file formats",
  },
  {
    view: "roadmap",
    title: "Job-Readiness Roadmap",
    sub: "Five ordered tracks based on Indian automotive security job postings",
  },
  {
    view: "notes",
    title: "Study Notes and Cheat-Sheets",
    sub: "Save personal commands, links and JSON backups",
  },
  {
    view: "practice",
    title: "Interview Quiz and Flashcards",
    sub: "41 technical questions, flashcards and 6 Spot-the-Bug audits",
  },
  {
    view: "portfolio",
    title: "Profile and Projects",
    sub: "Resume projects, certifications, skills, GitHub and LinkedIn",
  },
];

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

  return (
    <VStack gap={6}>
      <Grid columns={{ minWidth: 280, max: 2 }} gap={6} align="center">
        <VStack gap={3}>
          <Heading level={1} type="display-2" weight="semibold">
            AutoCyberLab
          </Heading>
          <Text type="large" color="secondary">
            Learn Embedded C, UDS and CAN diagnostics, ISO/SAE 21434, and AIS-189/190 with plain-English guides and browser labs you can share in job applications.
          </Text>
          <HStack gap={2} wrap="wrap">
            <Button label="Launch UDS Simulator" variant="primary" onClick={() => onNavigate("uds-lab")} />
            <Button label="Browse Library" variant="secondary" onClick={() => onNavigate("library")} />
          </HStack>
        </VStack>
        <EcuDiagram themeMode={themeMode} />
      </Grid>

      {/* Four separate compact metric cards with a tight gap (8px) */}
      <Grid columns={{ minWidth: 140, max: 4 }} gap={2}>
        <Card padding={3} elevation="low">
          <VStack gap={0.5}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {pct}%
            </Text>
            <Text type="supporting" color="secondary">
              Roadmap ({roadmapDone}/{roadmapTotal})
            </Text>
          </VStack>
        </Card>
        <Card padding={3} elevation="low">
          <VStack gap={0.5}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {notesCount}
            </Text>
            <Text type="supporting" color="secondary">
              Saved Notes
            </Text>
          </VStack>
        </Card>
        <Card padding={3} elevation="low">
          <VStack gap={0.5}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {taraCount}
            </Text>
            <Text type="supporting" color="secondary">
              TARA Threats
            </Text>
          </VStack>
        </Card>
        <Card padding={3} elevation="low">
          <VStack gap={0.5}>
            <Text type="display-3" weight="semibold" hasTabularNumbers>
              {bestScore}%
            </Text>
            <Text type="supporting" color="secondary">
              Best Quiz Score
            </Text>
          </VStack>
        </Card>
      </Grid>

      <VStack gap={2}>
        <Text type="label" color="secondary">
          Labs and study tools
        </Text>
        <Card padding={0} elevation="low">
          <List hasDividers density="balanced" edge="padded">
            {LAB_ITEMS.map((item) => (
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

      <VStack gap={2}>
        <Text type="label" color="secondary">
          4-week execution plan
        </Text>
        <Card padding={4} elevation="low">
          <Grid columns={{ minWidth: 200, max: 4 }} gap={4}>
            {ACL_DATA.fourWeekPlan.map((w) => (
              <VStack key={w.week} gap={1}>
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

      <Divider />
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
