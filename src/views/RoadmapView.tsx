import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Button } from "@astryxdesign/core/Button";
import { List, ListItem } from "@astryxdesign/core/List";
import { ACL_DATA } from "../data/curriculum";
import { useMediaQuery } from "../utils/useMediaQuery";

interface RoadmapProps {
  doneMap: Record<string, boolean>;
  onToggle: (id: string, checked: boolean) => void;
  onReset: () => void;
}

export function RoadmapView({ doneMap, onToggle, onReset }: RoadmapProps) {
  const isWide = useMediaQuery("(min-width: 640px)");
  const allIds = ACL_DATA.roadmap.flatMap((p) => p.items.map((i) => i.id));
  const doneCount = allIds.filter((id) => doneMap[id]).length;
  const pct = allIds.length ? Math.round((doneCount / allIds.length) * 100) : 0;

  return (
    <VStack gap={5}>
      <HStack justify="between" align="end" wrap="wrap" gap={4}>
        <VStack gap={1}>
          <Heading level={1}>Roadmap</Heading>
          <Text color="secondary">Five ordered Track 03 phases for fast OEM and Tier-1 HIL entry.</Text>
        </VStack>
        <Card padding={5} elevation="low" width={isWide ? 280 : "100%"}>
          <VStack gap={3}>
            <HStack justify="between" align="center">
              <Text type="supporting" color="secondary">
                Checklist Progress
              </Text>
              <Text type="code" weight="medium" hasTabularNumbers>
                {pct}% ({doneCount}/{allIds.length})
              </Text>
            </HStack>
            <ProgressBar label="Roadmap progress" value={pct} max={100} isLabelHidden />
            <HStack justify="end">
              <Button label="Reset Checklist" variant="ghost" size="sm" onClick={onReset} />
            </HStack>
          </VStack>
        </Card>
      </HStack>

      {ACL_DATA.roadmap.map((phase) => {
        const pDone = phase.items.filter((i) => doneMap[i.id]).length;
        return (
          <VStack key={phase.id} gap={2}>
            <HStack justify="between" align="end" gap={2}>
              <VStack gap={1}>
                <Text type="supporting" color="accent" weight="medium">
                  {phase.tag}
                </Text>
                <Heading level={2}>{phase.title}</Heading>
              </VStack>
              <Text type="code" color="secondary" hasTabularNumbers>
                {pDone}/{phase.items.length}
              </Text>
            </HStack>
            <Card padding={3} elevation="low">
              <List density="balanced" edge="padded">
                {phase.items.map((item) => (
                  <ListItem
                    key={item.id}
                    label={
                      <CheckboxInput
                        label={item.title}
                        description={item.desc}
                        value={Boolean(doneMap[item.id])}
                        onChange={(checked) => onToggle(item.id, checked)}
                      />
                    }
                  />
                ))}
              </List>
            </Card>
          </VStack>
        );
      })}
    </VStack>
  );
}
