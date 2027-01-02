import { useEffect, useRef, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ACL_DATA, type QuizQuestion } from "../data/curriculum";
import { LS, loadJSON, saveJSON } from "../utils/storage";
import { useMediaQuery } from "../utils/useMediaQuery";
import { RichText } from "../components/RichText";

interface SrEntry {
  box: number;
  dueAt: number;
}

type SrMap = Record<string, SrEntry>;

const SR_INTERVALS_MS = [0, 86400000, 3 * 86400000, 7 * 86400000, 21 * 86400000];
const SR_LABELS = ["now", "1d", "3d", "7d", "21d"];

const BASE_TOPICS = [
  { value: "HIL / Testing", label: "HIL / VEOS / CAPL / pytest" },
  { value: "UDS / CAN", label: "UDS / CAN / FD / LIN / Eth" },
  { value: "Formats & Tooling", label: "Formats & dSPACE/HIL" },
  { value: "ISO 21434 / AIS", label: "ISO 21434 / AIS" },
  { value: "Crypto / AUTOSAR", label: "Crypto / AUTOSAR" },
  { value: "Embedded C", label: "C & Embedded C++" },
  { value: "Pentesting / Hardware", label: "Pentesting / Python / HW" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepareQuestion(q: QuizQuestion): QuizQuestion {
  const order = shuffle(q.options.map((text, idx) => ({ text, isRight: idx === q.ans })));
  return {
    ...q,
    options: order.map((o) => o.text),
    ans: order.findIndex((o) => o.isRight),
  };
}

function isDue(sr: SrMap, key: string, now: number): boolean {
  const entry = sr[key];
  return !entry || entry.dueAt <= now;
}

function nextBoxFor(sr: SrMap, key: string, correct: boolean): number {
  if (!correct) return 0;
  return Math.min((sr[key]?.box ?? 0) + 1, SR_INTERVALS_MS.length - 1);
}

interface PracticeProps {
  bestScore: number;
  onUpdateBest: (pct: number) => void;
}

export function PracticeView({ bestScore, onUpdateBest }: PracticeProps) {
  const isWide = useMediaQuery("(min-width: 640px)");
  const [mode, setMode] = useState("quiz");
  const [modeChanged, setModeChanged] = useState(false);
  const [topic, setTopic] = useState("all");
  const [sr, setSr] = useState<SrMap>(() => loadJSON<SrMap>(LS.sr, {}));
  const [now, setNow] = useState(() => Date.now());
  const [deck, setDeck] = useState<QuizQuestion[]>(() => shuffle(ACL_DATA.quizBank).map(prepareQuestion));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [cardMotion, setCardMotion] = useState<"idle" | "flip" | "next" | "prev">("idle");
  const [openBugs, setOpenBugs] = useState<Record<string, boolean>>({});
  const dueBadgeRef = useRef<HTMLSpanElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const cardShellRef = useRef<HTMLDivElement>(null);
  const prevDueRef = useRef<number | null>(null);
  const prevScoreRef = useRef<number | null>(null);

  const dueCount = ACL_DATA.quizBank.filter((x) => isDue(sr, x.q, now)).length;

  useEffect(() => {
    if (prevDueRef.current === null) {
      prevDueRef.current = dueCount;
      return;
    }
    if (prevDueRef.current === dueCount) return;
    prevDueRef.current = dueCount;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    dueBadgeRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }],
      { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }, [dueCount]);

  useEffect(() => {
    if (prevScoreRef.current === null) {
      prevScoreRef.current = score;
      return;
    }
    if (prevScoreRef.current === score) return;
    prevScoreRef.current = score;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    scoreRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
      { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  }, [score]);

  function triggerCardFlip(nextFlipped: boolean) {
    setCardMotion("flip");
    setFlipped(nextFlipped);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && cardShellRef.current) {
      cardShellRef.current.getAnimations().forEach((a) => a.cancel());
      cardShellRef.current.animate(
        [
          { transform: "perspective(900px) scaleX(0.975)" },
          { transform: "perspective(900px) scaleX(1)" },
        ],
        { duration: 190, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
      );
    }
  }
  const topics = [
    { value: "all", label: `All Topics (${ACL_DATA.quizBank.length})` },
    { value: "due", label: `Due for Review (${dueCount})` },
    ...BASE_TOPICS,
  ];

  function grade(key: string, correct: boolean) {
    const ts = Date.now();
    const box = nextBoxFor(sr, key, correct);
    const updated: SrMap = { ...sr, [key]: { box, dueAt: ts + SR_INTERVALS_MS[box] } };
    setSr(updated);
    setNow(ts);
    saveJSON(LS.sr, updated);
  }

  function rebuild(nextTopic = topic) {
    const ts = Date.now();
    setNow(ts);
    const base =
      nextTopic === "all"
        ? ACL_DATA.quizBank
        : nextTopic === "due"
          ? ACL_DATA.quizBank.filter((x) => isDue(sr, x.q, ts))
          : ACL_DATA.quizBank.filter((x) => x.topic === nextTopic);
    setDeck(shuffle(base).map(prepareQuestion));
    setQIdx(0);
    setScore(0);
    setPicked(null);
    setCardMotion("idle");
    setFlipped(false);
  }

  const current = deck[qIdx];
  const nextLabel = current ? SR_LABELS[nextBoxFor(sr, current.q, true)] : "1d";

  // Keyboard shortcuts (stolen from Contender D): 1-4 answer, Space/Enter next or flip
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !current) return;
      if (mode === "quiz" && qIdx < deck.length) {
        if (picked === null && ["1", "2", "3", "4"].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < current.options.length) {
            e.preventDefault();
            const hit = idx === current.ans;
            setPicked(idx);
            if (hit) setScore((s) => s + 1);
            grade(current.q, hit);
          }
        } else if (picked !== null && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          if (qIdx + 1 === deck.length) {
            const pct = Math.round((score / deck.length) * 100);
            if (pct > bestScore) onUpdateBest(pct);
          }
          setPicked(null);
          setQIdx((i) => i + 1);
        }
      } else if (mode === "flashcards") {
        if (!flipped && e.key === " ") {
          e.preventDefault();
          triggerCardFlip(true);
        } else if (flipped && e.key === "1") {
          e.preventDefault();
          grade(current.q, false);
          setCardMotion("next");
          setFlipped(false);
          setQIdx((i) => (i + 1) % deck.length);
        } else if (flipped && e.key === "2") {
          e.preventDefault();
          grade(current.q, true);
          setCardMotion("next");
          setFlipped(false);
          setQIdx((i) => (i + 1) % deck.length);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, current, picked, flipped, qIdx, deck.length, score, bestScore]);

  return (
    <VStack gap={5}>
      <VStack gap={1}>
        <HStack justify="between" align="center" gap={2} wrap="wrap">
          <Heading level={1}>Quiz &amp; Cards</Heading>
          <HStack gap={2} align="center">
            <span ref={dueBadgeRef} style={{ display: "inline-flex" }}>
              <Badge className="acl-tabular" variant="neutral" label={`Due: ${dueCount}`} />
            </span>
            <Badge className="acl-tabular" variant="neutral" label={`Best: ${bestScore}%`} />
          </HStack>
        </HStack>
        <Text color="secondary">Interview drills across AutoHIL, VEOS, CAPL, pytest, UDS, CAN FD, ISO 21434, and Embedded C. Options shuffle every run and missed items stay due.</Text>
      </VStack>

      <HStack gap={3} wrap="wrap" align="end">
        <SegmentedControl
          label="Practice mode"
          value={mode}
          onChange={(v) => {
            if (v !== mode) setModeChanged(true);
            setMode(v);
            setQIdx(0);
            setCardMotion("idle");
            setFlipped(false);
          }}
        >
          <SegmentedControlItem value="quiz" label="Quiz" />
          <SegmentedControlItem value="flashcards" label="Flashcards" />
          <SegmentedControlItem value="bugs" label="Spot Bug" />
        </SegmentedControl>
        {mode !== "bugs" && (
          <>
            <Selector
              label="Filter topic"
              isLabelHidden
              options={topics}
              value={topic}
              onChange={(v) => {
                const next = v ?? "all";
                setTopic(next);
                rebuild(next);
              }}
            />
            <Button label="Shuffle" variant="secondary" onClick={() => rebuild(topic)} />
          </>
        )}
      </HStack>

      <div key={mode} className={modeChanged ? "acl-view-enter" : undefined}>
      {mode === "quiz" && (
        <Card padding={5} elevation="low">
          {!deck.length ? (
            <EmptyState
              title={topic === "due" ? "All caught up" : "No questions in this topic"}
              description={topic === "due" ? "No questions due right now. Pick another topic or check back later." : undefined}
              isCompact
            />
          ) : qIdx >= deck.length ? (
            (() => {
              const pct = Math.round((score / deck.length) * 100);
              return (
                <VStack gap={3}>
                  <Text type="label" color="accent">Complete</Text>
                  <Heading level={2}>{score} / {deck.length} ({pct}%)</Heading>
                  <Text color="secondary">
                    {pct >= 80
                      ? "Strong recall. Try Spot Bug or wait until the next due review window."
                      : "Missed items stay in Due for Review. Drill them again after checking the explanations."}
                  </Text>
                  <Button label="Retry Quiz" variant="primary" onClick={() => rebuild(topic)} />
                </VStack>
              );
            })()
          ) : (
            <VStack gap={4}>
              <HStack justify="between" align="center" gap={2} wrap="wrap">
                <Badge variant="neutral" label={current.topic} />
                <Text type="code" color="secondary" hasTabularNumbers>
                  {qIdx + 1} / {deck.length} | Score{" "}
                  <span ref={scoreRef} style={{ display: "inline-block" }}>
                    {score}
                  </span>
                </Text>
              </HStack>
              <Heading level={2}>
                <RichText text={current.q} inline />
              </Heading>
              <VStack gap={2}>
                {current.options.map((opt, i) => {
                  const isCorrect = picked !== null && i === current.ans;
                  const isWrong = picked === i && i !== current.ans;
                  const isLocked = picked !== null;
                  const bgColor = isCorrect
                    ? "var(--color-success-muted)"
                    : isWrong
                      ? "var(--color-error-muted)"
                      : "var(--color-background-muted)";
                  return (
                    <button
                      key={i}
                      type="button"
                      className="acl-choice"
                      data-result={
                        picked === i ? (isWrong ? "wrong" : isCorrect ? "correct" : undefined) : undefined
                      }
                      disabled={isLocked}
                      onClick={() => {
                        if (picked !== null) return;
                        const hit = i === current.ans;
                        setPicked(i);
                        if (hit) setScore((s) => s + 1);
                        grade(current.q, hit);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        width: "100%",
                        minHeight: 44,
                        textAlign: "left",
                        whiteSpace: "normal",
                        lineHeight: 1.45,
                        padding: isWide ? "16px 20px" : "12px 16px",
                        borderRadius: "var(--radius-element, 12px)",
                        border: 0,
                        background: bgColor,
                        color: "var(--color-text-primary)",
                        opacity: isLocked && !isCorrect && !isWrong ? 0.65 : 1,
                        font: "inherit",
                        fontWeight: 400,
                        cursor: isLocked ? "default" : "pointer",
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: 1, minWidth: 0 }}>
                        <span className="din-keycap" style={{ flexShrink: 0, minWidth: 24, textAlign: "center" }}>
                          {i + 1}
                        </span>
                        <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                          <RichText text={opt} inline />
                        </span>
                      </span>
                      <span
                        style={{
                          flexShrink: 0,
                          minWidth: isWide ? 64 : isCorrect || isWrong ? 56 : 0,
                          display: !isWide && !isCorrect && !isWrong ? "none" : undefined,
                          textAlign: "right",
                          fontSize: "0.8125rem",
                          fontWeight: 600,
                          color: isCorrect
                            ? "var(--color-on-success-muted)"
                            : isWrong
                              ? "var(--color-on-error-muted)"
                              : "var(--color-text-secondary)",
                          opacity: isCorrect || isWrong ? 1 : 0,
                          transition: "opacity 140ms ease",
                        }}
                      >
                        {isCorrect ? "Correct" : isWrong ? "Wrong" : "\u00A0"}
                      </span>
                    </button>
                  );
                })}
              </VStack>
              {picked !== null && (
                <div className="acl-reveal">
                  <Card variant="muted" padding={4}>
                    <VStack gap={3}>
                      <Text as="p" display="block">
                        <Text weight="semibold">{picked === current.ans ? "Correct. " : "Not quite. "}</Text>
                        <RichText text={current.exp} inline />
                      </Text>
                      <Text type="supporting" color="secondary">
                        Next review: {SR_LABELS[sr[current.q]?.box ?? 0]}
                      </Text>
                      <Button
                        label={qIdx + 1 === deck.length ? "View Score" : "Next Question"}
                        variant="primary"
                        onClick={() => {
                          if (qIdx + 1 === deck.length) {
                            const pct = Math.round((score / deck.length) * 100);
                            if (pct > bestScore) onUpdateBest(pct);
                          }
                          setPicked(null);
                          setQIdx((i) => i + 1);
                        }}
                      />
                    </VStack>
                  </Card>
                </div>
              )}
            </VStack>
          )}
        </Card>
      )}

      {mode === "flashcards" && !current && (
        <Card padding={5} elevation="low">
          <EmptyState
            title={topic === "due" ? "All caught up" : "No flashcards in this topic"}
            description={topic === "due" ? "No flashcards due right now. Pick another topic or check back later." : undefined}
            isCompact
          />
        </Card>
      )}

      {mode === "flashcards" && current && (
        <VStack gap={4}>
          <div ref={cardShellRef} style={{ width: "100%" }}>
            <Card padding={6} elevation="low" width="100%" minHeight={240}>
              <VStack gap={5} align="center" justify="center" minHeight={192}>
                <Text type="label" color="accent">{flipped ? "Answer" : current.topic}</Text>
                <div
                  key={`${qIdx}-${flipped ? "a" : "q"}`}
                  className={cardMotion === "idle" ? "acl-reveal" : "acl-card-face"}
                  data-motion={cardMotion === "idle" ? undefined : cardMotion}
                  style={{ width: "100%", maxWidth: 640, textAlign: "center" }}
                >
                  {flipped ? (
                    <Text type="large" justify="center" as="p" display="block">
                      <RichText text={`${current.options[current.ans]}: ${current.exp}`} inline />
                    </Text>
                  ) : (
                    <Heading level={2} justify="center">
                      <RichText text={current.q} inline />
                    </Heading>
                  )}
                </div>
                {flipped ? (
                  <HStack gap={3} wrap="wrap" justify="center">
                    <Button
                      label="Again (now)"
                      variant="secondary"
                      onClick={() => {
                        grade(current.q, false);
                        setCardMotion("next");
                        setFlipped(false);
                        setQIdx((i) => (i + 1) % deck.length);
                      }}
                    />
                    <Button
                      label={`Got it (${nextLabel})`}
                      variant="primary"
                      onClick={() => {
                        grade(current.q, true);
                        setCardMotion("next");
                        setFlipped(false);
                        setQIdx((i) => (i + 1) % deck.length);
                      }}
                    />
                  </HStack>
                ) : (
                  <Button
                    label="Reveal Answer"
                    variant="secondary"
                    onClick={() => triggerCardFlip(true)}
                  />
                )}
              </VStack>
            </Card>
          </div>
          <HStack gap={4} align="center" justify="center" wrap="wrap">
            <Button
              label="Previous"
              variant="secondary"
              onClick={() => {
                setCardMotion("prev");
                setFlipped(false);
                setQIdx((i) => (i - 1 + deck.length) % deck.length);
              }}
            />
            <Text type="code" color="secondary" hasTabularNumbers>
              {qIdx + 1} / {deck.length}
            </Text>
            <Button
              label="Next"
              variant="secondary"
              onClick={() => {
                setCardMotion("next");
                setFlipped(false);
                setQIdx((i) => (i + 1) % deck.length);
              }}
            />
          </HStack>
        </VStack>
      )}

      {mode === "bugs" && (
        <VStack gap={4}>
          {ACL_DATA.spotBugs.map((b) => {
            const isOpen = Boolean(openBugs[b.id]);
            return (
              <Card key={b.id} padding={5} elevation="low">
                <VStack gap={3}>
                  <HStack justify="between" align="start" gap={3} wrap="wrap">
                    <VStack gap={1}>
                      <Badge variant="neutral" label={b.topic} />
                      <Heading level={3}>{b.title}</Heading>
                    </VStack>
                    <Button
                      label={isOpen ? "Hide Fix" : "Reveal Bug"}
                      variant="secondary"
                      size="sm"
                      onClick={() => setOpenBugs((prev) => ({ ...prev, [b.id]: !isOpen }))}
                    />
                  </HStack>
                  <CodeBlock
                    code={b.code.trim()}
                    title="Snippet"
                    width="100%"
                    isWrapped
                    language={b.topic.includes("Python") ? "python" : "c"}
                  />
                  {isOpen && (
                    <div className="acl-reveal">
                      <Card variant="muted" padding={4}>
                        <VStack gap={3}>
                          <Text as="p" display="block">
                            <Text weight="semibold">Flaw: </Text>
                            <RichText text={b.bug} inline />
                          </Text>
                          <Text as="p" display="block">
                            <Text weight="semibold">Hardened Fix: </Text>
                            <RichText text={b.fix} inline />
                          </Text>
                        </VStack>
                      </Card>
                    </div>
                  )}
                </VStack>
              </Card>
            );
          })}
        </VStack>
      )}
      </div>
    </VStack>
  );
}
