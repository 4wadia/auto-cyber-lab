import { useState, type FormEvent } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Table, pixel } from "@astryxdesign/core/Table";
import { List, ListItem } from "@astryxdesign/core/List";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { ACL_DATA, type TaraEntry } from "../data/curriculum";
import { calcRisk, downloadText, riskBadgeVariant } from "../utils/storage";
import { useMediaQuery } from "../utils/useMediaQuery";

interface TaraProps {
  rows: TaraEntry[];
  onSaveRows: (next: TaraEntry[]) => void;
  onToast: (msg: string) => void;
}

const IMP_LABELS: Record<number, string> = { 4: "Sev 4", 3: "Maj 3", 2: "Mod 2", 1: "Neg 1" };
const IMP_SHORT: Record<number, string> = { 4: "S4", 3: "M3", 2: "M2", 1: "N1" };

function escMd(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

export function TaraView({ rows, onSaveRows, onToast }: TaraProps) {
  const isWide = useMediaQuery("(min-width: 960px)");
  const [asset, setAsset] = useState("");
  const [property, setProperty] = useState("Integrity");
  const [damage, setDamage] = useState("");
  const [threat, setThreat] = useState("");
  const [impact, setImpact] = useState("3");
  const [feasibility, setFeasibility] = useState("3");
  const [treatment, setTreatment] = useState("Reduce");
  const [ref, setRef] = useState("ISO 21434 / AIS-189");
  const [goal, setGoal] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!asset.trim() || !damage.trim() || !threat.trim() || !goal.trim()) return;
    const maxId = rows.reduce((m, r) => Math.max(m, Number(r.id.replace(/\D/g, "")) || 0), 0);
    const entry: TaraEntry = {
      id: `T-${String(maxId + 1).padStart(2, "0")}`,
      asset: asset.trim(),
      property,
      damage: damage.trim(),
      threat: threat.trim(),
      impact: Number(impact),
      feasibility: Number(feasibility),
      treatment,
      ref: ref.trim(),
      goal: goal.trim(),
    };
    onSaveRows([...rows, entry]);
    setAsset("");
    setDamage("");
    setThreat("");
    setGoal("");
    setRef("ISO 21434 / AIS-189");
    onToast("Added threat entry.");
  }

  function exportMarkdown() {
    const md = [
      "# Sample Automotive TARA (ISO/SAE 21434 & AIS-189/190)",
      "",
      "**Author:** Parth Wadia | GitHub: https://github.com/WAZSAM",
      "",
      "| ID | Asset | Property | Damage Scenario | Threat Scenario & Attack Path | Impact | Feasibility | Risk | Treatment | Security Goal |",
      "|---|---|---|---|---|---:|---:|---:|---|---|",
      ...rows.map(
        (r) =>
          `| ${escMd(r.id)} | ${escMd(r.asset)} | ${escMd(r.property)} | ${escMd(r.damage)} | ${escMd(r.threat)} | ${r.impact} | ${r.feasibility} | R${calcRisk(r.impact, r.feasibility)} | ${escMd(r.treatment)} | ${escMd(r.goal)} |`
      ),
      "",
    ].join("\n");
    downloadText("tara-iso21434.md", md, "text/markdown");
    onToast("Exported TARA Markdown.");
  }

  const counts: Record<string, number> = {};
  rows.forEach((r) => {
    const k = `${r.impact}-${r.feasibility}`;
    counts[k] = (counts[k] || 0) + 1;
  });

  return (
    <VStack gap={5}>
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={1}>
          <Heading level={1}>TARA Builder</Heading>
          <Text color="secondary">ISO/SAE 21434 &amp; AIS-189/190 threat register with live 4x4 matrix.</Text>
        </VStack>
        <HStack gap={2} wrap="wrap">
          <Button label="Export Markdown" variant="primary" onClick={exportMarkdown} />
          <Button
            label="Export JSON"
            variant="secondary"
            onClick={() => {
              downloadText("tara-iso21434.json", JSON.stringify(rows, null, 2), "application/json");
              onToast("Exported TARA JSON.");
            }}
          />
          <Button
            label="Load Sample"
            variant="secondary"
            onClick={() => {
              onSaveRows(ACL_DATA.defaultTara);
              onToast("Loaded sample TARA.");
            }}
          />
        </HStack>
      </HStack>

      <Grid columns={{ minWidth: 300, max: 2 }} gap={4} align="start">
        <Card padding={5} elevation="low">
          <VStack gap={4}>
            <Heading level={2}>Add Threat Entry</Heading>
            <form onSubmit={handleSubmit}>
              <VStack gap={3}>
                <Grid columns={{ minWidth: 160, max: 2 }} gap={3}>
                  <TextInput label="Asset / Component" isRequired placeholder="SecurityAccess (0x27)" value={asset} onChange={setAsset} />
                  <Selector
                    label="Property"
                    options={["Integrity", "Confidentiality", "Availability", "Authenticity", "Authorization"]}
                    value={property}
                    onChange={(v) => setProperty(v ?? "Integrity")}
                  />
                </Grid>
                <TextInput label="Damage Scenario" isRequired placeholder="Unauthorized ECU change" value={damage} onChange={setDamage} />
                <TextInput label="Threat Scenario & Path" isRequired placeholder="OBD-II -> 27 01 -> XOR key" value={threat} onChange={setThreat} />
                <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                  <Selector
                    label="Impact"
                    options={[
                      { value: "1", label: "1: Negligible" },
                      { value: "2", label: "2: Moderate" },
                      { value: "3", label: "3: Major" },
                      { value: "4", label: "4: Severe" },
                    ]}
                    value={impact}
                    onChange={(v) => setImpact(v ?? "3")}
                  />
                  <Selector
                    label="Feasibility"
                    options={[
                      { value: "1", label: "1: Very Low" },
                      { value: "2", label: "2: Low" },
                      { value: "3", label: "3: Medium" },
                      { value: "4", label: "4: High" },
                    ]}
                    value={feasibility}
                    onChange={(v) => setFeasibility(v ?? "3")}
                  />
                </Grid>
                <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                  <Selector
                    label="Treatment"
                    options={["Reduce", "Avoid", "Share", "Retain"]}
                    value={treatment}
                    onChange={(v) => setTreatment(v ?? "Reduce")}
                  />
                  <TextInput label="Standard Ref" value={ref} onChange={setRef} />
                </Grid>
                <TextInput label="Security Goal" isRequired placeholder="HMAC/ECDSA + NRC 0x37" value={goal} onChange={setGoal} />
                <Button label="Add Entry" type="submit" variant="secondary" />
              </VStack>
            </form>
          </VStack>
        </Card>

        <Card padding={isWide ? 5 : 4} elevation="low">
          <VStack gap={4}>
            <VStack gap={1}>
              <Heading level={2}>Risk Matrix</Heading>
              <Text type="supporting" color="secondary">
                Impact x Feasibility mapped to Risk levels R1 to R5.
              </Text>
            </VStack>
            <div style={{ overflowX: "auto", overscrollBehaviorX: "contain" }}>
              <Grid columns={5} gap={isWide ? 2 : 1} align="center">
                <Text type="code" color="secondary"> </Text>
                {["F1", "F2", "F3", "F4"].map((f) => (
                  <Text key={f} type="code" color="secondary" justify="center">
                    {f}
                  </Text>
                ))}
                {[4, 3, 2, 1].flatMap((imp) => [
                  <Text key={`lbl-${imp}`} type="code" color="secondary" maxLines={1}>
                    {isWide ? IMP_LABELS[imp] : IMP_SHORT[imp]}
                  </Text>,
                  ...[1, 2, 3, 4].map((f) => {
                    const rv = calcRisk(imp, f);
                    const c = counts[`${imp}-${f}`] || 0;
                    const cardVar = rv <= 1 ? "green" : rv <= 3 ? "yellow" : rv === 4 ? "orange" : "red";
                    return (
                      <Card key={`${imp}-${f}`} variant={cardVar} padding={2} minHeight={isWide ? 64 : 52}>
                        <VStack align="center" justify="center" height="100%" gap={1}>
                          <Text weight="semibold" hasTabularNumbers>
                            {c > 0 ? String(c) : "\u00A0"}
                          </Text>
                          <Text type="code" color={c > 0 ? "primary" : "secondary"}>
                            R{rv}
                          </Text>
                        </VStack>
                      </Card>
                    );
                  }),
                ])}
              </Grid>
            </div>
            <HStack gap={2} wrap="wrap">
              <Card variant="green" padding={2}><Text type="code">R1 Low</Text></Card>
              <Card variant="yellow" padding={2}><Text type="code">R2-R3 Med</Text></Card>
              <Card variant="orange" padding={2}><Text type="code">R4 High</Text></Card>
              <Card variant="red" padding={2}><Text type="code">R5 Critical</Text></Card>
            </HStack>
          </VStack>
        </Card>
      </Grid>

      <VStack gap={3}>
        <Heading level={2}>Register ({rows.length})</Heading>
        <Card padding={isWide ? 5 : 4} elevation="low">
          {!rows.length ? (
            <EmptyState
              title="No threats registered"
              description="Add a threat entry above or click Load Sample to restore the ISO 21434 starter set."
              isCompact
            />
          ) : isWide ? (
            <Table<TaraEntry & Record<string, unknown>>
              idKey="id"
              dividers="none"
              isStriped
              density="balanced"
              verticalAlign="top"
              hasHover
              data={rows.map((r) => ({ ...r }))}
              columns={[
                { key: "id", header: "ID", width: pixel(68), renderCell: (r) => <Text type="code" weight="medium">{r.id}</Text> },
                {
                  key: "asset",
                  header: "Asset & Property",
                  width: pixel(190),
                  renderCell: (r) => (
                    <VStack gap={1}>
                      <Text weight="medium">{r.asset}</Text>
                      <Text type="supporting" color="secondary">{r.property}</Text>
                      <Text type="supporting" color="secondary">{r.ref}</Text>
                    </VStack>
                  ),
                },
                {
                  key: "threat",
                  header: "Threat & Damage",
                  renderCell: (r) => (
                    <VStack gap={1}>
                      <Text>{r.threat}</Text>
                      <Text type="supporting" color="secondary">Damage: {r.damage}</Text>
                    </VStack>
                  ),
                },
                {
                  key: "score",
                  header: "Score",
                  width: pixel(88),
                  renderCell: (r) => (
                    <VStack gap={1}>
                      <Text type="code">I:{r.impact} F:{r.feasibility}</Text>
                      <Badge variant={riskBadgeVariant(calcRisk(r.impact, r.feasibility))} label={`R${calcRisk(r.impact, r.feasibility)}`} />
                    </VStack>
                  ),
                },
                {
                  key: "goal",
                  header: "Treatment & Goal",
                  renderCell: (r) => (
                    <Text>
                      <Text weight="semibold">{r.treatment}: </Text>
                      {r.goal}
                    </Text>
                  ),
                },
                {
                  key: "actions",
                  header: "",
                  width: pixel(96),
                  renderCell: (r) => (
                    <Button
                      label="Remove"
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        onSaveRows(rows.filter((x) => x.id !== r.id));
                        onToast("Removed TARA entry.");
                      }}
                    />
                  ),
                },
              ]}
            />
          ) : (
            <List density="balanced" edge="flush">
              {rows.map((r) => {
                const rv = calcRisk(r.impact, r.feasibility);
                return (
                  <ListItem
                    key={r.id}
                    label={
                      <HStack justify="between" align="center" gap={2} wrap="wrap">
                        <Text weight="semibold">{r.id}: {r.asset}</Text>
                        <Badge variant={riskBadgeVariant(rv)} label={`R${rv}`} />
                      </HStack>
                    }
                    description={
                      <VStack gap={2}>
                        <Text type="supporting" color="secondary">
                          {r.property} | I:{r.impact} F:{r.feasibility} | {r.ref}
                        </Text>
                        <Text type="supporting" display="block">{r.threat}</Text>
                        <Text type="supporting" color="secondary" display="block">Damage: {r.damage}</Text>
                        <Text type="supporting" display="block">
                          <Text weight="semibold">{r.treatment}: </Text>
                          {r.goal}
                        </Text>
                        <HStack>
                          <Button
                            label="Remove"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              onSaveRows(rows.filter((x) => x.id !== r.id));
                              onToast("Removed TARA entry.");
                            }}
                          />
                        </HStack>
                      </VStack>
                    }
                  />
                );
              })}
            </List>
          )}
        </Card>
      </VStack>
    </VStack>
  );
}
