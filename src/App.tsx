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
  const [bestScore, setBestScore] = useState<number>(() => Number(localStorage.getItem(LS.bestScore) || 0));
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  function notify(msg: string) {
    showToast({ body: msg, uniqueID: "acl-status", autoHideDuration: 2400 });
  }

  // Keep browser status bar / PWA chrome color matched to the active appearance
  useEffect(() => {
    const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    metas.forEach((meta) => {
      const media = meta.getAttribute("media");
      if (themeMode === "light") meta.setAttribute("content", "#f5f6f8");
      else if (themeMode === "dark") meta.setAttribute("content", "#16181d");
      else if (media?.includes("dark")) meta.setAttribute("content", "#16181d");
      else meta.setAttribute("content", "#f5f6f8");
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
    setView(next);
    window.requestAnimationFrame(() => {
      topAnchorRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
      window.scrollTo({ top: 0, behavior: "auto" });
      // Also reset AppShell's internal main scroll region if present
      const mainEl = topAnchorRef.current?.closest('[role="main"]') as HTMLElement | null;
      if (mainEl) mainEl.scrollTop = 0;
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

  function handleUpdateBest(pct: number) {
    setBestScore(pct);
    try {
      localStorage.setItem(LS.bestScore, String(pct));
    } catch {}
  }

  const allRoadmapIds = ACL_DATA.roadmap.flatMap((p) => p.items.map((i) => i.id));
  const roadmapDone = allRoadmapIds.filter((id) => doneMap[id]).length;

  const sideNavContent = (
    <SideNav
      collapsible
      header={<SideNavHeading heading="AutoCyberLab" subheading="Track 03: AutoHIL" />}
    >
      <SideNavSection title="Track 03: AutoHIL">
        <SideNavItem label="Overview" isSelected={view === "dashboard"} onClick={() => handleNavigate("dashboard")} />
        <SideNavItem label="Roadmap" isSelected={view === "roadmap"} onClick={() => handleNavigate("roadmap")} />
        <SideNavItem label="Library" isSelected={view === "library"} onClick={() => handleNavigate("library")} />
        <SideNavItem label="Notes" isSelected={view === "notes"} onClick={() => handleNavigate("notes")} />
      </SideNavSection>
      <SideNavSection title="Test & Validation Labs">
        <SideNavItem label="CAPL & Test Lab" isSelected={view === "hil-lab"} onClick={() => handleNavigate("hil-lab")} />
        <SideNavItem label="UDS Simulator" isSelected={view === "uds-lab"} onClick={() => handleNavigate("uds-lab")} />
        <SideNavItem label="CAN Decoder" isSelected={view === "can-lab"} onClick={() => handleNavigate("can-lab")} />
        <SideNavItem label="TARA Builder" isSelected={view === "tara-lab"} onClick={() => handleNavigate("tara-lab")} />
      </SideNavSection>
      <SideNavSection title="Job Prep">
        <SideNavItem label="Quiz & Cards" isSelected={view === "practice"} onClick={() => handleNavigate("practice")} />
        <SideNavItem label="Profile" isSelected={view === "portfolio"} onClick={() => handleNavigate("portfolio")} />
      </SideNavSection>
    </SideNav>
  );

  const isPrimaryMobileView = ["dashboard", "library", "hil-lab", "uds-lab", "practice"].includes(view);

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
              <HStack gap={2} align="center">
                {installPrompt && (
                  <Button
                    label="Install"
                    variant="primary"
                    size="sm"
                    onClick={async () => {
                      await installPrompt.prompt();
                      const { outcome } = await installPrompt.userChoice;
                      if (outcome === "accepted") setInstallPrompt(null);
                    }}
                  />
                )}
                <Button label={THEME_LABELS[themeMode]} variant="secondary" size="sm" onClick={cycleTheme} />
                <Button
                  label="Add Note"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    handleNavigate("notes");
                    setIsComposerOpen(true);
                  }}
                />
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
              paddingBottom: isDesktop ? 32 : 112,
              cursor: "default",
            }}
          >
            <div key={view} className="acl-view-enter">
              <VStack width="100%" gap={6}>
              {view === "dashboard" && (
                <OverviewView
                  roadmapDone={roadmapDone}
                  roadmapTotal={allRoadmapIds.length}
                  notesCount={notes.length}
                  taraCount={taraRows.length}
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
            {view === "hil-lab" && <HilLabView onToast={notify} />}
            {view === "uds-lab" && <UdsLabView onToast={notify} />}
            {view === "can-lab" && <CanLabView onToast={notify} />}
            {view === "tara-lab" && (
              <TaraView rows={taraRows} onSaveRows={handleSaveTara} onToast={notify} />
            )}
            {view === "practice" && (
              <PracticeView bestScore={bestScore} onUpdateBest={handleUpdateBest} />
            )}
            {view === "portfolio" && <ProfileView onNavigate={handleNavigate} />}
              </VStack>
            </div>
          </div>
        </Center>
      </AppShell>
      {!isDesktop && <MobilePillNav activeView={view} onNavigate={handleNavigate} />}
    </Theme>
  );
}

export function App() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  return (
    <LayerProvider inset={{ blockEnd: isDesktop ? 0 : 80 }}>
      <AppInner isDesktop={isDesktop} />
    </LayerProvider>
  );
}
