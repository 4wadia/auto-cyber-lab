import { Fragment, type ReactNode } from "react";
import { Code } from "@astryxdesign/core/Code";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

function CodeOrText({ text }: { text: string }): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <Code key={i} size="inherit">
              {part.slice(1, -1)}
            </Code>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Parses **bold** first, then `code` inside both bold and normal runs (no raw backticks!). */
function InlineRun({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <Text key={i} weight="semibold">
              <CodeOrText text={part.slice(2, -2)} />
            </Text>
          );
        }
        return <CodeOrText key={i} text={part} />;
      })}
    </>
  );
}

/**
 * Renders text safely with inline `code`, **bold**, newlines, and `- ` bullets.
 * Always wraps in a block element so parent flex stacks (VStack) never stretch inline chips.
 */
export function RichText({ text, inline = false }: { text: string; inline?: boolean }): ReactNode {
  if (inline) return <InlineRun text={text} />;
  if (!text.includes("\n")) {
    return (
      <Text as="p" display="block">
        <InlineRun text={text} />
      </Text>
    );
  }
  const lines = text
    .split("\n")
    .filter((l, idx, arr) => !(l.trim() === "" && (idx === 0 || idx === arr.length - 1)));
  return (
    <VStack gap={1.5}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("- ")) {
          return (
            <Text key={idx} as="p" display="block">
              <Text color="secondary">{"• "}</Text>
              <InlineRun text={trimmed.slice(2)} />
            </Text>
          );
        }
        return (
          <Text key={idx} as="p" display="block">
            <InlineRun text={trimmed} />
          </Text>
        );
      })}
    </VStack>
  );
}
