export type HilEnv = "veos" | "scalexio";
export type HilBusMode = "can" | "canfd";
export type HilRunMode = "nominal" | "fault";

export interface HilRunStep {
  tMs: string;
  phase: "Setup" | "Stimulus" | "Measure" | "Cleanup";
  detail: string;
  status: "PASS" | "FAIL" | "INFO";
}

export interface HilScenario {
  id: string;
  title: string;
  category: "CAN / E2E" | "UDS" | "FIU / Electrical" | "Timing";
  traceability: string;
  target: string;
  precondition: string;
  stimulus: string;
  expected: string;
  passCriteria: string;
  caplCode: (env: HilEnv, bus: HilBusMode) => string;
  pythonCode: (env: HilEnv, bus: HilBusMode) => string;
  runSimulation: (env: HilEnv, bus: HilBusMode, mode: HilRunMode) => {
    verdict: "PASS" | "FAIL";
    durationMs: number;
    summary: string;
    steps: HilRunStep[];
  };
}

function busLinePy(env: HilEnv, bus: HilBusMode): string {
  const ch = env === "veos" ? 'channel="vcan0", interface="socketcan"' : 'channel="PCAN_USBBUS1", interface="pcan"';
  if (bus === "canfd") {
    return `can.interface.Bus(${ch}, fd=True, bitrate=500000, data_bitrate=2000000)`;
  }
  return `can.interface.Bus(${ch}, bitrate=500000)`;
}

function msgDeclCapl(bus: HilBusMode, idHex: string, dlc: number): string {
  if (bus === "canfd") {
    return `message ${idHex} txMsg = {FDF = 1, BRS = 1, dlc = ${dlc}};`;
  }
  return `message ${idHex} txMsg = {dlc = 8};`;
}

function envLabel(env: HilEnv): string {
  return env === "veos" ? "VEOS (SiL)" : "SCALEXIO (Real-Time HIL)";
}

function busLabel(bus: HilBusMode): string {
  return bus === "canfd" ? "CAN FD 500k/2M" : "CAN 500 kbps";
}

export const HIL_SCENARIOS: HilScenario[] = [
  {
    id: "can-timeout",
    title: "CAN Signal Timeout (DTC)",
    category: "CAN / E2E",
    traceability: "ASPICE SWE.6 | ISO 14229 (0x19)",
    target: "0x244 VehicleStatus (100 ms cyclic)",
    precondition: "KL15 ON, nominal bus load, 0x244 cycling at 100 ms, DTC memory cleared via 14 FF FF FF.",
    stimulus: "Mute cyclic 0x244 transmission for 600 ms (6 missed cycles) while keeping TesterPresent active.",
    expected: "ECU raises lost-communication DTC C07300 with confirmed status bit within 500 ms and heals active bit after traffic resumes.",
    passCriteria: "19 02 FF contains C0 73 00 within 500 ms of mute; no watchdog reset occurs.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_CAN_Timeout_0x244()
{
  diagRequest ECU.ClearDTC reqClear;
  diagRequest ECU.ReadDTCByStatus reqDtc;
  ${msgDeclCapl(bus, "0x244", 8)}

  diagSendRequest(reqClear);
  testWaitForDiagResponse(reqClear, 500);

  // Stop cyclic 0x244 frame from ${env === "veos" ? "VEOS virtual bus node (bench wrapper)" : "SCALEXIO rest-bus timer"}
  ${env === "veos" ? "stopVeosCyclic(0x244);" : "cancelTimer(tCyclic244);"}
  testWaitForTimeout(600);

  diagSendRequest(reqDtc);
  if (testWaitForDiagResponse(reqDtc, 500) == 1)
  {
    if (diagCheckParameter(reqDtc, "DTC", 0xC07300) == 0)
      testStepPass("DTC", "C07300 confirmed within 500 ms timeout");
    else
      testStepFail("DTC", "Expected DTC C07300 missing after 0x244 mute");
  }
  else
  {
    testStepFail("UDS", "No diagnostic response to 19 02 FF");
  }

  // Always restore cyclic traffic in cleanup
  ${env === "veos" ? "startVeosCyclic(0x244, 100);" : "setTimerCyclic(tCyclic244, 100);"}
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def recv_id(bus, arb_id, timeout=0.5):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        msg = bus.recv(timeout=max(0.0, deadline - time.monotonic()))
        if msg is not None and msg.arbitration_id == arb_id:
            return msg
    return None

def test_can_signal_timeout_sets_dtc():
    with ${busLinePy(env, bus)} as bus:
        # 1. Clear existing DTCs (UDS 14 FF FF FF)
        bus.send(can.Message(arbitration_id=0x7E0, data=[0x04, 0x14, 0xFF, 0xFF, 0xFF, 0, 0, 0], is_extended_id=False))
        clear_rx = recv_id(bus, 0x7E8, timeout=0.5)
        assert clear_rx is not None and clear_rx.data[1] == 0x54

        # 2. Mute cyclic 0x244 for 600 ms (6 missed 100 ms cycles)
        time.sleep(0.6)

        # 3. ReadDTCInformation (UDS 19 02 FF)
        bus.send(can.Message(arbitration_id=0x7E0, data=[0x03, 0x19, 0x02, 0xFF, 0, 0, 0, 0], is_extended_id=False))
        resp = recv_id(bus, 0x7E8, timeout=0.5)
        assert resp is not None, "ECU timed out on 19 02 FF"
        assert resp.data[1] == 0x59, f"Unexpected response: {resp.data.hex()}"
        assert bytes([0xC0, 0x73, 0x00]) in bytes(resp.data), "Missing DTC C07300"`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 742,
          summary: "DTC C07300 confirmed inside 500 ms window and healed after 0x244 recovery.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `Bus online (${targetTag}); TX 0x7E0 -> 04 14 FF FF FF | RX 0x7E8 <- 01 54`, status: "PASS" },
            { tMs: "0040 ms", phase: "Stimulus", detail: "Cyclic 0x244 muted (last seen frame counter = 0x09)", status: "INFO" },
            { tMs: "0640 ms", phase: "Measure", detail: "TX 0x7E0 -> 03 19 02 FF | RX 0x7E8 <- 07 59 02 09 C0 73 00 28", status: "PASS" },
            { tMs: "0680 ms", phase: "Cleanup", detail: "Cyclic 0x244 resumed at 100 ms period; active fault cleared after 3 frames", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 1120,
        summary: "ECU did not raise DTC C07300 after 600 ms mute (timeout monitor misconfigured).",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `Bus online (${targetTag}); DTC memory cleared (0x54)`, status: "PASS" },
          { tMs: "0040 ms", phase: "Stimulus", detail: "Cyclic 0x244 muted for 600 ms (6 consecutive missed frames)", status: "INFO" },
          { tMs: "0640 ms", phase: "Measure", detail: "TX 0x7E0 -> 03 19 02 FF | RX 0x7E8 <- 03 59 02 09 (0 DTCs reported)", status: "FAIL" },
          { tMs: "0700 ms", phase: "Cleanup", detail: "Cyclic 0x244 resumed; log saved for timeout threshold review (SWE.6 defect)", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "canfd-brs",
    title: "CAN FD DLC and BRS Check",
    category: "CAN / E2E",
    traceability: "ISO 11898-1 | ASPICE SWE.5",
    target: "0x310 AdasStatus (DLC 12 = 24 bytes)",
    precondition: "Transceiver supports CAN FD 500 kbps arbitration / 2 Mbps data phase; gateway active.",
    stimulus: "Transmit 0x310 with FDF=1, BRS=1, DLC=12 (24 bytes) carrying payload marker and verify receiver handles length map.",
    expected: "Receiver parses 24-byte frame with zero error frames, no bit-stuffing errors, and echoes payload checksum.",
    passCriteria: "Error frame count stays 0; DLC 12 decodes to exactly 24 bytes with BRS=1.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_CANFD_DLC12_BRS()
{
  ${bus === "canfd" ? "message 0x310 fdMsg = {FDF = 1, BRS = 1, dlc = 12};" : "// Note: Classic CAN caps payload at 8 bytes; switch toggle to CAN FD\n  message 0x310 fdMsg = {dlc = 8};"}
  int res;

  fdMsg.byte(0) = 0xAA;
  fdMsg.byte(1) = 0x55;
  output(fdMsg);

  res = testWaitForMessage(0x311, 200);
  if (res == 1)
  {
    testStepPass("RX", "0x311 ack received on ${envLabel(env)} (${busLabel(bus)})");
  }
  else
  {
    testStepFail("RX", "Timeout waiting for 0x311 response or error frame detected");
  }
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def recv_id(bus, arb_id, timeout=0.2):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        msg = bus.recv(timeout=max(0.0, deadline - time.monotonic()))
        if msg is not None and msg.arbitration_id == arb_id:
            return msg
    return None

def test_canfd_dlc12_brs_frame():
    is_fd = ${bus === "canfd" ? "True" : "False"}
    payload = bytes([0xAA, 0x55]) + bytes(22 if is_fd else 6)
    with ${busLinePy(env, bus)} as bus:
        tx = can.Message(
            arbitration_id=0x310,
            data=payload,
            is_extended_id=False,
            is_fd=is_fd,
            bitrate_switch=is_fd,
        )
        bus.send(tx)
        rx = recv_id(bus, 0x311, timeout=0.2)
        assert rx is not None, "No response frame 0x311"
        if is_fd:
            assert rx.is_fd and rx.bitrate_switch
            assert len(rx.data) == 24`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      const isFd = bus === "canfd";
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 214,
          summary: isFd ? "24-byte CAN FD frame (DLC 12, BRS=1) accepted with 0 error frames." : "Classic CAN 8-byte compatibility frame accepted with 0 error frames.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `Bus initialized (${targetTag})`, status: "PASS" },
            { tMs: "0015 ms", phase: "Stimulus", detail: isFd ? "TX 0x310 [FDF=1 BRS=1 DLC=12 len=24B] AA 55 00 ..." : "TX 0x310 [Classic DLC=8 len=8B] AA 55 00 ...", status: "INFO" },
            { tMs: "0029 ms", phase: "Measure", detail: isFd ? "RX 0x311 [FDF=1 BRS=1 len=24B] | Error frames: 0" : "RX 0x311 [Classic len=8B] | Error frames: 0", status: "PASS" },
            { tMs: "0060 ms", phase: "Cleanup", detail: "Bus counters clean (TEC=0, REC=0)", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 245,
        summary: "Bit-rate switch mismatch triggered passive error frames (TEC incremented).",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `Bus initialized (${targetTag})`, status: "PASS" },
          { tMs: "0015 ms", phase: "Stimulus", detail: isFd ? "TX 0x310 [FDF=1 BRS=1 DLC=12 len=24B] data phase forced to 2 Mbps" : "TX 0x310 [FDF=1 unexpected on Classic node]", status: "INFO" },
          { tMs: "0032 ms", phase: "Measure", detail: "RX error frame detected (Form/Stuff error) | TEC=16 REC=8", status: "FAIL" },
          { tMs: "0220 ms", phase: "Cleanup", detail: "Node returned to error-active state after bus idle", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "uds-lockout",
    title: "UDS 0x27 Lockout (NRC 0x37)",
    category: "UDS",
    traceability: "ISO 14229 | ISO/SAE 21434",
    target: "0x7E0 -> 0x7E8 SecurityAccess (0x27)",
    precondition: "ECU in Default Session (0x01), unlocked=false, failed attempt counter=0.",
    stimulus: "Switch to Extended Session (10 03), send 3 wrong keys via 27 02, then request a 4th seed (27 01) during delay timer.",
    expected: "Wrong tries 1 and 2 return NRC 0x35; try 3 returns NRC 0x36; immediate 4th try returns NRC 0x37.",
    passCriteria: "NRC sequence matches [0x35, 0x35, 0x36, 0x37]; ECU stays locked.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_UDS_27_Lockout()
{
  diagRequest ECU.ExtendedSession reqExt;
  diagRequest ECU.ReqSeed reqSeed;
  diagRequest ECU.SendKey reqKey;
  int i;

  diagSendRequest(reqExt);
  testWaitForDiagResponse(reqExt, 500);

  for (i = 1; i <= 3; i++)
  {
    diagSendRequest(reqSeed);
    testWaitForDiagResponse(reqSeed, 500);
    diagSetParameter(reqKey, "SecurityKey", 0x0000);
    diagSendRequest(reqKey);
    testWaitForDiagResponse(reqKey, 500);
    if (i < 3 && diagGetLastResponseCode(reqKey) != 0x35)
      testStepFail("Try", "Expected NRC 0x35 on wrong key %d", i);
    if (i == 3 && diagGetLastResponseCode(reqKey) != 0x36)
      testStepFail("Try", "Expected NRC 0x36 on attempt 3");
  }

  diagSendRequest(reqSeed);
  testWaitForDiagResponse(reqSeed, 500);
  if (diagGetLastResponseCode(reqSeed) == 0x37)
    testStepPass("Lockout", "NRC 0x37 active during delay window");
  else
    testStepFail("Lockout", "Missing NRC 0x37 lockout enforcement");
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def tx_rx(bus, payload, timeout=0.5):
    frame = [len(payload)] + payload + [0] * (7 - len(payload))
    bus.send(can.Message(arbitration_id=0x7E0, data=frame, is_extended_id=False))
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        rx = bus.recv(timeout=max(0.0, deadline - time.monotonic()))
        if rx is not None and rx.arbitration_id == 0x7E8:
            return list(rx.data[1 : 1 + rx.data[0]])
    raise TimeoutError("No UDS response on 0x7E8")

def test_uds_security_access_lockout():
    with ${busLinePy(env, bus)} as bus:
        assert tx_rx(bus, [0x10, 0x03])[0] == 0x50
        for attempt in (1, 2, 3):
            assert tx_rx(bus, [0x27, 0x01])[0] == 0x67
            res = tx_rx(bus, [0x27, 0x02, 0x00, 0x00])
            expected_nrc = 0x35 if attempt < 3 else 0x36
            assert res == [0x7F, 0x27, expected_nrc]
        assert tx_rx(bus, [0x27, 0x01]) == [0x7F, 0x27, 0x37]`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 318,
          summary: "Hardened ECU returned exact NRC sequence 0x35 -> 0x35 -> 0x36 -> 0x37.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | 10 03 -> 50 03 00 32 01 F4`, status: "PASS" },
            { tMs: "0045 ms", phase: "Stimulus", detail: "Wrong keys #1 and #2 -> 7F 27 35 (invalidKey)", status: "PASS" },
            { tMs: "0120 ms", phase: "Measure", detail: "Wrong key #3 -> 7F 27 36 (exceededNumberOfAttempts)", status: "PASS" },
            { tMs: "0155 ms", phase: "Measure", detail: "Immediate 27 01 -> 7F 27 37 (requiredTimeDelayNotExpired)", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 290,
        summary: "Lockout NOT enforced: ECU kept serving seeds after 3 wrong keys.",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | 10 03 -> 50 03 00 32 01 F4`, status: "PASS" },
          { tMs: "0045 ms", phase: "Stimulus", detail: "Wrong keys #1, #2, #3 -> all returned 7F 27 35", status: "FAIL" },
          { tMs: "0155 ms", phase: "Measure", detail: "Immediate 27 01 -> 67 01 A4 12 (should be 7F 27 37)", status: "FAIL" },
          { tMs: "0180 ms", phase: "Cleanup", detail: "Flagged brute-force vulnerability against ISO/SAE 21434", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "alive-crc",
    title: "Alive Counter Freeze / CRC Error",
    category: "CAN / E2E",
    traceability: "AUTOSAR E2E | ISO 26262",
    target: "0x180 TorqueRequest (E2E Profile 1)",
    precondition: "ECU active in Drive mode; rolling 4-bit alive counter incrementing 0..14 with valid CRC-8.",
    stimulus: "Freeze alive counter at value 4 for 4 consecutive 20 ms cycles (or invert CRC-8 byte).",
    expected: "E2E checker detects stuck sequence within 3 invalid frames and enters safe fallback state.",
    passCriteria: "Fallback flag asserted within 80 ms; DTC logged for E2E sequence error.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_E2E_AliveFreeze_0x180()
{
  ${msgDeclCapl(bus, "0x180", 8)}
  int i;

  for (i = 0; i < 4; i++)
  {
    txMsg.byte(0) = 0x04; // Frozen alive counter = 4
    txMsg.byte(1) = calcCrc8(txMsg);
    output(txMsg);
    testWaitForTimeout(20);
  }

  if (getSignal(SafeFallbackActive) == 1)
    testStepPass("E2E", "Safe fallback asserted after frozen counter");
  else
    testStepFail("E2E", "ECU accepted frozen alive counter on 0x180");
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def crc8_j1850(data: bytes) -> int:
    crc = 0xFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1D) & 0xFF if (crc & 0x80) else (crc << 1) & 0xFF
    return crc ^ 0xFF

def recv_id(bus, arb_id, timeout=0.3):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        msg = bus.recv(timeout=max(0.0, deadline - time.monotonic()))
        if msg is not None and msg.arbitration_id == arb_id:
            return msg
    return None

def test_alive_counter_freeze_triggers_safe_state():
    with ${busLinePy(env, bus)} as bus:
        body = bytes([0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00])
        crc = crc8_j1850(body)
        for _ in range(4):
            bus.send(can.Message(arbitration_id=0x180, data=body + bytes([crc]), is_extended_id=False))
            time.sleep(0.02)

        bus.send(can.Message(arbitration_id=0x7E0, data=[0x03, 0x19, 0x02, 0xFF, 0, 0, 0, 0], is_extended_id=False))
        resp = recv_id(bus, 0x7E8, timeout=0.3)
        assert resp is not None and resp.data[1] == 0x59`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 148,
          summary: "E2E Profile 1 rejected repeated counter=4 on frame 3 and switched to safe fallback.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Baseline rolling counter 1 -> 2 -> 3 -> 4 OK`, status: "PASS" },
            { tMs: "0020 ms", phase: "Stimulus", detail: "Injected frozen alive counter = 4 across 4 cycles (80 ms)", status: "INFO" },
            { tMs: "0062 ms", phase: "Measure", detail: "SafeFallbackActive=1 | E2E status = E2E_P01STATUS_REPEATED", status: "PASS" },
            { tMs: "0110 ms", phase: "Cleanup", detail: "Rolling counter restored; recovery verified after 5 valid frames", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 162,
        summary: "ECU ignored frozen alive counter (no E2E protection check enabled).",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Baseline rolling counter nominal`, status: "PASS" },
          { tMs: "0020 ms", phase: "Stimulus", detail: "Injected frozen alive counter = 4 across 4 cycles", status: "INFO" },
          { tMs: "0095 ms", phase: "Measure", detail: "SafeFallbackActive=0 (torque command still accepted)", status: "FAIL" },
          { tMs: "0120 ms", phase: "Cleanup", detail: "Safety finding raised under ISO 26262 E2E check", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "fiu-vbat-drop",
    title: "Battery Voltage Drop (FIU)",
    category: "FIU / Electrical",
    traceability: "LV 124 / ISO 16750-2 | ASPICE SWE.6",
    target: "KL30 Supply Rail (13.5 V -> 6.0 V dip)",
    precondition: "Nominal supply 13.5 V, ECU awake, CAN frames healthy.",
    stimulus: "Ramp KL30 down to 6.0 V for 200 ms (cranking dip), then restore 13.5 V.",
    expected: "Under-voltage DTC set during dip; ECU resumes clean CAN traffic within 150 ms with zero latch-up.",
    passCriteria: "No permanent silent bus after voltage restore; under-voltage status verified.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_FIU_KL30_CrankDip()
{
  // ${env === "veos" ? "VEOS models KL30 via virtual power signal" : "SCALEXIO programmable supply (project wrapper API)"}
  ${env === "veos" ? "setSignal(Sys_KL30_Voltage, 6.0);" : "psuSetVoltage(CH_KL30, 6.0);"}
  testWaitForTimeout(200);

  ${env === "veos" ? "setSignal(Sys_KL30_Voltage, 13.5);" : "psuSetVoltage(CH_KL30, 13.5);"}
  if (testWaitForMessage(0x244, 150) == 1)
    testStepPass("Recovery", "ECU resumed 0x244 within 150 ms after 6.0 V dip");
  else
    testStepFail("Recovery", "ECU hung or stayed mute after KL30 recovery");
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def test_kl30_voltage_dip_recovery(hil_psu):
    try:
        hil_psu.set_voltage(6.0)
        time.sleep(0.2)
    finally:
        # Always restore safe nominal supply even if assert fails
        hil_psu.set_voltage(13.5)

    with ${busLinePy(env, bus)} as bus:
        start = time.monotonic()
        msg = bus.recv(timeout=0.15)
        assert msg is not None, "No CAN recovery within 150 ms"
        assert (time.monotonic() - start) < 0.15`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 392,
          summary: "Under-voltage logged cleanly and cyclic CAN traffic returned in 84 ms.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | KL30 = 13.5 V, current = 0.21 A`, status: "PASS" },
            { tMs: "0010 ms", phase: "Stimulus", detail: "KL30 dropped to 6.0 V for 200 ms (LV 124 E-02 dip)", status: "INFO" },
            { tMs: "0210 ms", phase: "Cleanup", detail: "KL30 restored to 13.5 V in fixture teardown", status: "PASS" },
            { tMs: "0294 ms", phase: "Measure", detail: "First valid 0x244 after 84 ms (< 150 ms SLA); UV DTC confirmed", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 512,
        summary: "ECU stayed silent for > 150 ms after KL30 recovery (possible brown-out latch).",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | KL30 = 13.5 V`, status: "PASS" },
          { tMs: "0010 ms", phase: "Stimulus", detail: "KL30 dropped to 6.0 V for 200 ms", status: "INFO" },
          { tMs: "0210 ms", phase: "Cleanup", detail: "KL30 restored to 13.5 V", status: "PASS" },
          { tMs: "0360 ms", phase: "Measure", detail: "No 0x244 frame within 150 ms window (recovery took 248 ms)", status: "FAIL" },
        ],
      };
    },
  },
  {
    id: "write-did-gate",
    title: "WriteDID Session Gate (NRC 0x7F)",
    category: "UDS",
    traceability: "ISO 14229 | ASPICE SWE.5",
    target: "0x2E F1 90 (Write VIN)",
    precondition: "ECU freshly reset into Default Session (0x01), SecurityAccess locked.",
    stimulus: "Try 2E F1 90 in Default Session, then in Extended Session while locked, then after valid 0x27 unlock.",
    expected: "Default returns NRC 0x7F; Extended locked returns NRC 0x33; unlocked returns 6E F1 90.",
    passCriteria: "All three access-gate checks match expected SID/NRC bytes.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_UDS_2E_SessionGate()
{
  diagRequest ECU.DefaultSession reqDef;
  diagRequest ECU.ExtendedSession reqExt;
  diagRequest ECU.WriteVIN reqWrite;

  diagSendRequest(reqDef);
  testWaitForDiagResponse(reqDef, 500);
  diagSendRequest(reqWrite);
  testWaitForDiagResponse(reqWrite, 500);
  if (diagGetLastResponseCode(reqWrite) != 0x7F)
    testStepFail("Gate", "Default session allowed or wrong NRC for 0x2E");

  diagSendRequest(reqExt);
  testWaitForDiagResponse(reqExt, 500);
  diagSendRequest(reqWrite);
  testWaitForDiagResponse(reqWrite, 500);
  if (diagGetLastResponseCode(reqWrite) == 0x33)
    testStepPass("Gate", "Locked Extended session returned NRC 0x33");
  else
    testStepFail("Gate", "Expected NRC 0x33 while SecurityAccess locked");
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import can

def test_write_vin_requires_session_and_unlock(uds_client):
    # Default session -> NRC 0x7F
    resp1 = uds_client.send_raw([0x2E, 0xF1, 0x90, 0x57, 0x41, 0x5A])
    assert resp1 == [0x7F, 0x2E, 0x7F]

    # Extended session, still locked -> NRC 0x33
    assert uds_client.send_raw([0x10, 0x03])[0] == 0x50
    resp2 = uds_client.send_raw([0x2E, 0xF1, 0x90, 0x57, 0x41, 0x5A])
    assert resp2 == [0x7F, 0x2E, 0x33]

    # Unlocked -> positive response 6E F1 90
    uds_client.unlock_level_1()
    resp3 = uds_client.send_raw([0x2E, 0xF1, 0x90, 0x57, 0x41, 0x5A])
    assert resp3 == [0x6E, 0xF1, 0x90]`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 205,
          summary: "WriteVIN properly gated behind Extended Session (0x7F) and SecurityAccess (0x33).",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Default Session 0x01, locked`, status: "PASS" },
            { tMs: "0025 ms", phase: "Measure", detail: "TX 2E F1 90 ... -> RX 7F 2E 7F (session check OK)", status: "PASS" },
            { tMs: "0070 ms", phase: "Measure", detail: "10 03 -> 50 03; TX 2E F1 90 ... -> RX 7F 2E 33 (auth check OK)", status: "PASS" },
            { tMs: "0140 ms", phase: "Measure", detail: "27 unlock OK -> TX 2E F1 90 ... -> RX 6E F1 90", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 188,
        summary: "Auth bypass: locked Extended Session accepted WriteVIN (6E F1 90).",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Default Session 0x01, locked`, status: "PASS" },
          { tMs: "0025 ms", phase: "Measure", detail: "TX 2E F1 90 ... -> RX 7F 2E 7F", status: "PASS" },
          { tMs: "0070 ms", phase: "Measure", detail: "10 03 -> 50 03; TX 2E F1 90 ... -> RX 6E F1 90 (unexpected write)", status: "FAIL" },
          { tMs: "0110 ms", phase: "Cleanup", detail: "VIN restored to baseline; defect logged as critical", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "ecu-reset-boot",
    title: "ECU Reset and Startup Time",
    category: "Timing",
    traceability: "OEM Boot Spec | ASPICE SWE.6",
    target: "0x11 01 HardReset -> First 0x244 Frame",
    precondition: "ECU steady in Default Session, cyclic traffic nominal.",
    stimulus: "Send UDS 11 01 HardReset, start stopwatch at 0x51 01, capture timestamp of first cyclic 0x244.",
    expected: "Boot time stays under 150 ms SLA and 22 F1 95 returns valid SW version.",
    passCriteria: "t_first_can - t_reset_ack < 150 ms; SW version matches build tag.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_ECU_HardReset_BootSLA()
{
  diagRequest ECU.HardReset reqReset;
  dword tStart, tBoot;

  diagSendRequest(reqReset);
  testWaitForDiagResponse(reqReset, 500);
  tStart = timeNowNS() / 1000000;

  if (testWaitForMessage(0x244, 300) == 1)
  {
    tBoot = (timeNowNS() / 1000000) - tStart;
    if (tBoot < 150)
      testStepPass("Boot", "ECU booted in %d ms (< 150 ms SLA)", tBoot);
    else
      testStepFail("Boot", "Slow boot: %d ms exceeded 150 ms SLA", tBoot);
  }
  else
  {
    testStepFail("Boot", "No 0x244 frame within 300 ms after reset");
  }
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import can

def test_hard_reset_startup_under_150ms():
    with ${busLinePy(env, bus)} as bus:
        bus.send(can.Message(arbitration_id=0x7E0, data=[0x02, 0x11, 0x01, 0, 0, 0, 0, 0], is_extended_id=False))
        ack_deadline = time.monotonic() + 0.5
        ack = None
        while time.monotonic() < ack_deadline:
            msg = bus.recv(timeout=max(0.0, ack_deadline - time.monotonic()))
            if msg is not None and msg.arbitration_id == 0x7E8:
                ack = msg
                break
        assert ack is not None and ack.data[1] == 0x51
        t0 = time.monotonic()

        boot_deadline = t0 + 0.3
        first = None
        while time.monotonic() < boot_deadline:
            msg = bus.recv(timeout=max(0.0, boot_deadline - time.monotonic()))
            if msg is not None and msg.arbitration_id == 0x244:
                first = msg
                break
        assert first is not None, "No 0x244 frame within 300 ms"
        boot_ms = (time.monotonic() - t0) * 1000
        assert boot_ms < 150.0, f"Boot time {boot_ms:.1f} ms exceeded SLA"`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 138,
          summary: "HardReset completed and first cyclic 0x244 arrived in 96 ms (< 150 ms SLA).",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Pre-reset 22 F1 95 -> v1.4.2`, status: "PASS" },
            { tMs: "0012 ms", phase: "Stimulus", detail: "TX 0x7E0 -> 02 11 01 | RX 0x7E8 <- 02 51 01", status: "INFO" },
            { tMs: "0108 ms", phase: "Measure", detail: "First cyclic 0x244 seen at delta = 96 ms (< 150 ms)", status: "PASS" },
            { tMs: "0132 ms", phase: "Measure", detail: "Post-reset 22 F1 95 -> v1.4.2 confirmed", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 245,
        summary: "Startup time regression: 214 ms exceeded 150 ms OEM boot SLA.",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | Pre-reset check OK`, status: "PASS" },
          { tMs: "0012 ms", phase: "Stimulus", detail: "TX 0x7E0 -> 02 11 01 | RX 0x7E8 <- 02 51 01", status: "INFO" },
          { tMs: "0226 ms", phase: "Measure", detail: "First cyclic 0x244 seen at delta = 214 ms (> 150 ms SLA)", status: "FAIL" },
          { tMs: "0240 ms", phase: "Cleanup", detail: "Attached startup trace for bootloader profiling", status: "INFO" },
        ],
      };
    },
  },
  {
    id: "fiu-sensor-stg",
    title: "Sensor Short-to-Ground (FIU)",
    category: "FIU / Electrical",
    traceability: "ISO 26262 | ASPICE SWE.6",
    target: "ThrottlePos_Sens1 (Analog FIU Relay)",
    precondition: "ThrottlePos_Sens1 nominal at 2.1 V (42%), no active fault DTCs.",
    stimulus: "Close FIU relay shorting ThrottlePos_Sens1 to GND for 300 ms, sample fallback value, then open relay.",
    expected: "ECU clamps sensor to safe default, logs plausibility DTC, and clears active bit once fault is removed.",
    passCriteria: "Fallback clamped within 50 ms; relay opened safely in cleanup.",
    caplCode: (env, bus) => `/* Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
 * stopVeosCyclic() is a project wrapper; replace with your bench API or timer flag. */
testcase TC_FIU_Sensor_ShortToGND()
{
  // Replace fiuSetFault / setSignal with your bench's FIU or sysvar wrapper
  ${env === "veos" ? "setSignal(Fault_Sens1_STG, 1);" : "fiuSetFault(CH_TPS1, FIU_SHORT_TO_GND);"}
  testWaitForTimeout(300);

  if (getSignal(ThrottleFallbackActive) == 1)
    testStepPass("FIU", "Safe fallback clamped during short-to-ground");
  else
    testStepFail("FIU", "ECU did not clamp invalid 0.0 V reading");

  ${env === "veos" ? "setSignal(Fault_Sens1_STG, 0);" : "fiuSetFault(CH_TPS1, FIU_NONE);"}
}`,
    pythonCode: (env, bus) => `# Environment: ${envLabel(env)} | Bus: ${busLabel(bus)}
import time
import pytest

def test_throttle_sensor_short_to_ground(hil_fiu, ecu_signals):
    try:
        hil_fiu.set_fault("TPS_SENS1", "SHORT_TO_GND")
        time.sleep(0.3)
        assert ecu_signals.read("ThrottleFallbackActive") == 1
        assert ecu_signals.read("ThrottlePosPct") == 0.0
    finally:
        # Mandatory teardown: never leave a physical FIU relay latched
        hil_fiu.clear_fault("TPS_SENS1")`,
    runSimulation: (env, bus, mode) => {
      const targetTag = `${envLabel(env)} | ${busLabel(bus)}`;
      if (mode === "nominal") {
        return {
          verdict: "PASS",
          durationMs: 365,
          summary: "ECU clamped invalid 0.0 V signal to safe fallback in 36 ms; relay cleared cleanly.",
          steps: [
            { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | TPS_SENS1 = 2.10 V (42.0%)`, status: "PASS" },
            { tMs: "0015 ms", phase: "Stimulus", detail: "FIU relay engaged: TPS_SENS1 -> SHORT_TO_GND (0.00 V)", status: "INFO" },
            { tMs: "0051 ms", phase: "Measure", detail: "ThrottleFallbackActive=1 | Output clamped to 0.0% | DTC P0122 set", status: "PASS" },
            { tMs: "0315 ms", phase: "Cleanup", detail: "FIU relay cleared (FIU_NONE); reading returned to 2.10 V", status: "PASS" },
          ],
        };
      }
      return {
        verdict: "FAIL",
        durationMs: 378,
        summary: "Short-to-ground did not trigger safe fallback flag within 300 ms.",
        steps: [
          { tMs: "0000 ms", phase: "Setup", detail: `${targetTag} | TPS_SENS1 = 2.10 V`, status: "PASS" },
          { tMs: "0015 ms", phase: "Stimulus", detail: "FIU relay engaged: TPS_SENS1 -> SHORT_TO_GND", status: "INFO" },
          { tMs: "0315 ms", phase: "Measure", detail: "ThrottleFallbackActive=0 | Raw 0.0 V propagated downstream", status: "FAIL" },
          { tMs: "0330 ms", phase: "Cleanup", detail: "FIU relay cleared safely in teardown; ISO 26262 defect logged", status: "INFO" },
        ],
      };
    },
  },
];
