import { useEffect, useRef, useState } from "react";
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
import { useMediaQuery } from "../utils/useMediaQuery";

// Plays the cover entrance once per page load; switching tabs back to Home is instant.
let heroPlayed = false;

function useCountUp(target: number, active: boolean, durationMs = 380): number {
  const [val, setVal] = useState(() => (active && target > 0 ? 0 : target));

  useEffect(() => {
    if (!active || target <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVal(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) raf = window.requestAnimationFrame(tick);
      else setVal(target);
    }
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, active, durationMs]);

  return val;
}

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
  const isWide = useMediaQuery("(min-width: 1024px)");
  const pct = roadmapTotal ? Math.round((roadmapDone / roadmapTotal) * 100) : 0;
  const [playHero] = useState(() => !heroPlayed);
  const shownPct = useCountUp(pct, playHero, 380);
  const shownBest = useCountUp(bestScore, playHero, 380);
  const ladderRef = useRef<HTMLDivElement>(null);
  const [ladderVisible, setLadderVisible] = useState(() => !playHero);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const t = window.setTimeout(() => {
      heroPlayed = true;
    }, 120);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ladderVisible) return;
    const el = ladderRef.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLadderVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLadderVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    // Safety fallback so below-the-fold cards can never remain stuck invisible.
    const fallback = window.setTimeout(() => setLadderVisible(true), 600);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, [ladderVisible]);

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

  const ladderDelays = [0, 55, 95];

  return (
    <VStack gap={6}>
      {isWide ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)",
            gap: 32,
            alignItems: "center",
          }}
        >
          <VStack gap={4}>
            <div className={playHero ? "acl-hero-lead" : undefined}>
              <HStack gap={3} align="end" wrap="wrap">
                <span className="din-numeral" style={{ fontSize: 64, color: "var(--color-accent)", paddingBottom: 4 }}>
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
            </div>
            <div className={playHero ? "acl-hero-sub" : undefined}>
              <VStack gap={4}>
                <Text type="large" color="secondary">
                  Field manual and live test bench for Real-Time HIL, VEOS, CAN FD, CAPL, UDS (ISO 14229), and Python automation.
                </Text>
                <HStack gap={2} wrap="wrap">
                  <Button label="Open CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
                  <Button label="Read Guides" variant="secondary" onClick={() => onNavigate("library")} />
                </HStack>
              </VStack>
            </div>
          </VStack>
          <div className={playHero ? "acl-hero-rig" : undefined}>
            <EcuDiagram themeMode={themeMode} caption="FIG. 01" />
          </div>
        </div>
      ) : (
        <VStack gap={5}>
          <VStack gap={3}>
            <div className={playHero ? "acl-hero-lead" : undefined}>
              <HStack gap={3} align="end" wrap="wrap">
                <span className="din-numeral" style={{ fontSize: 48, color: "var(--color-accent)", paddingBottom: 4 }}>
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
            </div>
            <div className={playHero ? "acl-hero-sub" : undefined}>
              <VStack gap={3}>
                <Text type="large" color="secondary">
                  Field manual and live test bench for Real-Time HIL, VEOS, CAN FD, CAPL, UDS, and Python automation.
                </Text>
                <HStack gap={2} wrap="wrap">
                  <Button label="Open CAPL & Test Lab" variant="primary" onClick={() => onNavigate("hil-lab")} />
                  <Button label="Read Guides" variant="secondary" onClick={() => onNavigate("library")} />
                </HStack>
              </VStack>
            </div>
          </VStack>
          <div className={playHero ? "acl-hero-rig" : undefined}>
            <EcuDiagram themeMode={themeMode} caption="FIG. 01" />
          </div>
        </VStack>
      )}

      {/* Calibrated spec tray */}
      <div className={playHero ? "acl-hero-kpis" : undefined}>
        <Grid columns={{ minWidth: 132, max: 4 }} gap={3}>
          <Card padding={4} elevation="low">
            <VStack gap={1}>
              <Text type="display-3" weight="semibold" hasTabularNumbers>
                {shownPct}%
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
                {shownBest}%
              </Text>
              <Text type="code" color="secondary">
                Best Quiz
              </Text>
            </VStack>
          </Card>
        </Grid>
      </div>

      {isDesktop ? (
        isWide ? (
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
                <List density="balanced" edge="outset">
                  {coreLabs.map((lab) => (
                    <ListItem
                      key={lab.view}
                      label={
                        <HStack justify="between" align="center" gap={3} wrap="wrap">
                          <HStack gap={2} align="center">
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
          <VStack gap={5}>
            <VStack gap={3}>
              <Text type="code" color="secondary">
                Bench modules
              </Text>
              <Card padding={5} elevation="low">
                <List density="balanced" edge="outset">
                  {coreLabs.map((lab) => (
                    <ListItem
                      key={lab.view}
                      label={
                        <HStack justify="between" align="center" gap={3} wrap="wrap">
                          <HStack gap={2} align="center">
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
              <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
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
              </Grid>
            </VStack>
          </VStack>
        )
      ) : (
        <VStack gap={2}>
          <Text type="code" color="secondary">
            More chapters
          </Text>
          <Card padding={4} elevation="low">
            <List density="balanced" edge="outset">
              {mobileMoreRoutes.map((item) => (
                <ListItem
                  key={item.view}
                  label={
                    <HStack gap={2} align="center" wrap="wrap">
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

      <div ref={ladderRef}>
        <VStack gap={3}>
          <Text type="code" color="secondary">
            Career ladder
          </Text>
          <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
            {ACL_DATA.careerLadder.map((step, i) => (
              <div
                key={step.role}
                className="acl-ladder-card"
                data-visible={ladderVisible ? "true" : "false"}
                style={{
                  height: "100%",
                  transitionDelay: reducedMotion || !playHero ? "0ms" : `${ladderDelays[i] ?? 95}ms`,
                }}
              >
                <Card padding={5} elevation="low" height="100%">
                  <VStack gap={3} height="100%" justify="between">
                    <VStack gap={2}>
                      <HStack justify="between" align="center" gap={2} wrap="wrap">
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
              </div>
            ))}
          </Grid>
        </VStack>
      </div>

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
