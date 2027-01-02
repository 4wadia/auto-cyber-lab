import { useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { List, ListItem } from "@astryxdesign/core/List";
import { Code } from "@astryxdesign/core/Code";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { ACL_DATA } from "../data/curriculum";
import { bytesToHex, hex } from "../utils/storage";
import { useMediaQuery } from "../utils/useMediaQuery";

interface ParsedFrame {
  id: number;
  idHex: string;
  isExt: boolean;
  bytes: number[];
}

function parseCanFrame(raw: string): ParsedFrame | null {
  const parts = raw.trim().replace(/\s+/g, "").split("#");
  if (parts.length !== 2) return null;
  const idHex = parts[0].replace(/^0x/i, "");
  const dataHex = parts[1].replace(/[^0-9a-fA-F]/g, "");
  if (!/^[0-9a-fA-F]+$/.test(idHex) || dataHex.length % 2 !== 0 || dataHex.length > 128) return null;
  const id = parseInt(idHex, 16);
  if (!Number.isFinite(id) || id > 0x1fffffff) return null;
  const bytes: number[] = [];
  for (let i = 0; i < dataHex.length; i += 2) bytes.push(parseInt(dataHex.slice(i, i + 2), 16));
  return { id, idHex: idHex.toUpperCase(), isExt: idHex.length > 3 || id > 0x7ff, bytes };
}

function detectIsoTp(bytes: number[]): string {
  if (!bytes.length) return "Empty payload";
  const pci = (bytes[0] >> 4) & 0x0f;
  const low = bytes[0] & 0x0f;
  if (pci === 0) return `Single Frame (SF) - Length = ${low} byte(s)`;
  if (pci === 1 && bytes.length >= 2) return `First Frame (FF) - Total Length = ${(low << 8) | bytes[1]} bytes`;
  if (pci === 2) return `Consecutive Frame (CF) - Seq #${low}`;
  if (pci === 3) return `Flow Control (FC) - FS=${low === 0 ? "CTS" : low === 1 ? "Wait" : "Overflow"}`;
  return "Raw / Non-ISO-TP payload";
}

export function CanLabView({ onToast }: { onToast: (msg: string) => void }) {
  const isWide = useMediaQuery("(min-width: 640px)");
  const [rawFrame, setRawFrame] = useState("7E8#046701A1B2000000");
  const [parsed, setParsed] = useState<ParsedFrame>(() => parseCanFrame("7E8#046701A1B2000000")!);
  const [dbcLine, setDbcLine] = useState("");
  const [startByte, setStartByte] = useState("0");
  const [length, setLength] = useState("2");
  const [endian, setEndian] = useState("be");
  const [factor, setFactor] = useState("1");
  const [offset, setOffset] = useState("0");

  function decode(input: string) {
    const res = parseCanFrame(input);
    if (!res) {
      onToast("Invalid format. Example: 7E8#046701A1B2000000");
      return;
    }
    setParsed(res);
  }

  const prio = parsed.isExt
    ? parsed.id <= 0x0ffffff ? "Very High" : "Normal (29-bit)"
    : parsed.id < 0x100 ? "Very High (Safety-critical)" : parsed.id < 0x400 ? "High" : "Standard / Diagnostic";

  const sb = Math.max(0, Math.min(7, Number(startByte) || 0));
  const ln = Math.max(1, Math.min(4, Number(length) || 1));
  const parsedFac = factor.trim() === "" ? NaN : Number(factor);
  const fac = Number.isFinite(parsedFac) ? parsedFac : 1;
  const parsedOff = Number(offset);
  const off = Number.isFinite(parsedOff) ? parsedOff : 0;
  const slice = parsed.bytes.slice(sb, sb + ln);
  let rawVal = 0;
  if (endian === "be") slice.forEach((b) => (rawVal = rawVal * 256 + b));
  else for (let i = slice.length - 1; i >= 0; i--) rawVal = rawVal * 256 + slice[i];
  const phys = rawVal * fac + off;

  return (
    <VStack gap={5}>
      <VStack gap={1}>
        <Heading level={1}>CAN Decoder</Heading>
        <Text color="secondary">Inspect arbitration priority, ISO-TP headers, 64-bit layout, and scaled signals.</Text>
      </VStack>

      <Card padding={5} elevation="low">
        <VStack gap={3}>
          <HStack gap={2} align="end">
            <div style={{ flex: 1, minWidth: 0 }}>
              <TextInput
                label="Raw Frame (ID#DATA)"
                value={rawFrame}
                onChange={setRawFrame}
                placeholder="123#1122334455667788"
                onEnter={() => decode(rawFrame)}
              />
            </div>
            <Button label="Decode" variant="primary" onClick={() => decode(rawFrame)} />
          </HStack>
          <HStack gap={2} wrap="wrap">
            {ACL_DATA.canSamples.map((s) => (
              <Button
                key={s.label}
                label={s.label}
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRawFrame(s.frame);
                  decode(s.frame);
                }}
              />
            ))}
          </HStack>
        </VStack>
      </Card>

      <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
        <Card padding={5} elevation="low">
          <VStack gap={3}>
            <Heading level={2}>Frame Breakdown</Heading>
            <List density="compact" edge="flush">
              {[
                { k: "Arbitration ID", v: `0x${parsed.idHex} (${parsed.id})` },
                { k: "Frame Type", v: parsed.isExt ? "Extended (29-bit)" : "Standard (11-bit)" },
                { k: "Priority", v: prio },
                { k: "DLC", v: `${parsed.bytes.length} byte(s)` },
                { k: "ISO-TP", v: detectIsoTp(parsed.bytes) },
              ].map((row) =>
                isWide ? (
                  <ListItem
                    key={row.k}
                    label={row.k}
                    endContent={<Text type="code" weight="medium">{row.v}</Text>}
                  />
                ) : (
                  <ListItem
                    key={row.k}
                    label={<Text type="supporting" color="secondary">{row.k}</Text>}
                    description={<Text type="code" weight="medium" display="block">{row.v}</Text>}
                  />
                )
              )}
            </List>
            <VStack gap={1}>
              <Text type="supporting" color="secondary">ASCII Payload</Text>
              <Code>
                {parsed.bytes.map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join(" ")}
              </Code>
            </VStack>
          </VStack>
        </Card>

        <Card padding={5} elevation="low">
          <VStack gap={3}>
            <Heading level={2}>64-Bit Matrix</Heading>
            <VStack gap={2}>
              {parsed.bytes.map((b, idx) => (
                <HStack key={idx} gap={2} align="center" wrap="wrap">
                  <Text type="code" color="secondary" hasTabularNumbers>B{idx}</Text>
                  <Text type="code" color="accent" weight="medium" hasTabularNumbers>0x{hex(b)}</Text>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {Array.from({ length: 8 }, (_, bit) => {
                      const val = (b >> (7 - bit)) & 1;
                      return (
                        <span
                          key={bit}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 22,
                            height: 24,
                            borderRadius: "var(--radius-inner)",
                            fontFamily: "var(--font-family-code)",
                            fontSize: 12,
                            fontWeight: val ? 600 : 400,
                            fontVariantNumeric: "tabular-nums",
                            background: val ? "var(--color-info-muted)" : "var(--color-background-muted)",
                            color: val ? "var(--color-text-info)" : "var(--color-text-secondary)",
                          }}
                        >
                          {val}
                        </span>
                      );
                    })}
                  </div>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Card>
      </Grid>

      <Card padding={5} elevation="low">
        <VStack gap={3}>
          <Heading level={2}>Signal Extractor</Heading>
          <Text type="supporting" color="secondary">
            Load a sample <Code size="inherit">.dbc</Code> signal definition to populate the decoder and extractor:
          </Text>
          <HStack gap={2} wrap="wrap">
            {ACL_DATA.dbcSamples.map((s) => (
              <Button
                key={s.label}
                label={s.label}
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRawFrame(s.frame);
                  decode(s.frame);
                  setStartByte(String(s.startByte));
                  setLength(String(s.length));
                  setEndian(s.endian);
                  setFactor(String(s.factor));
                  setOffset(String(s.offset));
                  setDbcLine(s.line);
                  onToast(`Loaded DBC signal: ${s.label}`);
                }}
              />
            ))}
          </HStack>
          <div style={{ minHeight: 56 }}>
            <CodeBlock
              code={(dbcLine || "Pick a DBC sample above to preview its SG_ definition.").trim()}
              title="DBC Signal"
              width="100%"
              isWrapped
              hasLanguageLabel={false}
            />
          </div>
          {isWide ? (
            <VStack gap={3}>
              <Grid columns={3} gap={3}>
                <TextInput label="Start Byte" value={startByte} onChange={setStartByte} />
                <TextInput label="Length (bytes)" value={length} onChange={setLength} />
                <Selector
                  label="Endianness"
                  options={[
                    { value: "be", label: "Big (Motorola)" },
                    { value: "le", label: "Little (Intel)" },
                  ]}
                  value={endian}
                  onChange={(v) => setEndian(v ?? "be")}
                />
              </Grid>
              <Grid columns={2} gap={3}>
                <TextInput label="Factor" value={factor} onChange={setFactor} />
                <TextInput label="Offset" value={offset} onChange={setOffset} />
              </Grid>
            </VStack>
          ) : (
            <VStack gap={3}>
              <Grid columns={2} gap={3}>
                <TextInput label="Start Byte" value={startByte} onChange={setStartByte} />
                <TextInput label="Length (bytes)" value={length} onChange={setLength} />
              </Grid>
              <Grid columns={2} gap={3}>
                <TextInput label="Factor" value={factor} onChange={setFactor} />
                <TextInput label="Offset" value={offset} onChange={setOffset} />
              </Grid>
              <Selector
                label="Endianness"
                options={[
                  { value: "be", label: "Big (Motorola)" },
                  { value: "le", label: "Little (Intel)" },
                ]}
                value={endian}
                onChange={(v) => setEndian(v ?? "be")}
              />
            </VStack>
          )}
          <Card variant="muted" padding={3}>
            <Text type="code" weight="medium">
              {slice.length
                ? `Bytes[${sb}..${sb + slice.length - 1}] = ${bytesToHex(slice)}  |  Raw (${endian.toUpperCase()}) = ${rawVal} (0x${rawVal.toString(16).toUpperCase()})  |  Physical = ${phys}`
                : "Start byte beyond payload length."}
            </Text>
          </Card>
        </VStack>
      </Card>
    </VStack>
  );
}
