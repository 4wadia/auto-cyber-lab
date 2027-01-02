import { useRef, useState, type FormEvent } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Link } from "@astryxdesign/core/Link";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ACL_DATA, type StudyNote } from "../data/curriculum";
import { downloadText, safeUrl } from "../utils/storage";

const TOPICS = [
  "HIL / Testing",
  "UDS / CAN",
  "Embedded C",
  "ISO 21434 / AIS",
  "Crypto / AUTOSAR",
  "Pentesting / Fuzzing",
  "Interview / Misc",
];

interface NotesProps {
  notes: StudyNote[];
  onSaveNotes: (next: StudyNote[]) => void;
  isComposerOpen: boolean;
  onComposerOpenChange: (open: boolean) => void;
  onToast: (msg: string) => void;
}

export function NotesView({
  notes,
  onSaveNotes,
  isComposerOpen,
  onComposerOpenChange,
  onToast,
}: NotesProps) {
  const [tab, setTab] = useState("custom");
  const [tabChanged, setTabChanged] = useState(false);
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const q = search.trim().toLowerCase();
  const filtered = notes.filter((n) => {
    const okTopic = topicFilter === "all" || n.topic === topicFilter;
    const okQ =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.body.toLowerCase().includes(q) ||
      n.topic.toLowerCase().includes(q);
    return okTopic && okQ;
  });

  function openNew() {
    setEditingId(null);
    setTitle("");
    setTopic(TOPICS[0]);
    setUrl("");
    setBody("");
    onComposerOpenChange(true);
  }

  function openEdit(n: StudyNote) {
    setEditingId(n.id);
    setTitle(n.title);
    setTopic(n.topic);
    setUrl(n.url || "");
    setBody(n.body);
    onComposerOpenChange(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const entry: StudyNote = {
      id: editingId || `n-${Date.now()}`,
      title: title.trim(),
      topic,
      url: url.trim(),
      body: body.trim(),
      updated: new Date().toISOString().slice(0, 10),
    };
    const idx = notes.findIndex((x) => x.id === entry.id);
    const next = idx >= 0 ? notes.map((x, i) => (i === idx ? entry : x)) : [entry, ...notes];
    onSaveNotes(next);
    onComposerOpenChange(false);
    onToast(editingId ? "Note updated." : "Note saved.");
  }

  function handleDelete(id: string) {
    onSaveNotes(notes.filter((x) => x.id !== id));
    onToast("Note deleted.");
  }

  function handleImport(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error("Expected array");
        const valid: StudyNote[] = parsed
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .filter((x) => typeof x.title === "string" && typeof x.body === "string")
          .map((x, idx) => ({
            id: typeof x.id === "string" && x.id.trim() ? x.id : `n-imp-${Date.now()}-${idx}`,
            title: String(x.title).trim(),
            topic: typeof x.topic === "string" && x.topic.trim() ? x.topic : TOPICS[0],
            url: typeof x.url === "string" ? x.url : "",
            updated: typeof x.updated === "string" ? x.updated : new Date().toISOString().slice(0, 10),
            body: String(x.body),
          }))
          .filter((n) => n.title && n.body);
        if (!valid.length && parsed.length > 0) throw new Error("No valid notes");
        onSaveNotes(valid);
        onToast(`Imported ${valid.length} notes.`);
      } catch {
        onToast("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <VStack gap={5}>
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={1}>
          <Heading level={1}>Notes</Heading>
          <Text color="secondary">Built-in cheat-sheets and your own saved material.</Text>
        </VStack>
        <HStack gap={2} wrap="wrap">
          <Button label="Add Note" variant="primary" onClick={openNew} />
          <Button
            label="Export JSON"
            variant="secondary"
            onClick={() => {
              downloadText("autocyberlab-notes.json", JSON.stringify(notes, null, 2), "application/json");
              onToast("Exported notes JSON.");
            }}
          />
          <Button label="Import JSON" variant="secondary" onClick={() => fileRef.current?.click()} />
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              handleImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </HStack>
      </HStack>

      <SegmentedControl
        label="Notes view"
        value={tab}
        onChange={(v) => {
          if (v !== tab) setTabChanged(true);
          setTab(v);
        }}
      >
        <SegmentedControlItem value="custom" label="My Notes" />
        <SegmentedControlItem value="cheatsheets" label="Cheat-Sheets" />
      </SegmentedControl>

      <div key={tab} className={tabChanged ? "acl-view-enter" : undefined}>
      {tab === "custom" ? (
        <VStack gap={4}>
          <HStack gap={3} wrap="wrap" align="center">
            <div style={{ flex: 1, minWidth: 160 }}>
              <TextInput
                label="Search notes"
                isLabelHidden
                type="search"
                placeholder="Search"
                value={search}
                onChange={setSearch}
              />
            </div>
            <Selector
              label="Filter by topic"
              isLabelHidden
              options={[{ value: "all", label: "All Topics" }, ...TOPICS.map((t) => ({ value: t, label: t }))]}
              value={topicFilter}
              onChange={(v) => setTopicFilter(v ?? "all")}
            />
          </HStack>

          {filtered.length ? (
            <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
              {filtered.map((n) => {
                const href = safeUrl(n.url);
                return (
                  <Card key={n.id} padding={5} elevation="low">
                    <VStack gap={3}>
                      <HStack justify="between" align="center" gap={2}>
                        <Badge variant="neutral" label={n.topic} />
                        <Text type="code" color="secondary">
                          {n.updated}
                        </Text>
                      </HStack>
                      <Heading level={3}>{n.title}</Heading>
                      {href && (
                        <Link href={href} isExternalLink hasUnderline>
                          {href}
                        </Link>
                      )}
                      <CodeBlock code={n.body.trim()} title="Note" width="100%" isWrapped hasLanguageLabel={false} />
                      <HStack justify="between" align="center">
                        <Text type="supporting" color="secondary">
                          Saved locally
                        </Text>
                        <HStack gap={2}>
                          <Button label="Edit" variant="secondary" size="sm" onClick={() => openEdit(n)} />
                          <Button
                            label="Delete"
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(n.id)}
                          />
                        </HStack>
                      </HStack>
                    </VStack>
                  </Card>
                );
              })}
            </Grid>
          ) : (
            <EmptyState
              title="No matching notes"
              description="Click Add Note to save your own commands or takeaways."
              isCompact
            />
          )}
        </VStack>
      ) : (
        <VStack gap={4}>
          {ACL_DATA.cheatsheets.map((c) => (
            <Card key={c.title} padding={5} elevation="low">
              <VStack gap={3}>
                <Heading level={3}>{c.title}</Heading>
                <CodeBlock code={c.content.trim()} title="Reference" width="100%" isWrapped hasLanguageLabel={false} />
              </VStack>
            </Card>
          ))}
        </VStack>
      )}
      </div>

      <Dialog isOpen={isComposerOpen} onOpenChange={onComposerOpenChange} width={560} purpose="form" padding={5}>
        <VStack gap={4}>
          <DialogHeader
            title={editingId ? "Edit Note" : "Add Note"}
            onOpenChange={onComposerOpenChange}
          />
          <form onSubmit={handleSubmit}>
            <VStack gap={3}>
              <Grid columns={{ minWidth: 200, max: 2 }} gap={3}>
                <TextInput
                  label="Title"
                  isRequired
                  placeholder="ISO-TP Flow Control Notes"
                  value={title}
                  onChange={setTitle}
                />
                <Selector
                  label="Topic"
                  options={TOPICS}
                  value={topic}
                  onChange={(v) => setTopic(v ?? TOPICS[0])}
                />
              </Grid>
              <TextInput
                label="Resource URL"
                type="url"
                isOptional
                placeholder="https://..."
                value={url}
                onChange={setUrl}
              />
              <TextArea
                label="Content & Commands"
                isRequired
                rows={7}
                placeholder="Write summaries, candump commands, NRC takeaways, or interview points"
                value={body}
                onChange={setBody}
              />
              <HStack justify="end" gap={2}>
                <Button label="Cancel" variant="secondary" onClick={() => onComposerOpenChange(false)} />
                <Button label="Save" type="submit" variant="primary" />
              </HStack>
            </VStack>
          </form>
        </VStack>
      </Dialog>
    </VStack>
  );
}
