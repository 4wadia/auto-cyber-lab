import { useState } from "react";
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
import { ACL_DATA, type QuizQuestion } from "../data/curriculum";
import { RichText } from "../components/RichText";

const TOPICS = [
  { value: "all", label: `All Topics (${ACL_DATA.quizBank.length})` },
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

interface PracticeProps {
  bestScore: number;
  onUpdateBest: (pct: number) => void;
}

export function PracticeView({ bestScore, onUpdateBest }: PracticeProps) {
  const [mode, setMode] = useState("quiz");
  const [topic, setTopic] = useState("all");
  const [deck, setDeck] = useState<QuizQuestion[]>(() => shuffle(ACL_DATA.quizBank));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [openBugs, setOpenBugs] = useState<Record<string, boolean>>({});

  function rebuild(nextTopic = topic) {
    const base = nextTopic === "all" ? ACL_DATA.quizBank : ACL_DATA.quizBank.filter((x) => x.topic === nextTopic);
    setDeck(shuffle(base));
    setQIdx(0);
    setScore(0);
    setPicked(null);
    setFlipped(false);
  }

  const current = deck[qIdx];

  return (
    <VStack gap={5}>
      <VStack gap={1}>
        <HStack justify="between" align="center" gap={2}>
          <Heading level={1}>Quiz &amp; Cards</Heading>
          <Badge variant="neutral" label={`Best: ${bestScore}%`} />
        </HStack>
        <Text color="secondary">Interview drills across AutoHIL, VEOS, CAPL, pytest, UDS, CAN FD, ISO 21434, and Embedded C.</Text>
      </VStack>

      <HStack gap={3} wrap="wrap" align="end">
        <SegmentedControl
          label="Practice mode"
          value={mode}
          onChange={(v) => {
            setMode(v);
            setQIdx(0);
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
              options={TOPICS}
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

      {mode === "quiz" && (
        <Card padding={5} elevation="low">
          {!deck.length ? (
            <Text color="secondary">No questions in this topic.</Text>
          ) : qIdx >= deck.length ? (
            (() => {
              const pct = Math.round((score / deck.length) * 100);
              return (
                <VStack gap={3}>
                  <Text type="label" color="accent">Complete</Text>
                  <Heading level={2}>{score} / {deck.length} ({pct}%)</Heading>
                  <Text color="secondary">
                    {pct >= 80
                      ? "Good score. Try fuzzing and reading the Embedded C bug audits next."
                      : "Check the explanations and review weak topics with Flashcards."}
                  </Text>
                  <Button label="Retry Quiz" variant="primary" onClick={() => rebuild(topic)} />
                </VStack>
              );
            })()
          ) : (
            <VStack gap={4}>
              <HStack justify="between" align="center">
                <Badge variant="neutral" label={current.topic} />
                <Text type="code" color="secondary" hasTabularNumbers>
                  {qIdx + 1} / {deck.length} | Score {score}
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
                  const borderColor = isCorrect
                    ? "var(--color-border-green, #0d8626)"
                    : isWrong
                      ? "var(--color-border-red, #e3193b)"
                      : "transparent";
                  const bgColor = isCorrect
                    ? "var(--color-success-muted)"
                    : isWrong
                      ? "var(--color-error-muted)"
                      : "var(--color-background-muted)";
                  return (
                    <button
                      key={opt}
                      type="button"
                      className="acl-choice"
                      disabled={isLocked}
                      onClick={() => {
                        if (picked !== null) return;
                        setPicked(i);
                        if (i === current.ans) {
                          setScore((s) => s + 1);
                        }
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
                        padding: "12px 16px",
                        borderRadius: "var(--radius-element, 8px)",
                        border: `1.5px solid ${borderColor}`,
                        background: bgColor,
                        color: "var(--color-text-primary)",
                        opacity: isLocked && !isCorrect && !isWrong ? 0.65 : 1,
                        font: "inherit",
                        fontWeight: isCorrect ? 600 : 400,
                        cursor: isLocked ? "default" : "pointer",
                      }}
                    >
                      <span>
                        <RichText text={opt} inline />
                      </span>
                      {isCorrect && (
                        <span style={{ flexShrink: 0 }}>
                          <Text type="supporting" weight="semibold" color="primary">
                            Correct
                          </Text>
                        </span>
                      )}
                      {isWrong && (
                        <span style={{ flexShrink: 0 }}>
                          <Text type="supporting" weight="semibold" color="primary">
                            Wrong
                          </Text>
                        </span>
                      )}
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

      {mode === "flashcards" && current && (
        <VStack gap={4}>
          <Card padding={6} elevation="low" width="100%">
            <VStack gap={4} align="center">
              <Text type="label" color="accent">{flipped ? "Answer" : current.topic}</Text>
              <div key={`${qIdx}-${flipped ? "a" : "q"}`} className="acl-reveal">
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
              <Button
                label={flipped ? "Show Question" : "Reveal Answer"}
                variant="secondary"
                onClick={() => setFlipped((f) => !f)}
              />
            </VStack>
          </Card>
          <HStack gap={4} align="center" justify="center">
            <Button
              label="Previous"
              variant="secondary"
              onClick={() => {
                setFlipped(false);
                setQIdx((i) => (i - 1 + deck.length) % deck.length);
              }}
            />
            <Text type="code" color="secondary" hasTabularNumbers>
              {qIdx + 1} / {deck.length}
            </Text>
            <Button
              label="Next"
              variant="primary"
              onClick={() => {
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
    </VStack>
  );
}
