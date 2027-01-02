import { useEffect, useRef, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { LayerProvider } from "@astryxdesign/core/Layer";
import { useToast } from "@astryxdesign/core/Toast";
import { AppShell } from "@astryxdesign/core/AppShell";
import { TopNav } from "@astryxdesign/core/TopNav";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Center } from "@astryxdesign/core/Center";
import { Text } from "@astryxdesign/core/Text";
import { autoCyberTheme } from "./theme";
import { ACL_DATA, type StudyNote, type TaraEntry } from "./data/curriculum";
import { LS, loadJSON, saveJSON } from "./utils/storage";
import { OverviewView, type ViewId } from "./views/OverviewView";
import { RoadmapView } from "./views/RoadmapView";
import { LibraryView } from "./views/LibraryView";
import { NotesView } from "./views/NotesView";
import { HilLabView } from "./views/HilLabView";
import { UdsLabView } from "./views/UdsLabView";
import { CanLabView } from "./views/CanLabView";
import { TaraView } from "./views/TaraView";
import { PracticeView } from "./views/PracticeView";
import { ProfileView } from "./views/ProfileView";
import { MobilePillNav } from "./components/MobilePillNav";
import { CommandJumper } from "./components/CommandJumper";
import { HIL_SCENARIOS } from "./data/hilScenarios";
import { useMediaQuery } from "./utils/useMediaQuery";

type ThemeMode = "system" | "light" | "dark";
const THEME_MODES: ThemeMode[] = ["system", "light", "dark"];
const THEME_LABELS: Record<ThemeMode, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

const VIEW_TITLES: Record<ViewId, string> = {
  dashboard: "Overview",
  roadmap: "Roadmap",
  library: "Library",
  notes: "Notes",
  "hil-lab": "CAPL & Test Lab",
  "uds-lab": "UDS Simulator",
  "can-lab": "CAN Decoder",
  "tara-lab": "TARA Builder",
  practice: "Quiz & Cards",
  portfolio: "Profile",
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function AppInner({ isDesktop }: { isDesktop: boolean }) {
  const showToast = useToast();
  const topAnchorRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewId>("dashboard");
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(LS.theme) as ThemeMode | null;
      return saved && THEME_MODES.includes(saved) ? saved : "system";
    } catch {
      return "system";
    }
  });
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() => loadJSON(LS.roadmap, {}));
  const [notes, setNotes] = useState<StudyNote[]>(() => loadJSON(LS.notes, ACL_DATA.defaultNotes));
  const [taraRows, setTaraRows] = useState<TaraEntry[]>(() => loadJSON(LS.tara, ACL_DATA.defaultTara));
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(LS.bestScore));
      return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
    } catch {
      return 0;
    }
  });
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [isJumperOpen, setIsJumperOpen] = useState(false);
  const [hilVerdicts, setHilVerdicts] = useState<Record<string, "PASS" | "FAIL">>({});
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(HIL_SCENARIOS[0].id);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);
  const matrixCellRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dueCellRef = useRef<HTMLButtonElement | null>(null);
  const prevDueRef = useRef<number | null>(null);

  function notify(msg: string) {
    showToast({ body: msg, uniqueID: "acl-status", autoHideDuration: 2400 });
  }

  // Global "/" or Cmd/Ctrl+K fuzzy jumper (stolen from Contender D)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement | null)?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsJumperOpen((o) => !o);
      } else if (e.key === "/" && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setIsJumperOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Keep browser status bar / PWA chrome color matched to the active DIN-B appearance
  useEffect(() => {
    const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    metas.forEach((meta) => {
      const media = meta.getAttribute("media");
      const isDark = themeMode === "dark" || (themeMode === "system" && Boolean(media?.includes("dark")));
      meta.setAttribute("content", isDark ? "#161614" : "#F1EFE9");
    });
  }, [themeMode]);

  useEffect(() => {
    function onBeforeInstall(e: Event) {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setInstallPrompt(null);
      notify("AutoCyberLab installed");
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function cycleTheme() {
    const next = THEME_MODES[(THEME_MODES.indexOf(themeMode) + 1) % THEME_MODES.length];
    setThemeMode(next);
    try {
      localStorage.setItem(LS.theme, next);
    } catch {}
    notify(`Appearance: ${THEME_LABELS[next]}`);
  }

  function handleNavigate(next: ViewId) {
    if (next !== view) setHasNavigated(true);
    setView(next);
    window.requestAnimationFrame(() => {
      topAnchorRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
      window.scrollTo({ top: 0, behavior: "auto" });
      // Also reset AppShell's internal main scroll region if present
      const mainEl = topAnchorRef.current?.closest('[role="main"]') as HTMLElement | null;
      if (mainEl) mainEl.scrollTop = 0;
    });
  }

  function flashMatrixCell(id: string, verdict: "PASS" | "FAIL") {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.requestAnimationFrame(() => {
      const el = matrixCellRefs.current[id];
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      if (verdict === "PASS") {
        el.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.16)" },
            { transform: "scale(1)" },
          ],
          { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
        );
      } else {
        el.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-3px)" },
            { transform: "translateX(3px)" },
            { transform: "translateX(-1.5px)" },
            { transform: "translateX(0)" },
          ],
          { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
        );
      }
    });
  }

  function handleSaveNotes(next: StudyNote[]) {
    setNotes(next);
    if (!saveJSON(LS.notes, next)) notify("Storage full or blocked in this browser");
  }

  function handleSaveTara(next: TaraEntry[]) {
    setTaraRows(next);
    if (!saveJSON(LS.tara, next)) notify("Storage full or blocked in this browser");
  }

  function handleToggleRoadmap(id: string, checked: boolean) {
    const next = { ...doneMap, [id]: checked };
    setDoneMap(next);
    saveJSON(LS.roadmap, next);
  }

  function handleResetRoadmap() {
    setDoneMap({});
    try {
      localStorage.removeItem(LS.roadmap);
    } catch {}
    notify("Roadmap checklist reset");
  }

  async function handleInstall() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallPrompt(null);
  }

  function handleUpdateBest(pct: number) {
    setBestScore(pct);
    try {
      localStorage.setItem(LS.bestScore, String(pct));
    } catch {}
  }

  const allRoadmapIds = ACL_DATA.roadmap.flatMap((p) => p.items.map((i) => i.id));
  const roadmapDone = allRoadmapIds.filter((id) => doneMap[id]).length;
  const hilPassedCount = Object.values(hilVerdicts).filter((v) => v === "PASS").length;
  const srMap = loadJSON<Record<string, { dueAt: number }>>(LS.sr, {});
  const dueQuizCount = ACL_DATA.quizBank.filter((q) => {
    const e = srMap[q.q];
    return !e || e.dueAt <= Date.now();
  }).length;

  useEffect(() => {
    if (prevDueRef.current === null) {
      prevDueRef.current = dueQuizCount;
      return;
    }
    if (prevDueRef.current === dueQuizCount) return;
    prevDueRef.current = dueQuizCount;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = dueCellRef.current;
    if (!el) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.1)" },
        { transform: "scale(1)" },
      ],
      { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }, [dueQuizCount]);

  function spineDot(state: "mastered" | "due" | "idle") {
    return <span className="din-spine-dot" data-state={state} aria-hidden="true" />;
  }

  const sideNavContent = (
    <SideNav
      collapsible
      header={<SideNavHeading heading="AutoCyberLab" subheading="DIN-B · Track 03" />}
    >
      <SideNavSection title="Manual">
        <SideNavItem label="00 Overview" isSelected={view === "dashboard"} onClick={() => handleNavigate("dashboard")} />
        <SideNavItem
          label="05 Library"
          endContent={spineDot("idle")}
          isSelected={view === "library"}
          onClick={() => handleNavigate("library")}
        />
        <SideNavItem
          label="06 Roadmap"
          endContent={spineDot(roadmapDone === allRoadmapIds.length ? "mastered" : roadmapDone > 0 ? "due" : "idle")}
          isSelected={view === "roadmap"}
          onClick={() => handleNavigate("roadmap")}
        />
        <SideNavItem label="08 Notes" isSelected={view === "notes"} onClick={() => handleNavigate("notes")} />
      </SideNavSection>
      <SideNavSection title="Test Bench">
        <SideNavItem
          label="01 CAPL & Test"
          endContent={spineDot(hilPassedCount === HIL_SCENARIOS.length ? "mastered" : Object.values(hilVerdicts).includes("FAIL") ? "due" : "idle")}
          isSelected={view === "hil-lab"}
          onClick={() => handleNavigate("hil-lab")}
        />
        <SideNavItem label="02 UDS Sim" isSelected={view === "uds-lab"} onClick={() => handleNavigate("uds-lab")} />
        <SideNavItem label="03 CAN Decode" isSelected={view === "can-lab"} onClick={() => handleNavigate("can-lab")} />
        <SideNavItem label="04 TARA" isSelected={view === "tara-lab"} onClick={() => handleNavigate("tara-lab")} />
      </SideNavSection>
      <SideNavSection title="Recall & Profile">
        <SideNavItem
          label="07 Quiz & Cards"
          endContent={spineDot(dueQuizCount === 0 ? "mastered" : "due")}
          isSelected={view === "practice"}
          onClick={() => handleNavigate("practice")}
        />
        <SideNavItem label="09 Profile" isSelected={view === "portfolio"} onClick={() => handleNavigate("portfolio")} />
      </SideNavSection>
    </SideNav>
  );

  const isPrimaryMobileView = ["dashboard", "hil-lab", "library", "practice", "portfolio"].includes(view);

  return (
    <Theme theme={autoCyberTheme} mode={themeMode}>
      <AppShell
        variant="surface"
        height="fill"
        contentPadding={isDesktop ? 6 : 4}
        mobileNav={false}
        sideNav={isDesktop ? sideNavContent : undefined}
        topNav={
          <TopNav
            startContent={
              !isDesktop && !isPrimaryMobileView ? (
                <Button
                  label="Back"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleNavigate("dashboard")}
                />
              ) : undefined
            }
            heading={<Text weight="semibold">{VIEW_TITLES[view]}</Text>}
            endContent={
              <HStack gap={2} align="center" wrap="wrap" justify="end">
                {isDesktop && installPrompt && (
                  <Button
                    label="Install"
                    variant="primary"
                    size="sm"
                    onClick={handleInstall}
                  />
                )}
                <Button label={THEME_LABELS[themeMode]} variant="secondary" size="sm" onClick={cycleTheme} />
                <Button label="/" variant="secondary" size="sm" onClick={() => setIsJumperOpen(true)} />
                {isDesktop && (
                  <Button
                    label="Add Note"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      handleNavigate("notes");
                      setIsComposerOpen(true);
                    }}
                  />
                )}
              </HStack>
            }
          />
        }
      >
        <Center axis="horizontal" width="100%">
          <div
            ref={topAnchorRef}
            style={{
              width: "100%",
              maxWidth: 1120,
              paddingBottom: isDesktop ? 32 : "calc(112px + env(safe-area-inset-bottom, 0px))",
              cursor: "default",
            }}
          >
            <VStack width="100%" gap={5}>
              {/* Persistent 32px Live Test-Matrix Strip (stolen from Contender D) */}
              <div
                className="din-matrix-strip"
                role="region"
                aria-label="Live HIL test matrix"
                style={{
                  border: "1px solid var(--color-border)",
                  padding: "8px 12px",
                  gap: 8,
                }}
              >
                <span style={{ flexShrink: 0 }}>
                  <Text type="code" color="secondary">
                    HIL
                  </Text>
                </span>
                {HIL_SCENARIOS.map((sc, i) => {
                  const st = hilVerdicts[sc.id];
                  return (
                    <button
                      key={sc.id}
                      ref={(el) => {
                        matrixCellRefs.current[sc.id] = el;
                      }}
                      type="button"
                      className="din-matrix-cell"
                      data-state={st || "IDLE"}
                      title={`${sc.title}${st ? ` (${st})` : ""}`}
                      onClick={() => {
                        setSelectedScenarioId(sc.id);
                        handleNavigate("hil-lab");
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </button>
                  );
                })}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginLeft: "auto",
                    paddingLeft: 8,
                    flexShrink: 0,
                  }}
                >
                  <button
                    ref={dueCellRef}
                    type="button"
                    className="din-matrix-cell"
                    data-state={dueQuizCount === 0 ? "PASS" : "IDLE"}
                    title="Jump to Quiz & Cards"
                    style={{ padding: "0 8px" }}
                    onClick={() => handleNavigate("practice")}
                  >
                    Q:{dueQuizCount}
                  </button>
                  <button
                    type="button"
                    className="din-matrix-cell"
                    title="Open quick jump (/)"
                    style={{ padding: "0 8px" }}
                    onClick={() => setIsJumperOpen(true)}
                  >
                    Jump /
                  </button>
                </div>
              </div>
              <div key={view} className={hasNavigated ? "acl-view-enter" : undefined} style={{ width: "100%" }}>
                {view === "dashboard" && (
                  <OverviewView
                    isDesktop={isDesktop}
                    roadmapDone={roadmapDone}
                    roadmapTotal={allRoadmapIds.length}
                    notesCount={notes.length}
                    taraCount={taraRows.length}
                    hilPassedCount={hilPassedCount}
                    dueQuizCount={dueQuizCount}
                    bestScore={bestScore}
                    themeMode={themeMode}
                    onNavigate={handleNavigate}
                  />
                )}
                {view === "roadmap" && (
                  <RoadmapView
                    doneMap={doneMap}
                    onToggle={handleToggleRoadmap}
                    onReset={handleResetRoadmap}
                  />
                )}
                {view === "library" && <LibraryView />}
                {view === "notes" && (
                  <NotesView
                    notes={notes}
                    onSaveNotes={handleSaveNotes}
                    isComposerOpen={isComposerOpen}
                    onComposerOpenChange={setIsComposerOpen}
                    onToast={notify}
                  />
                )}
                {view === "hil-lab" && (
                  <HilLabView
                    themeMode={themeMode}
                    selectedScenarioId={selectedScenarioId}
                    onSelectScenario={setSelectedScenarioId}
                    onRecordVerdict={(id, verdict) => {
                      setHilVerdicts((prev) => ({ ...prev, [id]: verdict }));
                      flashMatrixCell(id, verdict);
                    }}
                    onToast={notify}
                  />
                )}
                {view === "uds-lab" && <UdsLabView onToast={notify} />}
                {view === "can-lab" && <CanLabView onToast={notify} />}
                {view === "tara-lab" && (
                  <TaraView rows={taraRows} onSaveRows={handleSaveTara} onToast={notify} />
                )}
                {view === "practice" && (
                  <PracticeView bestScore={bestScore} onUpdateBest={handleUpdateBest} />
                )}
                {view === "portfolio" && (
                  <ProfileView
                    onNavigate={handleNavigate}
                    canInstall={Boolean(installPrompt)}
                    onInstall={handleInstall}
                  />
                )}
              </div>
            </VStack>
          </div>
        </Center>
      </AppShell>
      <CommandJumper
        isOpen={isJumperOpen}
        onOpenChange={setIsJumperOpen}
        onSelect={(targetView, scenarioId) => {
          if (scenarioId) setSelectedScenarioId(scenarioId);
          handleNavigate(targetView);
        }}
      />
      {!isDesktop && <MobilePillNav activeView={view} onNavigate={handleNavigate} />}
    </Theme>
  );
}

export function App() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  return (
    <LayerProvider inset={{ blockEnd: isDesktop ? 0 : 84 }}>
      <AppInner isDesktop={isDesktop} />
    </LayerProvider>
  );
}
