import { useEffect, useRef, useState, type FormEvent } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Button } from "@astryxdesign/core/Button";
import { Switch } from "@astryxdesign/core/Switch";
import { TextInput } from "@astryxdesign/core/TextInput";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Badge } from "@astryxdesign/core/Badge";
import { bytesToHex, hex } from "../utils/storage";
import { RichText } from "../components/RichText";

const NRC_NAMES: Record<number, string> = {
  0x11: "serviceNotSupported",
  0x12: "subFunctionNotSupported",
  0x13: "incorrectMessageLengthOrInvalidFormat",
  0x22: "conditionsNotCorrect",
  0x24: "requestSequenceError",
  0x31: "requestOutOfRange",
  0x33: "securityAccessDenied",
  0x35: "invalidKey",
  0x36: "exceededNumberOfAttempts",
  0x37: "requiredTimeDelayNotExpired",
  0x7e: "subFunctionNotSupportedInActiveSession",
  0x7f: "serviceNotSupportedInActiveSession",
};

const XOR_SECRET = 0x5aa5;

const UDS_QUICK = [
  { label: "10 01 Default", cmd: "10 01" },
  { label: "10 03 Extended", cmd: "10 03" },
  { label: "22 F1 90 VIN", cmd: "22 F1 90" },
  { label: "22 F1 87 Part#", cmd: "22 F1 87" },
  { label: "22 F1 95 SW Ver", cmd: "22 F1 95" },
  { label: "27 01 Seed", cmd: "27 01" },
  { label: "27 02 Bad Key", cmd: "27 02 00 00" },
  { label: "2E F1 90 WriteVIN", cmd: "2E F1 90 57 41 5A 53 41 4D" },
  { label: "19 02 FF DTCs", cmd: "19 02 FF" },
  { label: "14 FF FF FF Clear", cmd: "14 FF FF FF" },
  { label: "31 01 FF 00 Routine", cmd: "31 01 FF 00" },
  { label: "3E 00 Present", cmd: "3E 00" },
];

interface EcuState {
  session: number;
  unlocked: boolean;
  seed: number | null;
  attempts: number;
  lockoutUntil: number;
  lockoutCount: number;
  hardened: boolean;
  vin: string;
  dtcs: string[];
}

function initialEcu(): EcuState {
  return {
    session: 0x01,
    unlocked: false,
    seed: null,
    attempts: 0,
    lockoutUntil: 0,
    lockoutCount: 0,
    hardened: true,
    vin: "WAZSAM2026IN00123",
    dtcs: ["01 33 08", "C0 73 00"],
  };
}

function sessionName(s: number) {
  return s === 0x01 ? "Default (0x01)" : s === 0x02 ? "Programming (0x02)" : "Extended (0x03)";
}

interface UdsResponse {
  ok: boolean;
  bytes: number[];
  detail: string;
}

function nrc(sid: number, code: number, note = ""): UdsResponse {
  return {
    ok: false,
    bytes: [0x7f, sid, code],
    detail: `NRC 0x${hex(code)} (${NRC_NAMES[code] || "unknown"})${note ? ": " + note : ""}`,
  };
}

function runUds(ecu: EcuState, reqBytes: number[]): { next: EcuState; res: UdsResponse } {
  const s = { ...ecu, dtcs: [...ecu.dtcs] };
  if (!reqBytes.length) return { next: s, res: nrc(0x00, 0x13, "Empty request") };
  const sid = reqBytes[0];
  const now = Date.now();

  if (sid === 0x10) {
    if (reqBytes.length !== 2) return { next: s, res: nrc(sid, 0x13) };
    const sub = reqBytes[1];
    if (![0x01, 0x02, 0x03].includes(sub)) return { next: s, res: nrc(sid, 0x12) };
    s.session = sub;
    if (sub === 0x01) {
      s.unlocked = false;
      s.seed = null;
    }
    return { next: s, res: { ok: true, bytes: [0x50, sub, 0x00, 0x32, 0x01, 0xf4], detail: `Switched to ${sessionName(sub)}` } };
  }
  if (sid === 0x3e) {
    if (reqBytes.length !== 2) return { next: s, res: nrc(sid, 0x13) };
    return {
      next: s,
      res: reqBytes[1] === 0x00 ? { ok: true, bytes: [0x7e, 0x00], detail: "Session timer refreshed" } : nrc(sid, 0x12),
    };
  }
  if (sid === 0x22) {
    if (reqBytes.length !== 3) return { next: s, res: nrc(sid, 0x13) };
    const did = (reqBytes[1] << 8) | reqBytes[2];
    const asciiBytes = (str: string) => Array.from(str).map((ch) => ch.charCodeAt(0));
    const map: Record<number, { label: string; data: number[] }> = {
      0xf190: { label: `VIN: ${s.vin}`, data: asciiBytes(s.vin) },
      0xf187: { label: "Part#: ECU-ACLAB-01", data: asciiBytes("ECU-ACLAB-01") },
      0xf18c: { label: "Serial: SN-2026-0042", data: asciiBytes("SN-2026-0042") },
      0xf195: { label: "SW Ver: v1.4.2-hardened", data: asciiBytes("v1.4.2") },
    };
    if (!map[did]) return { next: s, res: nrc(sid, 0x31, `DID 0x${hex(did, 4)} not found`) };
    return { next: s, res: { ok: true, bytes: [0x62, reqBytes[1], reqBytes[2], ...map[did].data], detail: map[did].label } };
  }
  if (sid === 0x2e) {
    if (reqBytes.length < 4) return { next: s, res: nrc(sid, 0x13) };
    if (s.session === 0x01) return { next: s, res: nrc(sid, 0x7f, "Switch to Extended Session (10 03) first") };
    if (!s.unlocked) return { next: s, res: nrc(sid, 0x33, "Unlock SecurityAccess (27 01 -> 27 02) first") };
    const did = (reqBytes[1] << 8) | reqBytes[2];
    if (did !== 0xf190) return { next: s, res: nrc(sid, 0x31, "Only DID F190 (VIN) is writable") };
    s.vin = reqBytes
      .slice(3)
      .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : "."))
      .join("");
    return { next: s, res: { ok: true, bytes: [0x6e, reqBytes[1], reqBytes[2]], detail: `Updated VIN to "${s.vin}"` } };
  }
  if (sid === 0x27) {
    if (reqBytes.length < 2) return { next: s, res: nrc(sid, 0x13) };
    if (s.session === 0x01) return { next: s, res: nrc(sid, 0x7f, "Requires Extended/Programming session (10 03)") };
    if (s.hardened && now < s.lockoutUntil) {
      return { next: s, res: nrc(sid, 0x37, `Locked out for ${Math.ceil((s.lockoutUntil - now) / 1000)}s`) };
    }
    const sub = reqBytes[1];
    if (sub === 0x01) {
      if (reqBytes.length !== 2) return { next: s, res: nrc(sid, 0x13) };
      if (s.unlocked) return { next: s, res: { ok: true, bytes: [0x67, 0x01, 0x00, 0x00], detail: "Already unlocked" } };
      s.seed = Math.floor(Math.random() * 0xfffe) + 1;
      return {
        next: s,
        res: {
          ok: true,
          bytes: [0x67, 0x01, (s.seed >> 8) & 0xff, s.seed & 0xff],
          detail: `Seed 0x${hex(s.seed, 4)} (demo key = seed ^ 0x5AA5)`,
        },
      };
    }
    if (sub === 0x02) {
      if (reqBytes.length !== 4) return { next: s, res: nrc(sid, 0x13, "Expected 27 02 <HH> <LL>") };
      if (s.seed === null) return { next: s, res: nrc(sid, 0x24, "Send 27 01 RequestSeed first") };
      const sentKey = (reqBytes[2] << 8) | reqBytes[3];
      if (sentKey === (s.seed ^ XOR_SECRET)) {
        s.unlocked = true;
        s.seed = null;
        s.attempts = 0;
        s.lockoutCount = 0;
        return { next: s, res: { ok: true, bytes: [0x67, 0x02], detail: "SecurityAccess GRANTED. ECU unlocked." } };
      }
      s.attempts += 1;
      s.seed = null;
      if (s.hardened && s.attempts >= 3) {
        s.lockoutCount += 1;
        const delaySec = Math.min(60, 5 * Math.pow(2, s.lockoutCount - 1));
        s.lockoutUntil = Date.now() + delaySec * 1000;
        return { next: s, res: nrc(sid, 0x36, `Lockout started. Wait ${delaySec}s (doubles each time).`) };
      }
      return { next: s, res: nrc(sid, 0x35, `Wrong key (attempt ${s.attempts})`) };
    }
    return { next: s, res: nrc(sid, 0x12) };
  }
  if (sid === 0x19) {
    if (reqBytes.length < 2) return { next: s, res: nrc(sid, 0x13) };
    if (reqBytes[1] !== 0x02) return { next: s, res: nrc(sid, 0x12) };
    const out = [0x59, 0x02, 0x09];
    s.dtcs.forEach((d) => {
      d.split(" ").forEach((x) => out.push(parseInt(x, 16)));
      out.push(0x28);
    });
    return { next: s, res: { ok: true, bytes: out, detail: s.dtcs.length ? `${s.dtcs.length} DTC(s): ${s.dtcs.join(", ")}` : "No DTCs stored" } };
  }
  if (sid === 0x14) {
    if (reqBytes.length !== 4) return { next: s, res: nrc(sid, 0x13) };
    s.dtcs = [];
    return { next: s, res: { ok: true, bytes: [0x54], detail: "All DTCs cleared" } };
  }
  if (sid === 0x31) {
    if (reqBytes.length < 4) return { next: s, res: nrc(sid, 0x13) };
    if (s.session === 0x01) return { next: s, res: nrc(sid, 0x7f, "Requires Extended Session (10 03)") };
    if (!s.unlocked) return { next: s, res: nrc(sid, 0x33, "Requires SecurityAccess unlock") };
    return { next: s, res: { ok: true, bytes: [0x71, reqBytes[1], reqBytes[2], reqBytes[3], 0x00], detail: "Routine executed cleanly" } };
  }
  return { next: s, res: nrc(sid, 0x11, `SID 0x${hex(sid)} not supported`) };
}

export function UdsLabView({ onToast }: { onToast: (msg: string) => void }) {
  const [ecu, setEcu] = useState<EcuState>(initialEcu);
  const [hexInput, setHexInput] = useState("10 03");
  const [logs, setLogs] = useState<string[]>([
    "SYS: Virtual ECU ready on vcan0. Send 10 03 -> 27 01 -> Simulate Brute-Force.",
  ]);
  const [now, setNow] = useState(Date.now());
  const consoleRef = useRef<HTMLDivElement>(null);
  const flowRailRef = useRef<HTMLDivElement>(null);
  const flowCarrierRef = useRef<HTMLSpanElement>(null);
  const flowAnimRef = useRef<Animation | null>(null);
  const flowTimersRef = useRef<number[]>([]);
  const [flowStep, setFlowStep] = useState(-1);
  const [flowFault, setFlowFault] = useState(false);
  const [flowTone, setFlowTone] = useState<"tx" | "ok" | "fault">("tx");
  const [flowReturnNode, setFlowReturnNode] = useState<number | null>(null);
  const [flowShake, setFlowShake] = useState(false);

  function clearFlow() {
    flowTimersRef.current.forEach((id) => window.clearTimeout(id));
    flowTimersRef.current = [];
    if (flowAnimRef.current) {
      flowAnimRef.current.cancel();
      flowAnimRef.current = null;
    }
  }

  function resetFlowVisuals() {
    clearFlow();
    setFlowStep(-1);
    setFlowReturnNode(null);
    setFlowFault(false);
    setFlowShake(false);
    if (flowCarrierRef.current) flowCarrierRef.current.style.opacity = "0";
  }

  useEffect(() => clearFlow, []);

  useEffect(() => {
    const el = consoleRef.current;
    if (!el) return;
    const scroller = el.querySelector<HTMLElement>("pre, code") ?? el;
    const target = scroller.scrollHeight > scroller.clientHeight ? scroller : el;
    target.scrollTo({
      top: target.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [logs]);

  function scheduleFlow(fn: () => void, delayMs: number) {
    const id = window.setTimeout(fn, delayMs);
    flowTimersRef.current.push(id);
  }

  function pulseFlow(ok: boolean) {
    clearFlow();
    setFlowFault(!ok);
    setFlowReturnNode(null);
    setFlowShake(false);
    setFlowTone("tx");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlowStep(ok ? 3 : 4);
      scheduleFlow(() => {
        setFlowStep(-1);
        setFlowFault(false);
      }, 1200);
      return;
    }

    const rail = flowRailRef.current;
    const carrier = flowCarrierRef.current;
    const gapRaw = getComputedStyle(document.documentElement).getPropertyValue("--flow-gap");
    const gap = parseFloat(gapRaw) || 8;
    const railW = rail?.getBoundingClientRect().width ?? 320;
    const nodeW = (railW - gap * 4) / 5;
    const stride = nodeW + gap;

    setFlowStep(0);

    if (ok) {
      // Forward wave: Tester -> CAN FD -> VEOS -> ECU
      scheduleFlow(() => setFlowStep(1), 90);
      scheduleFlow(() => setFlowStep(2), 190);
      scheduleFlow(() => {
        setFlowStep(3);
        setFlowTone("ok");
      }, 290);
      // Reply bounce: ECU -> VEOS -> CAN FD -> Tester (Signal Sage)
      scheduleFlow(() => setFlowReturnNode(2), 480);
      scheduleFlow(() => setFlowReturnNode(1), 580);
      scheduleFlow(() => setFlowReturnNode(0), 680);
      scheduleFlow(() => resetFlowVisuals(), 1150);

      if (carrier) {
        flowAnimRef.current = carrier.animate(
          [
            { transform: `translateX(0px)`, opacity: 0, offset: 0 },
            { transform: `translateX(0px)`, opacity: 1, offset: 0.06 },
            { transform: `translateX(${stride * 3}px)`, opacity: 1, offset: 0.39 },
            { transform: `translateX(${stride * 3}px)`, opacity: 1, offset: 0.48 },
            { transform: `translateX(0px)`, opacity: 1, offset: 0.88 },
            { transform: `translateX(0px)`, opacity: 0, offset: 1 },
          ],
          { duration: 780, easing: "linear", fill: "none" }
        );
      }
    } else {
      // Fault path: Tester -> CAN FD -> VEOS -> ECU -> DTC (Braun Orange + 4px fault nudge)
      scheduleFlow(() => setFlowStep(1), 90);
      scheduleFlow(() => setFlowStep(2), 190);
      scheduleFlow(() => {
        setFlowStep(3);
        setFlowTone("fault");
      }, 290);
      scheduleFlow(() => {
        setFlowStep(4);
        setFlowShake(true);
      }, 410);
      scheduleFlow(() => setFlowShake(false), 660);
      scheduleFlow(() => resetFlowVisuals(), 1450);

      if (carrier) {
        flowAnimRef.current = carrier.animate(
          [
            { transform: `translateX(0px)`, opacity: 0, offset: 0 },
            { transform: `translateX(0px)`, opacity: 1, offset: 0.08 },
            { transform: `translateX(${stride * 3}px)`, opacity: 1, offset: 0.62 },
            { transform: `translateX(${stride * 4}px)`, opacity: 1, offset: 0.86 },
            { transform: `translateX(${stride * 4}px)`, opacity: 0, offset: 1 },
          ],
          { duration: 500, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "none" }
        );
      }
    }
  }

  useEffect(() => {
    if (ecu.lockoutUntil <= Date.now()) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [ecu.lockoutUntil]);

  const lockedRemaining = Math.max(0, Math.ceil((ecu.lockoutUntil - now) / 1000));

  function sendHex(raw: string, baseEcu = ecu): EcuState {
    const clean = raw.replace(/0x/gi, "").replace(/[^0-9a-fA-F]/g, "");
    if (!clean || clean.length % 2 !== 0) {
      onToast("Enter even-length hex bytes, e.g. 10 03");
      return baseEcu;
    }
    const req: number[] = [];
    for (let i = 0; i < clean.length; i += 2) req.push(parseInt(clean.slice(i, i + 2), 16));
    const { next, res } = runUds(baseEcu, req);
    setEcu(next);
    pulseFlow(res.ok);
    setLogs((prev) => [
      ...prev,
      `TX 0x7E0 -> ${bytesToHex(req)}`,
      `RX 0x7E8 <- ${bytesToHex(res.bytes)}  | ${res.detail}`,
    ]);
    return next;
  }

  function handleForm(e: FormEvent) {
    e.preventDefault();
    sendHex(hexInput);
  }

  function handleComputeKey() {
    let cur = ecu;
    if (cur.session === 0x01) cur = sendHex("10 03", cur);
    if (cur.seed === null) cur = sendHex("27 01", cur);
    if (cur.seed !== null) {
      const k = cur.seed ^ XOR_SECRET;
      setHexInput(`27 02 ${hex((k >> 8) & 0xff)} ${hex(k & 0xff)}`);
      setLogs((prev) => [...prev, `KEYGEN: 0x${hex(cur.seed!, 4)} ^ 0x5AA5 = 0x${hex(k, 4)} (press Send)`]);
    }
  }

  function handleBruteForce() {
    let cur = ecu;
    const added: string[] = [];
    if (cur.session === 0x01) {
      const r0 = runUds(cur, [0x10, 0x03]);
      cur = r0.next;
      added.push(`TX 0x7E0 -> 10 03`, `RX 0x7E8 <- ${bytesToHex(r0.res.bytes)}  | ${r0.res.detail}`);
    }
    added.push(`ATTACK: Automated brute-force (${cur.hardened ? "Hardened" : "Vulnerable"} mode)...`);
    let blocked = false;
    for (let i = 1; i <= 6; i++) {
      const sr = runUds(cur, [0x27, 0x01]);
      cur = sr.next;
      if (!sr.res.ok) {
        added.push(`Try #${i}: <- ${bytesToHex(sr.res.bytes)}  | ${sr.res.detail}`);
        blocked = true;
        break;
      }
      const guess = (0x1234 + i) & 0xffff;
      const kr = runUds(cur, [0x27, 0x02, (guess >> 8) & 0xff, guess & 0xff]);
      cur = kr.next;
      added.push(`Try #${i} (0x${hex(guess, 4)}): <- ${bytesToHex(kr.res.bytes)}  | ${kr.res.detail}`);
      if (kr.res.bytes[2] === 0x36 || kr.res.bytes[2] === 0x37) {
        blocked = true;
        break;
      }
    }
    added.push(
      blocked
        ? "RESULT: Stopped by NRC 0x36/0x37 lockout. Residual risk: weak XOR math still requires HMAC/ECDSA."
        : "RESULT: Vulnerable ECU allowed unlimited guesses. The weak key can be found quickly."
    );
    setEcu(cur);
    setNow(Date.now());
    pulseFlow(!blocked);
    setLogs((prev) => [...prev, ...added]);
  }

  return (
    <VStack gap={5}>
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={1}>
          <Heading level={1}>UDS Simulator</Heading>
          <Text color="secondary">
            Virtual ISO 14229 ECU comparing vulnerable vs hardened SecurityAccess.
          </Text>
        </VStack>
        <HStack gap={3} align="center" wrap="wrap">
          <Switch
            label="Hardened Lockout"
            value={ecu.hardened}
            onChange={(checked) => {
              setEcu((prev) => ({
                ...prev,
                hardened: checked,
                lockoutUntil: checked ? prev.lockoutUntil : 0,
              }));
              setLogs((prev) => [
                ...prev,
                `SYS: Hardened Lockout ${checked ? "ON (NRC 0x37 exponential backoff)" : "OFF (vulnerable)"}`,
              ]);
            }}
          />
          <Button
            label="Reset ECU"
            variant="secondary"
            onClick={() => {
              resetFlowVisuals();
              setEcu((prev) => ({ ...initialEcu(), hardened: prev.hardened }));
              setLogs((prev) => [...prev, "SYS: Virtual ECU reset to Default Session (0x01), Locked."]);
            }}
          />
        </HStack>
      </HStack>

      <Grid columns={{ minWidth: 300, max: 2 }} gap={4} align="start">
        <VStack gap={4}>
          <Card padding={5} elevation="low">
            <VStack gap={3}>
              <Heading level={2}>ECU State</Heading>
              <Grid columns={{ minWidth: 140, max: 2 }} gap={3}>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">Session</Text>
                    <Text type="code" weight="medium">{sessionName(ecu.session)}</Text>
                  </VStack>
                </Card>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">SecurityAccess</Text>
                    <Badge
                      variant={ecu.unlocked ? "success" : "warning"}
                      label={ecu.unlocked ? "UNLOCKED" : "LOCKED"}
                    />
                  </VStack>
                </Card>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">Current Seed</Text>
                    <Text type="code" weight="medium" hasTabularNumbers>{ecu.seed !== null ? `0x${hex(ecu.seed, 4)}` : "None"}</Text>
                  </VStack>
                </Card>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">Failed Attempts</Text>
                    <Text type="code" weight="medium" hasTabularNumbers>
                      {ecu.attempts}
                      {lockedRemaining > 0 ? ` (${lockedRemaining}s lock)` : ""}
                    </Text>
                  </VStack>
                </Card>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">Stored DTCs</Text>
                    <Text type="code" weight="medium" hasTabularNumbers>{ecu.dtcs.length}</Text>
                  </VStack>
                </Card>
                <Card variant="muted" padding={3}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">VIN (F190)</Text>
                    <Text type="code" weight="medium" hasTabularNumbers>{ecu.vin}</Text>
                  </VStack>
                </Card>
              </Grid>
            </VStack>
          </Card>

          <Card padding={5} elevation="low">
            <VStack gap={3}>
              <Heading level={2}>Send Request</Heading>
              <form onSubmit={handleForm}>
                <HStack gap={2} align="end">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <TextInput
                      label="UDS hex request bytes"
                      isLabelHidden
                      value={hexInput}
                      onChange={setHexInput}
                      placeholder="10 03"
                    />
                  </div>
                  <Button label="Send" type="submit" variant="primary" />
                </HStack>
              </form>
              <HStack gap={2} wrap="wrap">
                {UDS_QUICK.map((q) => (
                  <Button
                    key={q.cmd}
                    label={q.label}
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setHexInput(q.cmd);
                      sendHex(q.cmd);
                    }}
                  />
                ))}
              </HStack>
              <Text type="supporting" color="secondary">
                <RichText text="Supports `10` Session, `22` ReadDID, `2E` WriteVIN, `27` SecurityAccess, `19` ReadDTC, `14` ClearDTC, `31` Routine, `3E` TesterPresent." inline />
              </Text>
            </VStack>
          </Card>
        </VStack>

        <VStack gap={4}>
          <Card padding={5} elevation="low">
            <VStack gap={4}>
              <HStack justify="between" align="center" wrap="wrap" gap={2}>
                <VStack gap={1}>
                  <Heading level={2}>CAN / UDS Console</Heading>
                  <Text type="code" color="secondary">TX 0x7E0, RX 0x7E8</Text>
                </VStack>
                <Button
                  label="Clear"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    resetFlowVisuals();
                    setLogs([]);
                  }}
                />
              </HStack>
              <div
                ref={flowRailRef}
                className="din-flow"
                aria-label="Live signal flow across vehicle stack"
              >
                <div className="din-flow-rail" aria-hidden="true">
                  <span className="din-flow-track-line" />
                  <span ref={flowCarrierRef} className="din-flow-carrier" data-tone={flowTone}>
                    <span className="din-flow-dot" />
                  </span>
                </div>
                {["Tester", "CAN FD", "VEOS", "ECU", "DTC"].map((name, idx) => {
                  const isReturnLit = !flowFault && flowReturnNode !== null && idx === flowReturnNode;
                  const isForwardLit = flowStep >= 0 && idx <= flowStep && (idx < 4 || flowFault);
                  const state = isReturnLit
                    ? "ok"
                    : isForwardLit
                      ? flowFault && (idx === 3 || idx === 4)
                        ? "fault"
                        : "ok"
                      : "idle";
                  const shake = flowShake && idx === 4;
                  return (
                    <div
                      key={name}
                      className="din-flow-node"
                      data-active={state}
                      data-shake={shake ? "true" : undefined}
                    >
                      <span>{name}</span>
                    </div>
                  );
                })}
              </div>
              <div ref={consoleRef}>
                <CodeBlock
                  code={(logs.length ? logs.join("\n") : "Console cleared.").trim()}
                  title="Session log"
                  width="100%"
                  maxHeight={420}
                  isWrapped
                  hasLanguageLabel={false}
                />
              </div>
            </VStack>
          </Card>

          <Card padding={5} elevation="low">
            <VStack gap={3}>
              <Heading level={2}>Key Attack Demo</Heading>
              <Text type="supporting" color="secondary">
                Brute-forces the weak 2-byte XOR key (seed XOR 0x5AA5). Toggle Hardened Lockout above to compare.
              </Text>
              <HStack gap={2} wrap="wrap">
                <Button label="Simulate Brute-Force" variant="destructive" onClick={handleBruteForce} />
                <Button label="Compute Key" variant="secondary" onClick={handleComputeKey} />
              </HStack>
            </VStack>
          </Card>
        </VStack>
      </Grid>
    </VStack>
  );
}
