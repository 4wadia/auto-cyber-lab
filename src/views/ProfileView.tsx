import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { List, ListItem } from "@astryxdesign/core/List";
import { Code } from "@astryxdesign/core/Code";
import { useMediaQuery } from "../utils/useMediaQuery";
import type { ViewId } from "./OverviewView";

const SKILLS = [
  "UDS (ISO 14229)",
  "CAN / SocketCAN",
  "python-can",
  "OBD-II",
  "ISO/SAE 21434",
  "TARA",
  "AUTOSAR (Foundation)",
  "Python",
  "C/C++ (Beginner)",
  "pytest",
  "Kali Linux",
  "Nmap",
  "Wireshark",
  "Next.js / React",
  "Git / GitHub Actions",
  "TCP/IP",
];

export function ProfileView({
  onNavigate,
  canInstall = false,
  onInstall,
}: {
  onNavigate: (v: ViewId) => void;
  canInstall?: boolean;
  onInstall?: () => void;
}) {
  const isWide = useMediaQuery("(min-width: 640px)");
  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <Heading level={1}>Parth Wadia</Heading>
        <Text type="large" color="secondary">
          Entry-level AutoHIL, test automation, and automotive cybersecurity learner. BCA graduate (VNSGU, 2026), Surat, Gujarat.
        </Text>
        <HStack gap={2} wrap="wrap">
          <Button label="GitHub" variant="primary" href="https://github.com/WAZSAM" target="_blank" rel="noopener" />
          <Button label="LinkedIn" variant="secondary" href="https://linkedin.com/in/parth-wadia" target="_blank" rel="noopener" />
          {canInstall && onInstall && <Button label="Install App" variant="secondary" onClick={onInstall} />}
        </HStack>
      </VStack>

      <VStack gap={2}>
        <Text type="label" color="secondary">Details</Text>
        <Card padding={3} elevation="low">
          <List density="balanced" edge="padded">
            {isWide ? (
              <>
                <ListItem label="Location" endContent={<Text weight="medium">Surat, Gujarat (Open to relocate / remote)</Text>} />
                <ListItem label="Education" endContent={<Text weight="medium">BCA, SDJ Int'l College (2023-2026)</Text>} />
              </>
            ) : (
              <>
                <ListItem
                  label={<Text type="supporting" color="secondary">Location</Text>}
                  description={<Text weight="medium" display="block">Surat, Gujarat (Open to relocate / remote)</Text>}
                />
                <ListItem
                  label={<Text type="supporting" color="secondary">Education</Text>}
                  description={<Text weight="medium" display="block">BCA, SDJ Int'l College (2023-2026)</Text>}
                />
              </>
            )}
          </List>
        </Card>
      </VStack>

      <VStack gap={2}>
        <Text type="label" color="secondary">Projects</Text>
        <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
          <Card padding={5} elevation="low" height="100%">
            <VStack gap={3} height="100%" justify="between">
              <VStack gap={3}>
                <Text type="label" color="accent">Diagnostic Testing &amp; Security</Text>
                <Heading level={3}>UDS ECU Simulator &amp; Security Testing</Heading>
                <Text type="supporting" color="secondary">
                  Python, C, <Code size="inherit">python-can</Code>, <Code size="inherit">pytest</Code>, SocketCAN
                </Text>
                <VStack gap={2}>
                  <Text as="p" display="block">- Simulated ECU on virtual CAN with 4 ISO 14229 services and positive/negative (NRC) responses.</Text>
                  <Text as="p" display="block">- 12 automated <Code size="inherit">pytest</Code> tests covering valid, invalid, locked, and unlocked access paths.</Text>
                  <Text as="p" display="block">- Brute-forced a 2-byte <Code size="inherit">SecurityAccess</Code> key on a C variant, then added attempt limits &amp; exponential lockout (<Code size="inherit">NRC 0x37</Code>).</Text>
                  <Text as="p" display="block">- Applied ISO/SAE 21434 TARA concepts to unauthorized diagnostic access.</Text>
                </VStack>
              </VStack>
              <HStack gap={2} wrap="wrap">
                <Button
                  label="Open Repository"
                  variant="secondary"
                  href="https://github.com/WAZSAM/UDS_HIL_ECU_SIMULATOR"
                  target="_blank"
                  rel="noopener"
                />
                <Button label="Try CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
                <Button label="Try Browser UDS Lab" variant="secondary" onClick={() => onNavigate("uds-lab")} />
              </HStack>
            </VStack>
          </Card>

          <Card padding={5} elevation="low" height="100%">
            <VStack gap={3} height="100%" justify="between">
              <VStack gap={3}>
                <Text type="label" color="accent">Full-Stack Web</Text>
                <Heading level={3}>Sentinel: Uptime Monitoring</Heading>
                <Text type="supporting" color="secondary">
                  Next.js 16, React 19, Tailwind CSS v4, TanStack Query, Recharts, Bun
                </Text>
                <VStack gap={2}>
                  <Text as="p" display="block">- Full frontend for HTTP/HTTPS, TCP, and Ping checks with 24h/7d/30d dashboards and latency trends.</Text>
                  <Text as="p" display="block">- Incident state flow (Detected to Investigating to Resolved) with <Code size="inherit">better-auth</Code> on PostgreSQL/Elysia.js.</Text>
                  <Text as="p" display="block">- Email, Webhook, Slack, and Discord alerting integrations.</Text>
                </VStack>
              </VStack>
              <HStack>
                <Button label="View GitHub" variant="secondary" href="https://github.com/WAZSAM" target="_blank" rel="noopener" />
              </HStack>
            </VStack>
          </Card>
        </Grid>
      </VStack>

      <VStack gap={2}>
        <Text type="label" color="secondary">Certifications</Text>
        <Card padding={3} elevation="low">
          <List density="balanced" edge="padded">
            <ListItem
              label="Automotive Cybersecurity with ISO/SAE 21434"
              description="British Standards Institution (BSI), via Coursera"
              endContent={<Text type="code" color="secondary">Sep 2026</Text>}
            />
            <ListItem
              label="AUTOSAR Foundation"
              description="via Udemy"
              endContent={<Text type="code" color="secondary">Sep 2026</Text>}
            />
          </List>
        </Card>
      </VStack>

      <VStack gap={2}>
        <Text type="label" color="secondary">Skills</Text>
        <Card padding={5} elevation="low">
          <HStack gap={2} wrap="wrap">
            {SKILLS.map((s) => (
              <Badge key={s} variant="neutral" label={s} />
            ))}
          </HStack>
        </Card>
      </VStack>
    </VStack>
  );
}
