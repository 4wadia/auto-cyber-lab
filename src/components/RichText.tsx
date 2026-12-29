import { Fragment, type ReactNode } from "react";
import { Code } from "@astryxdesign/core/Code";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

function InlineRun({ text }: { text: string }): ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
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
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <Text key={i} weight="semibold">
              {part.slice(2, -2)}
            </Text>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Renders text safely with inline `code`, **bold**, newlines, and `- ` / `1. ` lines. */
export function RichText({ text }: { text: string }): ReactNode {
  if (!text.includes("\n")) return <InlineRun text={text} />;
  const lines = text.split("\n").filter((l, idx, arr) => !(l.trim() === "" && (idx === 0 || idx === arr.length - 1)));
  return (
    <VStack gap={1.5}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("- ")) {
          return (
            <Text key={idx} as="p" display="block">
              <Text color="secondary">• </Text>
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
