import { useEffect, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { AppShell } from "@astryxdesign/core/AppShell";
import { TopNav } from "@astryxdesign/core/TopNav";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Link } from "@astryxdesign/core/Link";
import { Banner } from "@astryxdesign/core/Banner";
import { Text } from "@astryxdesign/core/Text";
import { themes, defaultThemeSlug } from "../astryx-themes";
import { ACL_DATA, type StudyNote, type TaraEntry } from "./data/curriculum";
import { LS, loadJSON, saveJSON } from "./utils/storage";
import { OverviewView, type ViewId } from "./views/OverviewView";
import { RoadmapView } from "./views/RoadmapView";
import { LibraryView } from "./views/LibraryView";
import { NotesView } from "./views/NotesView";
import { UdsLabView } from "./views/UdsLabView";
import { CanLabView } from "./views/CanLabView";
import { TaraView } from "./views/TaraView";
import { PracticeView } from "./views/PracticeView";
import { ProfileView } from "./views/ProfileView";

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

export function App() {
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
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    function onBeforeInstall(e: Event) {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setInstallPrompt(null);
      showToast("AutoCyberLab installed.");
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function showToast(msg: string) {
    setToastMsg(msg);
  }

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  function cycleTheme() {
    const next = THEME_MODES[(THEME_MODES.indexOf(themeMode) + 1) % THEME_MODES.length];
    setThemeMode(next);
    try {
      localStorage.setItem(LS.theme, next);
    } catch {}
    showToast(`Appearance: ${THEME_LABELS[next]}`);
  }

  function handleNavigate(next: ViewId) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSaveNotes(next: StudyNote[]) {
    setNotes(next);
    if (!saveJSON(LS.notes, next)) showToast("Storage full or blocked in this browser.");
  }

  function handleSaveTara(next: TaraEntry[]) {
    setTaraRows(next);
    if (!saveJSON(LS.tara, next)) showToast("Storage full or blocked in this browser.");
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
    showToast("Roadmap checklist reset.");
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
      header={<SideNavHeading heading="AutoCyberLab" subheading="Parth Wadia" />}
      footer={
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
      }
    >
      <SideNavSection title="Study">
        <SideNavItem label="Overview" isSelected={view === "dashboard"} onClick={() => handleNavigate("dashboard")} />
        <SideNavItem label="Roadmap" isSelected={view === "roadmap"} onClick={() => handleNavigate("roadmap")} />
        <SideNavItem label="Library" isSelected={view === "library"} onClick={() => handleNavigate("library")} />
        <SideNavItem label="Notes" isSelected={view === "notes"} onClick={() => handleNavigate("notes")} />
      </SideNavSection>
      <SideNavSection title="Interactive Labs">
        <SideNavItem label="UDS Simulator" isSelected={view === "uds-lab"} onClick={() => handleNavigate("uds-lab")} />
        <SideNavItem label="CAN Decoder" isSelected={view === "can-lab"} onClick={() => handleNavigate("can-lab")} />
        <SideNavItem label="TARA Builder" isSelected={view === "tara-lab"} onClick={() => handleNavigate("tara-lab")} />
      </SideNavSection>
      <SideNavSection title="Prep & Profile">
        <SideNavItem label="Quiz & Cards" isSelected={view === "practice"} onClick={() => handleNavigate("practice")} />
        <SideNavItem label="Profile" isSelected={view === "portfolio"} onClick={() => handleNavigate("portfolio")} />
      </SideNavSection>
    </SideNav>
  );

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={themeMode}>
      <AppShell
        variant="elevated"
        height="fill"
        contentPadding={6}
        sideNav={sideNavContent}
        banner={
          toastMsg ? (
            <Banner status="info" title={toastMsg} />
          ) : undefined
        }
        topNav={
          <TopNav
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
                  variant="ghost"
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
        <VStack maxWidth={1160} width="100%" gap={6}>
          {view === "dashboard" && (
            <OverviewView
              roadmapDone={roadmapDone}
              roadmapTotal={allRoadmapIds.length}
              notesCount={notes.length}
              taraCount={taraRows.length}
              bestScore={bestScore}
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
              onToast={showToast}
            />
          )}
          {view === "uds-lab" && <UdsLabView onToast={showToast} />}
          {view === "can-lab" && <CanLabView onToast={showToast} />}
          {view === "tara-lab" && (
            <TaraView rows={taraRows} onSaveRows={handleSaveTara} onToast={showToast} />
          )}
          {view === "practice" && (
            <PracticeView bestScore={bestScore} onUpdateBest={handleUpdateBest} />
          )}
          {view === "portfolio" && <ProfileView onNavigate={handleNavigate} />}
        </VStack>
      </AppShell>
    </Theme>
  );
}
