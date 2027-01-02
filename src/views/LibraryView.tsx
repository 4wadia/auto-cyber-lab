import { useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Table } from "@astryxdesign/core/Table";
import { List, ListItem } from "@astryxdesign/core/List";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ACL_DATA } from "../data/curriculum";
import { safeUrl } from "../utils/storage";
import { useMediaQuery } from "../utils/useMediaQuery";
import { RichText } from "../components/RichText";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "HIL & Testing", label: "HIL & Testing" },
  { value: "Programming", label: "Programming" },
  { value: "Protocols", label: "Protocols" },
  { value: "Formats & Tooling", label: "Formats & Tooling" },
  { value: "Architecture", label: "Architecture" },
];

export function LibraryView() {
  const isWide = useMediaQuery("(min-width: 840px)");
  const [tab, setTab] = useState<string>("guides");
  const [tabChanged, setTabChanged] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [openChecks, setOpenChecks] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();

  const guides = ACL_DATA.guides.filter((g) => {
    const okCat = category === "all" || g.category === category;
    const hay = (g.title + " " + g.summary + " " + g.category + " " + JSON.stringify(g.sections)).toLowerCase();
    return okCat && (!q || hay.includes(q));
  });

  const books = ACL_DATA.books.filter((b) => {
    const hay = (b.title + " " + b.author + " " + b.category + " " + b.why + " " + b.tag).toLowerCase();
    return !q || hay.includes(q);
  });

  return (
    <VStack gap={5}>
      <VStack gap={1}>
        <Heading level={1}>Library</Heading>
        <Text color="secondary">
          Plain-English guides on Real-Time HIL, VEOS, CAPL, Python automation, CAN FD, AUTOSAR, C/C++, and free official docs.
        </Text>
      </VStack>

      <HStack gap={3} wrap="wrap" align="center">
        <SegmentedControl
          label="Library section"
          value={tab}
          onChange={(v) => {
            if (v !== tab) setTabChanged(true);
            setTab(v);
          }}
        >
          <SegmentedControlItem value="guides" label={`Guides (${ACL_DATA.guides.length})`} />
          <SegmentedControlItem value="books" label={`Books & Free (${ACL_DATA.books.length})`} />
        </SegmentedControl>
        <div style={{ flex: 1, minWidth: 160 }}>
          <TextInput
            label="Search library"
            isLabelHidden
            type="search"
            placeholder="Search"
            value={query}
            onChange={setQuery}
          />
        </div>
        {tab === "guides" && (
          <Selector
            label="Filter category"
            isLabelHidden
            options={CATEGORIES}
            value={category}
            onChange={(v) => setCategory(v ?? "all")}
          />
        )}
      </HStack>

      <div key={tab} className={tabChanged ? "acl-view-enter" : undefined}>
        {tab === "guides" ? (
        guides.length ? (
          <VStack gap={4}>
            {guides.map((g, idx) => (
              <Card key={g.id} padding={5} elevation="low">
                <Collapsible
                  defaultIsOpen={idx === 0 && !q}
                  trigger={
                    <VStack gap={2}>
                      <HStack gap={2} align="center" wrap="wrap">
                        <Badge variant="neutral" label={g.category} />
                        <Text type="supporting" color="secondary">
                          {g.level}
                        </Text>
                      </HStack>
                      <Heading level={3}>{g.title}</Heading>
                      <Text type="supporting" color="secondary">
                        {g.summary}
                      </Text>
                    </VStack>
                  }
                >
                  <VStack gap={6}>
                    {g.sections.map((s) => (
                      <VStack key={s.heading} gap={3}>
                        <Heading level={4}>{s.heading}</Heading>
                        {s.text && (
                          <RichText text={s.text} />
                        )}
                        {s.table &&
                          (isWide ? (
                            <Table
                              density="compact"
                              dividers="none"
                              isStriped
                              verticalAlign="top"
                              idKey="rowId"
                              data={s.table.rows.map((row, ri) => {
                                const rec: Record<string, string> = { rowId: String(ri) };
                                s.table!.headers.forEach((h, hi) => {
                                  rec[h] = row[hi] ?? "";
                                });
                                return rec;
                              })}
                              columns={s.table.headers.map((h) => ({
                                key: h,
                                header: h,
                                renderCell: (item: Record<string, string>) => <RichText text={item[h] ?? ""} inline />,
                              }))}
                            />
                          ) : (
                            <Card variant="muted" padding={4}>
                              <List density="compact" edge="flush">
                                {s.table.rows.map((row, ri) => (
                                  <ListItem
                                    key={ri}
                                    label={<Text weight="semibold">{row[0]}</Text>}
                                    description={
                                      <VStack gap={1}>
                                        {s.table!.headers.slice(1).map((h, hi) => (
                                          <Text key={h} type="supporting" display="block">
                                            <Text color="secondary">{h}: </Text>
                                            <RichText text={row[hi + 1] ?? ""} inline />
                                          </Text>
                                        ))}
                                      </VStack>
                                    }
                                  />
                                ))}
                              </List>
                            </Card>
                          ))}
                        {s.code && (
                          <CodeBlock
                            code={s.code.trim()}
                            title="Example"
                            width="100%"
                            isWrapped
                            language={s.code.includes("import can") ? "python" : "c"}
                          />
                        )}
                      </VStack>
                    ))}

                    {g.questions.length > 0 && (
                      <Card variant="muted" padding={4}>
                        <VStack gap={3}>
                          <Text type="label" color="accent">
                            Check yourself (answer out loud before revealing)
                          </Text>
                          <VStack gap={4}>
                            {g.questions.map((qq, qi) => {
                              const key = `${g.id}-${qi}`;
                              const isOpen = Boolean(openChecks[key]);
                              const answer = g.checkAnswers?.[qi];
                              return (
                                <VStack key={key} gap={2}>
                                  <HStack justify="between" align="start" gap={3} wrap="wrap">
                                    <div style={{ flex: 1, minWidth: 200 }}>
                                      <Text as="p" display="block">
                                        <Text color="secondary">{qi + 1}. </Text>
                                        <RichText text={qq} inline />
                                      </Text>
                                    </div>
                                    {answer && (
                                      <Button
                                        label={isOpen ? "Hide answer" : "Show answer"}
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => setOpenChecks((prev) => ({ ...prev, [key]: !isOpen }))}
                                      />
                                    )}
                                  </HStack>
                                  {isOpen && answer && (
                                    <div className="acl-reveal">
                                      <Text type="supporting" color="secondary" as="p" display="block">
                                        <RichText text={answer} inline />
                                      </Text>
                                    </div>
                                  )}
                                </VStack>
                              );
                            })}
                          </VStack>
                        </VStack>
                      </Card>
                    )}

                    {g.oneWin && (
                      <Text as="p" display="block" type="supporting">
                        <Text weight="semibold" color="accent">One win (Track 03): </Text>
                        <RichText text={g.oneWin} inline />
                      </Text>
                    )}

                    {g.deepLinks.length > 0 && (
                      <VStack gap={3}>
                        <Text type="label" color="secondary">
                          Learn directly (1 click, in order)
                        </Text>
                        <VStack gap={3}>
                          {g.deepLinks
                            .filter((l) => safeUrl(l.url))
                            .map((l, li) => (
                              <Text key={l.label} as="p" display="block" type="supporting">
                                <Text color="secondary">{li + 1}. </Text>
                                <Link href={safeUrl(l.url)} isExternalLink hasUnderline>
                                  {l.label}
                                </Link>
                                <Text color="secondary"> - {l.note}</Text>
                              </Text>
                            ))}
                        </VStack>
                      </VStack>
                    )}
                  </VStack>
                </Collapsible>
              </Card>
            ))}
          </VStack>
        ) : (
          <EmptyState title="No guides match your search" isCompact />
        )
      ) : books.length ? (
        <VStack gap={4}>
          <Card variant="muted" padding={4}>
            <Text as="p" display="block" type="supporting">
              <Text weight="semibold">Build judgment outside this app: </Text>
              <RichText
                text="Reading alone builds short-term comfort, not recall. Practice against real `vcan0` logs in `linux-can/can-utils` or `ICSim`, read open-source issues in `python-can` and `udsoncan`, and publish one exported test report on GitHub so working engineers can critique it."
                inline
              />
            </Text>
          </Card>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
            {books.map((b) => {
              const url = safeUrl(b.url);
              return (
                <Card key={b.title} padding={5} elevation="low" height="100%">
                  <VStack gap={3} height="100%" justify="between">
                    <VStack gap={2}>
                      <HStack justify="between" align="center" wrap="wrap" gap={2}>
                        <Badge variant="neutral" label={b.category} />
                        <Text type="supporting" color="secondary">
                          {b.tag}
                        </Text>
                      </HStack>
                      <Heading level={3}>{b.title}</Heading>
                      <Text type="supporting" color="secondary">
                        by {b.author}
                      </Text>
                      <Text as="p" display="block">
                        {b.why}
                      </Text>
                    </VStack>
                    <HStack>
                      {url ? (
                        <Button label="Open resource" variant="secondary" size="sm" href={url} target="_blank" rel="noopener" />
                      ) : (
                        <Text type="supporting" color="secondary">
                          Print / O'Reilly / library
                        </Text>
                      )}
                    </HStack>
                  </VStack>
                </Card>
              );
            })}
          </Grid>
        </VStack>
      ) : (
        <EmptyState title="No books or resources match your search" isCompact />
      )}
      </div>
    </VStack>
  );
}
