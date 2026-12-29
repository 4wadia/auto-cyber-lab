import { Fragment, type ReactNode } from "react";
import { Code } from "@astryxdesign/core/Code";
import { Text } from "@astryxdesign/core/Text";

/** Renders plain text with inline `code` and **bold** safely as Astryx elements. */
export function RichText({ text }: { text: string }): ReactNode {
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
