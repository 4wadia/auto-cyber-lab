import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HIL_SCENARIOS } from "../data/hilScenarios";
import { ACL_DATA } from "../data/curriculum";
import type { ViewId } from "../views/OverviewView";

interface JumpItem {
  id: string;
  label: string;
  sub: string;
  view: ViewId;
  scenarioId?: string;
}

const ALL_ITEMS: JumpItem[] = [
  { id: "v-home", label: "00 Overview", sub: "DIN-B binder front cover & live rig", view: "dashboard" },
  { id: "v-hil", label: "01 CAPL & Test Lab", sub: "8 HIL/VEOS scenarios, CAPL, pytest", view: "hil-lab" },
  { id: "v-uds", label: "02 UDS Simulator", sub: "ISO 14229 services & NRC 0x37 lockout", view: "uds-lab" },
  { id: "v-can", label: "03 CAN Decoder", sub: "ISO-TP, bit matrix, DBC scaling", view: "can-lab" },
  { id: "v-tara", label: "04 TARA Builder", sub: "ISO/SAE 21434 4x4 matrix", view: "tara-lab" },
  { id: "v-lib", label: "05 Library", sub: "10 guides + 30 verified 1-click links", view: "library" },
  { id: "v-map", label: "06 Roadmap", sub: "5 ordered Track 03 phases", view: "roadmap" },
  { id: "v-quiz", label: "07 Quiz & Cards", sub: "61 balanced Qs + spaced repetition", view: "practice" },
  { id: "v-notes", label: "08 Notes", sub: "Saved notes & cheat-sheets", view: "notes" },
  { id: "v-me", label: "09 Profile", sub: "Projects, certs, skills, install", view: "portfolio" },
  ...HIL_SCENARIOS.map((s, i) => ({
    id: `sc-${s.id}`,
    label: `HIL ${String(i + 1).padStart(2, "0")}: ${s.title}`,
    sub: s.category,
    view: "hil-lab" as ViewId,
    scenarioId: s.id,
  })),
  ...ACL_DATA.guides.map((g) => ({
    id: `g-${g.id}`,
    label: `Guide: ${g.title}`,
    sub: g.category,
    view: "library" as ViewId,
  })),
];

export function CommandJumper({
  isOpen,
  onOpenChange,
  onSelect,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (view: ViewId, scenarioId?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  const q = query.trim().toLowerCase();
  const hits = q
    ? ALL_ITEMS.filter((it) => (it.label + " " + it.sub).toLowerCase().includes(q)).slice(0, 10)
    : ALL_ITEMS.slice(0, 10);

  useEffect(() => {
    setActiveIndex(0);
  }, [q]);

  useEffect(() => {
    if (!isOpen || !hits.length) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-jumper-idx="${activeIndex}"]`);
    row?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen, hits.length]);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((idx) => (idx + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((idx) => (idx - 1 + hits.length) % hits.length);
    }
  }

  function pick(it: JumpItem | undefined) {
    if (!it) return;
    onSelect(it.view, it.scenarioId);
    onOpenChange(false);
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={520} purpose="form" padding={5}>
      <VStack gap={4}>
        <DialogHeader title="Jump to module or scenario (/)" onOpenChange={onOpenChange} />
        <TextInput
          label="Search views, HIL scenarios, or guides"
          isLabelHidden
          hasAutoFocus
          placeholder="Type uds, capl, fiu, can, quiz, tara..."
          value={query}
          onChange={setQuery}
          onKeyDown={handleKeyDown}
          onEnter={() => pick(hits[activeIndex] ?? hits[0])}
        />
        {hits.length ? (
          <div ref={listRef} className="acl-jumper-scroll">
            <List density="compact" edge="flush">
              {hits.map((it, i) => {
                const isActive = i === activeIndex;
                return (
                  <ListItem
                    key={it.id}
                    data-jumper-idx={i}
                    isSelected={isActive}
                    className={isActive ? "acl-jumper-active" : undefined}
                    label={it.label}
                    description={<Text type="supporting" color="secondary">{it.sub}</Text>}
                    endContent={isActive ? <span className="din-keycap" style={{ flexShrink: 0 }}>Enter</span> : undefined}
                    onClick={() => pick(it)}
                  />
                );
              })}
            </List>
          </div>
        ) : (
          <EmptyState title="No matches" isCompact />
        )}
      </VStack>
    </Dialog>
  );
}
