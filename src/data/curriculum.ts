/* AutoCyberLab Track 03 AutoHIL and Test Engineering curriculum data */

interface PlanWeek { week: string; title: string; desc: string }
interface CareerStage { stage: string; role: string; horizon: string; stack: string; outcomes: string }
interface RoadmapItem { id: string; title: string; desc: string }
interface RoadmapPhase { id: string; tag: string; title: string; desc: string; items: RoadmapItem[] }
export interface StudyNote { id: string; title: string; topic: string; url: string; updated: string; body: string }
interface CheatSheet { title: string; content: string }
interface CanSample { label: string; frame: string }
export interface TaraEntry { id: string; asset: string; property: string; damage: string; threat: string; impact: number; feasibility: number; treatment: string; ref: string; goal: string }
export interface QuizQuestion { topic: string; q: string; options: string[]; ans: number; exp: string }
interface GuideTable { headers: string[]; rows: string[][] }
interface GuideSection { heading: string; text?: string; code?: string; table?: GuideTable }
interface DeepLink { label: string; url: string; note: string }
interface Guide { id: string; category: string; title: string; level: string; summary: string; oneWin?: string; sections: GuideSection[]; questions: string[]; checkAnswers?: string[]; deepLinks: DeepLink[] }
interface Book { title: string; author: string; tag: string; category: string; why: string; url: string }
interface SpotBug { id: string; topic: string; title: string; code: string; bug: string; fix: string }
interface DbcSample { label: string; line: string; frame: string; startByte: number; length: number; endian: "be" | "le"; factor: number; offset: number }

export const ACL_DATA = {
  "careerLadder": [
    {
      "stage": "Stage 1",
      "role": "HIL Test Engineer",
      "horizon": "Entry · 0-2 yrs",
      "stack": "CAN / CAN FD, DBC, CAPL, UDS (ISO 14229), FIU, Python",
      "outcomes": "Execute SiL/HIL regression suites, write CAPL testcases and pytest checks, log .blf/.mf4 traces, and file crisp bug tickets."
    },
    {
      "stage": "Stage 2",
      "role": "Automation Lead",
      "horizon": "Mid · 2-5 yrs",
      "stack": "pytest frameworks, AutomationDesk, VEOS CI, ODX/CDD, XCP/CCP",
      "outcomes": "Build reusable nightly pipelines on VEOS and SCALEXIO rigs, map requirements to ASPICE SWE.5/SWE.6, and cut manual test hours."
    },
    {
      "stage": "Stage 3",
      "role": "Validation Architect",
      "horizon": "Senior · 5+ yrs",
      "stack": "Multi-ECU HIL benches, FMU/FMI, ISO 26262, ISO/SAE 21434, DoIP",
      "outcomes": "Design the SiL-to-HIL test pyramid, sign off safety and security fault reactions, and orchestrate virtual labs for SDV programs."
    }
  ],
  "fourWeekPlan": [
    {
      "week": "Week 1",
      "title": "CAN, CAN FD and DBC Core",
      "desc": "Master classic CAN arbitration, CAN FD BRS/DLC mapping, ISO-TP, and .dbc scaling in the CAN Decoder and Linux can-utils."
    },
    {
      "week": "Week 2",
      "title": "CAPL and UDS Test Cases",
      "desc": "Run all 8 scenarios in the CAPL & Test Lab and verify UDS 0x10/0x22/0x27/0x2E/0x19 positive and NRC responses."
    },
    {
      "week": "Week 3",
      "title": "Python Test Automation",
      "desc": "Write repeatable python-can, cantools, and pytest scripts with fixtures, teardown safety, timeouts, and Markdown/JUnit logs."
    },
    {
      "week": "Week 4",
      "title": "VEOS, SCALEXIO and Interviews",
      "desc": "Practice explaining SiL vs HIL, FIU faults, XCP, and ASPICE SWE.4 to SWE.6 using your UDS Simulator repo and live site URL."
    }
  ],
  "roadmap": [
    {
      "id": "p1",
      "tag": "Priority 1 · Bus core",
      "title": "CAN, CAN FD, DBC and UDS Diagnostics",
      "desc": "Every OEM and Tier-1 HIL interview checks these fundamentals first.",
      "items": [
        {
          "id": "hil1_1",
          "title": "CAN 2.0 vs CAN FD arbitration, BRS and DLC map",
          "desc": "11-bit vs 29-bit IDs, dominant/recessive bits, error frames, and DLC 9-15 (12 to 64 bytes)."
        },
        {
          "id": "hil1_2",
          "title": "Read .dbc files, byte order and scaling",
          "desc": "Decode Motorola (Big Endian) and Intel (Little Endian) signals using factor and offset."
        },
        {
          "id": "hil1_3",
          "title": "ISO-TP (ISO 15765-2) multi-frame transfers",
          "desc": "Single Frame (0x0), First Frame (0x1), Consecutive Frame (0x2), and Flow Control (0x3)."
        },
        {
          "id": "hil1_4",
          "title": "UDS (ISO 14229) services and NRC codes",
          "desc": "Test 0x10, 0x22, 0x2E, 0x27, 0x19, 0x14, 0x31, 0x3E, plus flashing services 0x34/0x36/0x37."
        },
        {
          "id": "hil1_5",
          "title": "DoIP (ISO 13400), LIN and Auto Ethernet awareness",
          "desc": "Know TCP 13400 for DoIP, UDP 30490 for SOME/IP SD, and 20 kbps LIN schedule tables."
        }
      ]
    },
    {
      "id": "p2",
      "tag": "Priority 2 · Test scripting",
      "title": "CAPL and Vector CANoe Testing",
      "desc": "The daily scripting workflow on most OEM/Tier-1 test benches.",
      "items": [
        {
          "id": "hil2_1",
          "title": "CAPL event handlers and timers",
          "desc": "Use on start, on message, on signal, on timer, setTimerCyclic, and output() cleanly."
        },
        {
          "id": "hil2_2",
          "title": "CAPL testcase checks and waits",
          "desc": "Write deterministic testcase blocks with testWaitForMessage, testWaitForTimeout, testStepPass, and testStepFail."
        },
        {
          "id": "hil2_3",
          "title": "Diagnostic requests with .cdd / .odx",
          "desc": "Trigger diagSendRequest, testWaitForDiagResponse, and check NRCs with diagGetLastResponseCode."
        },
        {
          "id": "hil2_4",
          "title": "Trace analysis (.blf / .asc) and defect reporting",
          "desc": "Pinpoint exact timestamps, attach failing frames and repro steps, and file clear bug reports."
        }
      ]
    },
    {
      "id": "p3",
      "tag": "Priority 3 · Automation",
      "title": "Python Automation (python-can, cantools, pytest)",
      "desc": "Turn manual bench checks into repeatable CI-ready test suites.",
      "items": [
        {
          "id": "hil3_1",
          "title": "python-can for SocketCAN, PCAN and Vector",
          "desc": "Send/receive classic and CAN FD frames (fd=True, bitrate_switch=True) with reliable timeouts."
        },
        {
          "id": "hil3_2",
          "title": "cantools for .dbc encoding and decoding",
          "desc": "Load .dbc databases by signal name instead of hardcoding magic byte offsets."
        },
        {
          "id": "hil3_3",
          "title": "udsoncan and can-isotp test helpers",
          "desc": "Automate ReadDID, WriteDID, DTC verification, and SecurityAccess lockout assertions."
        },
        {
          "id": "hil3_4",
          "title": "pytest fixtures, parametrize and safe teardown",
          "desc": "Use try/finally and yield fixtures so FIU relays and KL30 supplies always reset after failures."
        },
        {
          "id": "hil3_5",
          "title": "Nightly regression reports and UDS fuzzing",
          "desc": "Export JUnit XML / HTML / Markdown summaries and monitor timeouts, crashes, and unexpected 0x6E writes."
        }
      ]
    },
    {
      "id": "p4",
      "tag": "Priority 4 · Virtual & Rig",
      "title": "VEOS (SiL), Real-Time HIL (SCALEXIO) and FIU",
      "desc": "Understand both shift-left virtual ECUs and physical real-time test rigs.",
      "items": [
        {
          "id": "hil4_1",
          "title": "V-model: MIL, SiL, PiL and HIL",
          "desc": "Explain where your Python UDS simulator sits vs dSPACE VEOS (SiL) and SCALEXIO (HIL)."
        },
        {
          "id": "hil4_2",
          "title": "VEOS, Virtual ECUs (vECU) and FMU/FMI",
          "desc": "Know L1 to L4 vECU abstraction levels and how FMUs connect plant models on a PC."
        },
        {
          "id": "hil4_3",
          "title": "SCALEXIO / NI PXI real-time rigs and I/O",
          "desc": "Closed-loop sensor/actuator simulation, PWM, ADC/DAC, rest-bus, and fixed step timing."
        },
        {
          "id": "hil4_4",
          "title": "FIU electrical fault injection",
          "desc": "Simulate open-circuit, short-to-GND, short-to-VBAT, and KL30 cranking dips safely."
        },
        {
          "id": "hil4_5",
          "title": "ControlDesk, AutomationDesk, .mf4 and XCP/CCP",
          "desc": "Capture multi-bus .mf4 recordings, automate runs in Python, and inspect ECU RAM variables over XCP."
        }
      ]
    },
    {
      "id": "p5",
      "tag": "Priority 5 · Career ladder",
      "title": "ASPICE, Safety/Security Validation and Lead Skills",
      "desc": "Grow from test runner to Automation Lead and Validation Architect.",
      "items": [
        {
          "id": "hil5_1",
          "title": "ASPICE SWE.4, SWE.5 and SWE.6 traceability",
          "desc": "Link every requirement ID to test spec, automated script, pass/fail verdict, and trace log."
        },
        {
          "id": "hil5_2",
          "title": "ISO 26262 E2E and fault-reaction testing",
          "desc": "Verify alive counters, CRC checks, watchdog resets, and safe fallback states on faults."
        },
        {
          "id": "hil5_3",
          "title": "ISO/SAE 21434 and AIS-189/190 security tests",
          "desc": "Test NRC 0x37 lockout, auth gates, and SecOC replay checks; export 1 sample TARA."
        },
        {
          "id": "hil5_4",
          "title": "Publish 1 exported HIL test report",
          "desc": "Export a clean Markdown test report from the CAPL & Test Lab and link it on GitHub or your resume."
        }
      ]
    }
  ],
  "defaultNotes": [
    {
      "id": "n-seed-0",
      "title": "AutoHIL Quick Checklist (VEOS, SCALEXIO, CAPL, pytest)",
      "topic": "HIL / Testing",
      "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html",
      "updated": "2027-01-01",
      "body": "Before running any HIL regression:\n- Verify KL30 voltage (13.5 V nominal), KL15 ignition, and DBC/CDD revision match ECU SW.\n- Clear DTCs (14 FF FF FF) in setup; always clear FIU relays and restore cyclic frames in teardown (try/finally).\n- Capture .blf or .mf4 trace with timestamps for every FAIL verdict.\n- Link testcase ID to ASPICE SWE.5 / SWE.6 requirement ID."
    },
    {
      "id": "n-seed-1",
      "title": "can-utils Quick Commands (Linux / WSL)",
      "topic": "UDS / CAN",
      "url": "https://github.com/linux-can/can-utils",
      "updated": "2026-12-28",
      "body": "# Bring up virtual CAN interface\nsudo modprobe vcan\nsudo ip link add dev vcan0 type vcan\nsudo ip link set up vcan0\n\n# Monitor, send, replay, generate CAN traffic\ncandump vcan0\ncansend vcan0 7E0#0210030000000000\ncangen vcan0 -g 50 -I 123 -L 8\ncanplayer -I capture.log"
    },
    {
      "id": "n-seed-2",
      "title": "Why XOR Seed/Key Fails (SecurityAccess Notes)",
      "topic": "ISO 21434 / AIS",
      "url": "https://github.com/WAZSAM/UDS_HIL_ECU_SIMULATOR",
      "updated": "2026-12-28",
      "body": "Finding from UDS_HIL_ECU_SIMULATOR:\n- Lockout (NRC 0x37 requiredTimeDelayNotExpired) slows online brute-force attempts.\n- Residual risk: a weak 2-byte XOR seed/key (e.g., key = seed ^ constant) can be recovered in 1 to 2 pairs if observed on CAN or extracted from firmware.\n- Proper fix: cryptographic challenge-response (HMAC-SHA256 / AES-CMAC / ECDSA) with secret stored inside HSM + constant-time comparison + persistent attempt counter across ECU resets."
    },
    {
      "id": "n-seed-3",
      "title": "AIS-189 & AIS-190 Talking Points for Indian Interviews",
      "topic": "ISO 21434 / AIS",
      "url": "",
      "updated": "2026-12-28",
      "body": "- AIS-189 mirrors UNECE R155: Cybersecurity Management System (CSMS) across vehicle lifecycle (concept, dev, production, ops, decommissioning).\n- AIS-190 mirrors UNECE R156: Software Update Management System (SUMS) that checks update signatures and blocks older versions during OTA.\n- ISO/SAE 21434 defines the process steps (TARA, security goals, V&V, CS case) used to audit compliance."
    }
  ],
  "cheatsheets": [
    {
      "title": "CAPL, pytest and Real-Time HIL Quick Cheat-Sheet",
      "content": "CAPL (Vector CANoe):\n  on start { ... }                  // Runs when measurement starts\n  on message 0x244 { ... }          // Triggered on CAN frame arrival\n  on timer tCyc { output(msg); }    // Periodic rest-bus sender\n  testcase TC_Name() { ... }        // Automated test module entry\n  testWaitForMessage(0x244, 500);   // Returns 1 on hit, 0 on timeout\n  testWaitForDiagResponse(req,500); // Waits for UDS reply\n  diagGetLastResponseCode(req);     // Returns NRC (0x35/0x36/0x37/0x7F)\n  testStepPass / testStepFail       // Record verdict in HTML/XML report\n\nPython (python-can + cantools + pytest):\n  bus = can.interface.Bus(channel='vcan0', interface='socketcan', fd=True,\n                          bitrate=500000, data_bitrate=2000000)\n  db  = cantools.database.load_file('vehicle.dbc')\n  sig = db.decode_message(msg.arbitration_id, msg.data)\n  pytest -v --junitxml=hil_report.xml\n\nHIL Rig Safety:\n  - Always restore KL30 and clear FIU relays in pytest yield/finally teardown.\n  - V-model: MIL (model) -> SiL (VEOS/vECU/FMU) -> PiL (MCU) -> HIL (SCALEXIO/FIU).\n  - ASPICE: SWE.4 (unit) -> SWE.5 (integration) -> SWE.6 (qualification)."
    },
    {
      "title": "UDS (ISO 14229) Common Service IDs (SIDs) & NRCs",
      "content": "Common Request SIDs (Positive Response = SID + 0x40):\n  0x10  DiagnosticSessionControl   -> 0x50   (01 Default, 02 Programming, 03 Extended)\n  0x11  ECUReset                   -> 0x51   (01 Hard, 02 KeyOffOn, 03 Soft)\n  0x14  ClearDiagnosticInformation -> 0x54\n  0x19  ReadDTCInformation         -> 0x59   (02 reportDTCByStatusMask)\n  0x22  ReadDataByIdentifier       -> 0x62   (F190 VIN, F187 Part#, F195 SW Ver)\n  0x27  SecurityAccess             -> 0x67   (Odd = RequestSeed, Even = SendKey)\n  0x2E  WriteDataByIdentifier      -> 0x6E\n  0x31  RoutineControl             -> 0x71   (01 Start, 02 Stop, 03 RequestResults)\n  0x34  RequestDownload            -> 0x74   (Flashing start)\n  0x36  TransferData               -> 0x76   (Flashing payload)\n  0x37  RequestTransferExit        -> 0x77   (Flashing end)\n  0x3E  TesterPresent              -> 0x7E   (Keep non-default session alive)\n\nNegative Response Format: 7F <OriginalSID> <NRC>\n  0x11  serviceNotSupported\n  0x12  subFunctionNotSupported\n  0x13  incorrectMessageLengthOrInvalidFormat\n  0x22  conditionsNotCorrect\n  0x24  requestSequenceError\n  0x31  requestOutOfRange\n  0x33  securityAccessDenied\n  0x35  invalidKey\n  0x36  exceededNumberOfAttempts\n  0x37  requiredTimeDelayNotExpired\n  0x78  requestCorrectlyReceived-ResponsePending\n  0x7E  subFunctionNotSupportedInActiveSession\n  0x7F  serviceNotSupportedInActiveSession"
    },
    {
      "title": "CAN 2.0 & ISO-TP (ISO 15765-2) Frame Anatomy",
      "content": "CAN Arbitration:\n  - Lower Arbitration ID = HIGHER bus priority (0 = dominant, 1 = recessive).\n  - Standard ID: 11-bit (0x000 to 0x7FF). Extended ID: 29-bit (0x00000000 to 0x1FFFFFFF).\n  - Classic CAN payload: 0 to 8 bytes. CAN FD payload: up to 64 bytes.\n\nISO-TP PCI First Nibble (Byte 0 upper 4 bits):\n  0x0_  Single Frame (SF):      length = lower nibble (0 to 7 bytes)\n  0x1_  First Frame (FF):       12-bit total length = ((b0 & 0x0F) << 8) | b1\n  0x2_  Consecutive Frame (CF): sequence number = lower nibble (0x0 to 0xF wrapping)\n  0x3_  Flow Control (FC):      0=CTS (ContinueToSend), 1=Wait, 2=Overflow"
    },
    {
      "title": "ISO/SAE 21434 TARA Flow & Attack Potential Factors",
      "content": "1. Asset Identification (data, SW, interfaces, HW) + Cybersecurity Properties (C, I, A)\n2. Damage Scenarios + Impact Rating: Negligible (1) | Moderate (2) | Major (3) | Severe (4)\n3. Threat Scenarios + Attack Paths (e.g., OBD-II -> UDS 0x27 -> brute-force)\n4. Attack Feasibility Rating (Attack Potential factors):\n   - Elapsed Time\n   - Specialist Expertise\n   - Knowledge of Item / Component\n   - Window of Opportunity\n   - Equipment\n5. Risk Determination (Impact x Feasibility -> Risk 1..5)\n6. Risk Treatment Decision: Reduce | Avoid | Share | Retain\n7. Cybersecurity Goals -> Cybersecurity Claims / Requirements"
    },
    {
      "title": "AUTOSAR SecOC & Secure Boot Cheat-Sheet",
      "content": "Secure Boot (Chain of Trust):\n  Immutable Boot ROM -> verifies signature of Flash Bootloader (FBL)\n                     -> verifies signature of Application SW & Calibration\n  Uses asymmetric signature (ECDSA/RSA) verified with public key in OTP/HSM.\n\nSecOC (Secure Onboard Communication):\n  Frame = [Authentic Payload] + [Freshness Value (truncated)] + [MAC (truncated CMAC)]\n  - MAC protects integrity & authenticity (stops spoofing).\n  - Freshness Value (counter/timestamp) stops replay attacks.\n  - Keys live inside HSM / SHE, never in plain application flash."
    }
  ],
  "canSamples": [
    {
      "label": "UDS Ext Session",
      "frame": "7E0#0210030000000000"
    },
    {
      "label": "UDS Seed Response",
      "frame": "7E8#046701A1B2000000"
    },
    {
      "label": "NRC 0x37 Lockout",
      "frame": "7E8#037F273700000000"
    },
    {
      "label": "ISO-TP First Frame (VIN)",
      "frame": "7E8#101462F19057415A"
    },
    {
      "label": "Vehicle Speed Example",
      "frame": "244#0000177000000000"
    },
    {
      "label": "Extended 29-bit OBD",
      "frame": "18DAF110#03410D3C00000000"
    }
  ],
  "defaultTara": [
    {
      "id": "T-01",
      "asset": "UDS SecurityAccess (0x27)",
      "property": "Authorization",
      "damage": "Unauthorized ECU unlocking allows security-gated writes or firmware reflashing.",
      "threat": "Attacker connects to OBD-II, sends 27 01, brute-forces weak 2-byte XOR key via 27 02.",
      "impact": 4,
      "feasibility": 3,
      "treatment": "Reduce",
      "ref": "ISO 21434 / AIS-189",
      "goal": "Replace XOR seed/key with HMAC-SHA256 or ECDSA challenge-response and enforce NRC 0x37 exponential lockout."
    },
    {
      "id": "T-02",
      "asset": "In-Vehicle CAN Bus",
      "property": "Integrity",
      "damage": "Spoofed brake/speed/cluster frames mislead driver or affect vehicle control.",
      "threat": "Compromised node or physical tap injects high-priority (low ID) forged CAN frames.",
      "impact": 4,
      "feasibility": 2,
      "treatment": "Reduce",
      "ref": "ISO 21434 / SecOC",
      "goal": "Deploy AUTOSAR SecOC (AES-CMAC + Freshness Value) on safety-relevant signals and gateway filtering."
    },
    {
      "id": "T-03",
      "asset": "OTA Update Package",
      "property": "Authenticity",
      "damage": "Malicious or downgraded firmware installed across fleet (supply-chain/rollback risk).",
      "threat": "MITM or compromised update server delivers unsigned or older vulnerable firmware image.",
      "impact": 4,
      "feasibility": 2,
      "treatment": "Reduce",
      "ref": "UNECE R156 / AIS-190",
      "goal": "Enforce cryptographic code signing (ECDSA), TLS 1.3 transport, Secure Boot verification, and anti-rollback counters."
    },
    {
      "id": "T-04",
      "asset": "ECU Diagnostic Flash / DIDs",
      "property": "Confidentiality",
      "damage": "Exposure of VIN, calibration parameters, or proprietary logic enables targeted attacks.",
      "threat": "Unauthenticated diagnostic scanning enumerates readable DIDs (0x22) and routines (0x31).",
      "impact": 2,
      "feasibility": 4,
      "treatment": "Reduce",
      "ref": "ISO 21434 Cl. 15",
      "goal": "Gate sensitive DIDs and routines behind Extended/Programming session and SecurityAccess."
    }
  ],
  "quizBank": [
    {
      "topic": "UDS / CAN",
      "q": "In UDS (ISO 14229), what is the positive response SID for a request with SID 0x27 (SecurityAccess)?",
      "options": [
        "0x27",
        "0x67",
        "0x7F",
        "0xA7"
      ],
      "ans": 1,
      "exp": "Positive responses always equal Request SID + 0x40. 0x27 + 0x40 = 0x67."
    },
    {
      "topic": "UDS / CAN",
      "q": "Which Negative Response Code (NRC) tells the tester that the ECU lockout timer has NOT expired yet?",
      "options": [
        "0x33 securityAccessDenied",
        "0x35 invalidKey",
        "0x36 exceededNumberOfAttempts",
        "0x37 requiredTimeDelayNotExpired"
      ],
      "ans": 3,
      "exp": "NRC 0x37 means requiredTimeDelayNotExpired. The ECU sends it while waiting out the lockout delay after too many wrong keys (0x36)."
    },
    {
      "topic": "UDS / CAN",
      "q": "On a CAN bus, if Node A transmits ID 0x100 and Node B transmits ID 0x200 at the exact same instant, which wins arbitration?",
      "options": [
        "Node B using 0x200",
        "Both collide and drop",
        "Node A using 0x100",
        "Random backoff delay wins"
      ],
      "ans": 2,
      "exp": "Lower CAN ID wins arbitration because 0 is dominant and 1 is recessive. 0x100 puts a dominant 0 on the bus earlier than 0x200."
    },
    {
      "topic": "UDS / CAN",
      "q": "What does ISO-TP PCI byte pair `0x10 0x14` represent in a CAN payload?",
      "options": [
        "Single Frame of 16 bytes",
        "First Frame of 20 bytes",
        "Consecutive Frame sequence index 4",
        "Flow Control wait block 4"
      ],
      "ans": 1,
      "exp": "Upper nibble 0x1 signals First Frame (FF). The remaining 12 bits (0x014) give the total multi-frame message length: 20 bytes."
    },
    {
      "topic": "UDS / CAN",
      "q": "What does a response frame `7F 2E 33` mean?",
      "options": [
        "WriteDID rejected: securityAccessDenied",
        "WriteDID succeeded in session",
        "ReadDID rejected: invalidKey",
        "RoutineControl rejected: requestOutOfRange"
      ],
      "ans": 0,
      "exp": "0x7F = negative response, 0x2E = WriteDataByIdentifier, 0x33 = securityAccessDenied (ECU needs SecurityAccess unlock first)."
    },
    {
      "topic": "UDS / CAN",
      "q": "Which UDS service is used periodically to keep a non-default diagnostic session from timing out?",
      "options": [
        "0x10 DiagnosticSessionControl",
        "0x11 ECUReset",
        "0x19 ReadDTCInformation",
        "0x3E TesterPresent"
      ],
      "ans": 3,
      "exp": "TesterPresent (0x3E, often 0x3E 0x80 with suppressPosRspMsgIndicationBit) resets the S3Server session timeout."
    },
    {
      "topic": "UDS / CAN",
      "q": "Which protocol carries UDS diagnostics over Automotive Ethernet (commonly TCP port 13400)?",
      "options": [
        "LIN",
        "FlexRay",
        "DoIP",
        "J1939"
      ],
      "ans": 2,
      "exp": "Diagnostics over Internet Protocol (DoIP, ISO 13400) encapsulates UDS messages over Ethernet/TCP port 13400 (and 3496 for TLS)."
    },
    {
      "topic": "UDS / CAN",
      "q": "Which sequence of UDS services represents a typical firmware flashing transfer?",
      "options": [
        "0x19 -> 0x14 -> 0x22",
        "0x34 -> 0x36 -> 0x37",
        "0x27 -> 0x3E -> 0x10",
        "0x22 -> 0x2E -> 0x11"
      ],
      "ans": 1,
      "exp": "0x34 RequestDownload starts the transfer, 0x36 TransferData sends blocks, and 0x37 RequestTransferExit completes it."
    },
    {
      "topic": "ISO 21434 / AIS",
      "q": "Which Indian Automotive Industry Standards mirror UNECE R155 (CSMS) and R156 (SUMS)?",
      "options": [
        "AIS-189 & AIS-190",
        "AIS-140 & AIS-156",
        "AIS-004 & AIS-038",
        "ISO 9001 & 27001"
      ],
      "ans": 0,
      "exp": "AIS-189 covers Cybersecurity Management Systems (CSMS, mirroring R155) and AIS-190 covers Software Update Management Systems (SUMS, mirroring R156)."
    },
    {
      "topic": "ISO 21434 / AIS",
      "q": "In ISO/SAE 21434 TARA, what two ratings are combined to compute the Risk value?",
      "options": [
        "Likelihood and Financial Cost",
        "Severity and Driver Controllability",
        "ASIL Level and Exposure",
        "Impact and Attack Feasibility"
      ],
      "ans": 3,
      "exp": "TARA maps Damage Scenario Impact Rating with Attack Path Feasibility Rating to derive Risk (1 to 5). Severity/Exposure/Controllability belong to ISO 26262 safety."
    },
    {
      "topic": "ISO 21434 / AIS",
      "q": "Which four risk treatment decisions exist in ISO/SAE 21434?",
      "options": [
        "Fix, Ignore, Defer, Accept",
        "Block, Detect, Respond, Recover",
        "Reduce, Avoid, Share, Retain",
        "Encrypt, Sign, Hash, Tokenize"
      ],
      "ans": 2,
      "exp": "ISO/SAE 21434 defines four risk treatment decisions: Reduce (mitigate), Avoid (remove feature/source), Share (contract/insurance), and Retain (accept residual risk)."
    },
    {
      "topic": "ISO 21434 / AIS",
      "q": "Why does adding exponential lockout (NRC 0x37) NOT completely eliminate risk for a weak XOR seed/key?",
      "options": [
        "Lockout disables cyclic CAN traffic permanently",
        "Weak math still leaks from pairs",
        "NRC 0x37 returns expected secret bytes",
        "XOR keys expire every power cycle"
      ],
      "ans": 1,
      "exp": "Lockout slows down brute-force guessing, but a simple XOR rule still lets someone recover the secret from captured pairs or firmware."
    },
    {
      "topic": "ISO 21434 / AIS",
      "q": "What is the role of a PSIRT in automotive cybersecurity?",
      "options": [
        "Handles post-SOP vulnerability triage and fixes",
        "Writes Classic AUTOSAR MCAL driver modules",
        "Runs factory end-of-line calibration checks",
        "Designs physical PCB power distribution rails"
      ],
      "ans": 0,
      "exp": "Product Security Incident Response Team (PSIRT) handles post-SOP vulnerability monitoring, triage, coordination, and remediation under CSMS."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "In AUTOSAR SecOC, what is the purpose of the Freshness Value alongside the MAC?",
      "options": [
        "Compresses CAN payload length efficiently",
        "Raises CAN arbitration bit rate",
        "Replaces standard 11-bit message IDs",
        "Stops replay of valid frames"
      ],
      "ans": 3,
      "exp": "A MAC alone stops forgery, but an attacker can still replay an old valid message. Including a Freshness Value (counter/timestamp) rejects stale replays."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "What verifies the application firmware signature during Secure Boot?",
      "options": [
        "Connected OBD-II diagnostic scan tool",
        "Application layer CRC-16 checksum block",
        "Immutable bootloader with public key",
        "Infotainment head unit TLS certificate"
      ],
      "ans": 2,
      "exp": "A CRC only detects accidental corruption. Secure Boot uses an immutable Root of Trust (ROM/HSM) to verify a cryptographic signature with a trusted public key."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "Why should secret symmetric keys or private signing keys NOT be stored in regular ECU application flash?",
      "options": [
        "Application flash erases on ignition off",
        "Debug ports or flaws dump flash",
        "Application flash rejects 256-bit key lengths",
        "CAN transceivers broadcast flash address maps"
      ],
      "ans": 1,
      "exp": "Secrets belong inside an HSM/SHE or secure enclave with hardware access isolation, not readable general-purpose flash."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "Which pair correctly distinguishes symmetric vs asymmetric cryptography in vehicles?",
      "options": [
        "AES-CMAC symmetric, ECDSA asymmetric",
        "SHA-256 symmetric, Base64 asymmetric",
        "CRC-32 symmetric, AES-GCM asymmetric",
        "TLS-1.3 symmetric, HMAC-256 asymmetric"
      ],
      "ans": 0,
      "exp": "AES/AES-CMAC uses a shared secret key (fast for SecOC); ECDSA uses a private/public key pair (ideal for firmware signing and Secure Boot)."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "Which property does a CRC (Cyclic Redundancy Check) NOT provide?",
      "options": [
        "Detection of accidental bit flips",
        "Fast checks in CAN hardware",
        "Frame integrity against bus noise",
        "Authenticity against an active attacker"
      ],
      "ans": 3,
      "exp": "Anyone can recompute a valid CRC over forged data. Intentional tampering requires a MAC or digital signature."
    },
    {
      "topic": "Embedded C",
      "q": "Why is the `volatile` keyword important for memory-mapped hardware registers in Embedded C?",
      "options": [
        "Encrypts register values inside SRAM",
        "Moves register pointers onto heap",
        "Prevents cached or dropped accesses",
        "Makes multi-byte reads fully atomic"
      ],
      "ans": 2,
      "exp": "`volatile` tells the compiler the value may change outside normal program flow (e.g., peripheral registers or ISRs), forcing actual memory access."
    },
    {
      "topic": "Embedded C",
      "q": "Which C function call poses an obvious buffer overflow risk when handling untrusted UDS payload bytes?",
      "options": [
        "memcpy bounded with sizeof(dst)",
        "strcpy from untrusted request bytes",
        "snprintf bounded with sizeof(dst)",
        "memcmp across fixed key length"
      ],
      "ans": 1,
      "exp": "`strcpy` performs no bounds check and copies until a null byte, overflowing `dst` if `untrusted_input` is longer than `dst`."
    },
    {
      "topic": "Embedded C",
      "q": "Why should SecurityAccess key comparison in C avoid returning early on the first mismatched byte?",
      "options": [
        "Timing leaks matched leading bytes",
        "Early return corrupts CAN framing",
        "Compilers forbid returning inside loops",
        "Early return triggers NRC 0x11"
      ],
      "ans": 0,
      "exp": "Constant-time comparison prevents attackers from measuring response-time differences to guess keys byte by byte."
    },
    {
      "topic": "Pentesting / Hardware",
      "q": "Which command-line tool is commonly used first to scan firmware binaries for embedded filesystems and compressed blobs?",
      "options": [
        "tcpdump",
        "nmap",
        "wireshark",
        "binwalk"
      ],
      "ans": 3,
      "exp": "`binwalk` detects magic signatures of embedded bootloaders, kernels, SquashFS/JFFS2 filesystems, and archives inside firmware images."
    },
    {
      "topic": "Pentesting / Hardware",
      "q": "Which hardware interface on an ECU PCB most commonly exposes an interactive Linux/bootloader serial console if left enabled?",
      "options": [
        "I2C data bus",
        "CAN_H wire pair",
        "UART TX/RX pads",
        "PWM gate pin"
      ],
      "ans": 2,
      "exp": "Exposed UART TX/RX/GND test pads often expose boot logs and sometimes U-Boot or root shells on production or dev boards."
    },
    {
      "topic": "Pentesting / Hardware",
      "q": "When fuzzing a UDS ECU simulator, what is the smartest way to detect potential bugs?",
      "options": [
        "Check only HTTP 200 status replies",
        "Log crashes, timeouts, and auth bypasses",
        "Send only valid 10 01 requests",
        "Disable SocketCAN filtering during reset tests"
      ],
      "ans": 1,
      "exp": "Effective UDS fuzzing monitors crashes, resets, hangs/timeouts, state bypasses (locked -> accepted), and malformed NRC handling."
    },
    {
      "topic": "UDS / CAN",
      "q": "What is the maximum payload size of a single CAN FD frame, and what bit switches to the faster data rate?",
      "options": [
        "64 bytes, BRS bit",
        "32 bytes, IDE bit",
        "16 bytes, RTR bit",
        "48 bytes, ESI bit"
      ],
      "ans": 0,
      "exp": "CAN FD carries up to 64 bytes per frame and uses the BRS (Bit Rate Switch) bit to accelerate the data phase while keeping arbitration classic-speed."
    },
    {
      "topic": "UDS / CAN",
      "q": "In CAN FD, how many data bytes does DLC = 12 (0xC) represent?",
      "options": [
        "12 bytes",
        "16 bytes",
        "20 bytes",
        "24 bytes"
      ],
      "ans": 3,
      "exp": "CAN FD DLC mapping above 8 is non-linear: 9 -> 12, 10 -> 16, 11 -> 20, 12 -> 24, 13 -> 32, 14 -> 48, 15 -> 64 bytes."
    },
    {
      "topic": "UDS / CAN",
      "q": "Which statement accurately describes the LIN bus?",
      "options": [
        "Dual-wire 1 Mbps multi-master CAN bus",
        "Full-duplex 100 Mbps Ethernet trunk bus",
        "Single-wire 20 kbps master-slave UART bus",
        "Dual-channel 10 Mbps TDMA FlexRay bus"
      ],
      "ans": 2,
      "exp": "LIN is a 12V single-wire master-slave sub-bus (up to 20 kbps) used for comfort electronics like windows, mirrors, and wipers."
    },
    {
      "topic": "UDS / CAN",
      "q": "What TCP port does unencrypted DoIP (ISO 13400) typically use for vehicle diagnostics over Ethernet?",
      "options": [
        "3496",
        "13400",
        "30490",
        "502"
      ],
      "ans": 1,
      "exp": "DoIP uses TCP/UDP port 13400 (and 3496 for DoIP over TLS). Port 30490 is commonly used by SOME/IP Service Discovery."
    },
    {
      "topic": "UDS / CAN",
      "q": "In Automotive Ethernet, what is SOME/IP used for?",
      "options": [
        "Service-oriented RPC and pub-sub messaging",
        "Low-voltage sensor calibration over LIN",
        "Hardware termination across CAN_H lines",
        "Bootloader chip unlock over JTAG"
      ],
      "ans": 0,
      "exp": "SOME/IP (Scalable service-Oriented MiddlewarE over IP) lets SDV and Adaptive AUTOSAR ECUs discover and call services over Ethernet."
    },
    {
      "topic": "Formats & Tooling",
      "q": "Which file format defines CAN message IDs, signal start bits, lengths, endianness, factors, and units?",
      "options": [
        ".blf",
        ".mf4",
        ".odx",
        ".dbc"
      ],
      "ans": 3,
      "exp": "A `.dbc` (Database CAN) file maps raw CAN hex payloads to human-readable physical signals used in CANoe, Wireshark, and `cantools`."
    },
    {
      "topic": "Formats & Tooling",
      "q": "What is the main difference between `.hex` / `.s19` and a raw `.bin` firmware file?",
      "options": [
        ".bin always encrypts target flash offsets",
        ".hex stores JSON metadata without addresses",
        ".hex carries ASCII addresses and checksums",
        ".s19 stores decoded CAN signal traces"
      ],
      "ans": 2,
      "exp": "Intel HEX (`.hex`) and Motorola S-Record (`.s19`) wrap bytes in ASCII lines containing start addresses and checksums for flash loaders."
    },
    {
      "topic": "Formats & Tooling",
      "q": "Which pair of diagnostic file formats describes UDS services, DIDs, DTCs, and NRCs for testers?",
      "options": [
        ".dbc / .ldf",
        ".odx / .cdd",
        ".blf / .mf4",
        ".a2l / .elf"
      ],
      "ans": 1,
      "exp": "`.odx` (XML diagnostic data), `.pdx` (packaged ODX archive), and Vector `.cdd` describe an ECU's UDS diagnostic interface."
    },
    {
      "topic": "Formats & Tooling",
      "q": "What is the difference between SiL and HIL in the automotive V-model?",
      "options": [
        "SiL runs vECU code; HIL tests hardware",
        "SiL tests hardware; HIL runs PC models",
        "SiL requires FIU relays; HIL skips sensors",
        "SiL runs target MCU; HIL skips wiring"
      ],
      "ans": 0,
      "exp": "SiL (Software-in-the-Loop, e.g., dSPACE VEOS) tests virtual ECU code on a PC; HIL (e.g., dSPACE SCALEXIO) tests the physical ECU wired to simulated sensors and buses."
    },
    {
      "topic": "Formats & Tooling",
      "q": "In dSPACE tools, which one runs Python-based automated tests?",
      "options": [
        "ControlDesk",
        "TargetLink",
        "SystemDesk",
        "AutomationDesk"
      ],
      "ans": 3,
      "exp": "dSPACE AutomationDesk automates SiL/HIL regression tests in Python; ControlDesk handles interactive signal monitoring and `.mf4` logs."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "In Classic AUTOSAR, which module routes crypto requests from CSM to either software crypto or an HSM driver?",
      "options": [
        "CanIf",
        "EthIf",
        "CryIf",
        "MemIf"
      ],
      "ans": 2,
      "exp": "The Classic AUTOSAR crypto path is Application/SecOC/Dcm -> CSM -> CryIf -> Crypto Driver (SW or HSM)."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "What is the role of AUTOSAR IdsM (Intrusion Detection System Manager)?",
      "options": [
        "Routes diagnostic sessions over Ethernet",
        "Filters ECU security events for VSOC",
        "Generates DBC signal scaling databases",
        "Manages flash bootloader sector erases"
      ],
      "ans": 1,
      "exp": "IdsM collects security events (failed SecurityAccess, bad SecOC MACs) and sends qualified alerts (QSEv) to an IdsR / VSOC for R155 monitoring."
    },
    {
      "topic": "Crypto / AUTOSAR",
      "q": "Which statement correctly contrasts Classic AUTOSAR vs Adaptive AUTOSAR?",
      "options": [
        "Classic uses C on MCUs; Adaptive POSIX C++",
        "Classic uses C++ Linux; Adaptive C RTOS",
        "Classic uses dynamic RPC; Adaptive static builds",
        "Classic skips CAN; Adaptive skips Auto Ethernet"
      ],
      "ans": 0,
      "exp": "Classic runs statically on RTOS/MCUs in C (hard real-time); Adaptive runs dynamically on POSIX OSes in C++ for SDV central compute and ADAS."
    },
    {
      "topic": "Embedded C",
      "q": "Why do many safety-critical Embedded C++ automotive builds disable exceptions and RTTI (`-fno-exceptions -fno-rtti`)?",
      "options": [
        "Avoids integer overflow inside CAN structs",
        "Replaces static stack frames with heap",
        "Allows dynamic class loading on boot",
        "Keeps timing predictable and ROM small"
      ],
      "ans": 3,
      "exp": "Exceptions and RTTI add binary overhead and non-deterministic unwind paths, so real-time ECU projects often rely on return codes or `enum class` instead."
    },
    {
      "topic": "Embedded C",
      "q": "In C++ for ECUs, why is `std::array<uint8_t, 8>` preferred over a raw C array?",
      "options": [
        "Allocates bytes dynamically on heap",
        "Automatically encrypts packed CAN payloads",
        "Keeps fixed size without pointer decay",
        "Bypasses compiler bounds checks cleanly"
      ],
      "ans": 2,
      "exp": "`std::array` has zero runtime memory overhead, stays on the stack or Flash, and exposes `.size()` cleanly without decaying to a raw pointer."
    },
    {
      "topic": "Pentesting / Hardware",
      "q": "Which hardware debug interface allows full Flash/key extraction if readout protection (RDP) is NOT locked down?",
      "options": [
        "CAN_L bus pin",
        "JTAG/SWD port",
        "LIN sleep pin",
        "UART TX pad"
      ],
      "ans": 1,
      "exp": "Leaving JTAG or SWD unlocked on production MCUs allows attackers to halt the CPU, dump Flash, and extract secrets."
    },
    {
      "topic": "Pentesting / Hardware",
      "q": "In Python, which library parses `.dbc` files to encode and decode CAN signals by name?",
      "options": [
        "cantools",
        "udsoncan",
        "scapy",
        "pyserial"
      ],
      "ans": 0,
      "exp": "`cantools` parses `.dbc`/`.arxml` databases and pairs cleanly with `python-can` to decode live `candump` and SocketCAN frames."
    },
    {
      "topic": "HIL / Testing",
      "q": "What is the main job of a Fault Injection Unit (FIU) inside a Real-Time HIL rig?",
      "options": [
        "Compiles Simulink plant models into C",
        "Logs high-speed XCP RAM measurements",
        "Signs OTA firmware update packages",
        "Injects open and short pin faults"
      ],
      "ans": 3,
      "exp": "An FIU switches relays between the real ECU harness and the HIL load board to test how the ECU detects and recovers from electrical wiring faults."
    },
    {
      "topic": "HIL / Testing",
      "q": "What does an FMU (Functional Mock-up Unit) package under the FMI standard?",
      "options": [
        "Compiled CANoe CAPL regression test logs",
        "Compressed DBC and LDF bus maps",
        "Portable simulation model or virtual ECU",
        "Encrypted UDS DTC fault status tables"
      ],
      "ans": 2,
      "exp": "FMI lets OEMs and suppliers swap plant models and virtual ECUs as `.fmu` archives without locking everyone to one vendor."
    },
    {
      "topic": "HIL / Testing",
      "q": "In dSPACE VEOS, what type of testing do you run?",
      "options": [
        "Processor-in-the-Loop on target MCU boards",
        "Software-in-the-Loop using virtual ECU builds",
        "Hardware-in-the-Loop with live FIU relays",
        "End-of-Line flashing on factory rigs"
      ],
      "ans": 1,
      "exp": "VEOS executes virtual ECUs (vECUs) and bus/plant models on Windows or Linux so teams catch bugs early before physical HIL benches exist."
    },
    {
      "topic": "HIL / Testing",
      "q": "In Vector CANoe CAPL, what does `testWaitForMessage(0x244, 500)` return when frame 0x244 arrives within 500 ms?",
      "options": [
        "1",
        "0",
        "0x244",
        "500"
      ],
      "ans": 0,
      "exp": "`testWaitForMessage` returns `1` if the message occurred within the timeout and `0` if it timed out."
    },
    {
      "topic": "HIL / Testing",
      "q": "In CAPL, which function reads the Negative Response Code (NRC) after a diagnostic request fails?",
      "options": [
        "testWaitForDiagResponse(req)",
        "diagSendRequest(req)",
        "diagGetLastResponse(req)",
        "diagGetLastResponseCode(req)"
      ],
      "ans": 3,
      "exp": "`diagGetLastResponseCode(req)` returns the NRC byte (such as `0x35`, `0x36`, `0x37`, or `0x7F`) on a negative UDS response."
    },
    {
      "topic": "HIL / Testing",
      "q": "Why should a `pytest` HIL test always clear FIU faults inside a `finally` block or `yield` fixture?",
      "options": [
        "Skips slow DBC file reloading steps",
        "Flushes queued CAN FD frames automatically",
        "Prevents shorted relays affecting later tests",
        "Forces pytest to emit JUnit XML"
      ],
      "ans": 2,
      "exp": "Teardown guarantees the rig returns to a safe nominal state even when an assertion fails mid-test."
    },
    {
      "topic": "HIL / Testing",
      "q": "Which `pytest` flag exports machine-readable test verdicts for Jenkins or GitHub Actions?",
      "options": [
        "--capture=tee-sys",
        "--junitxml=out.xml",
        "--ignore-glob=*.log",
        "--rootdir=src/tests"
      ],
      "ans": 1,
      "exp": "`--junitxml=report.xml` generates standard JUnit XML reports that CI tools display with pass/fail history."
    },
    {
      "topic": "HIL / Testing",
      "q": "Which `python-can` arguments enable CAN FD with a faster 2 Mbps data phase?",
      "options": [
        "fd=True, bitrate=500000, data_bitrate=2000000",
        "is_fd=True, baud=500000, speed=2000000",
        "can_fd=True, nominal=500000, fast=2000000",
        "brs=True, rate=500000, data_rate=2000000"
      ],
      "ans": 0,
      "exp": "Passing `fd=True` with both `bitrate` and `data_bitrate` configures CAN FD, and `is_fd=True, bitrate_switch=True` sends BRS frames."
    },
    {
      "topic": "HIL / Testing",
      "q": "Which ASPICE process specifically validates integrated software against software requirements (often on HIL/SiL benches)?",
      "options": [
        "MAN.3 (Project Management)",
        "SUP.9 (Problem Resolution)",
        "SYS.1 (Stakeholder Requirements)",
        "SWE.6 (Qualification Test)"
      ],
      "ans": 3,
      "exp": "SWE.4 is unit verification, SWE.5 is software integration test, and SWE.6 is software qualification test against SWE.1 requirements."
    },
    {
      "topic": "HIL / Testing",
      "q": "What is XCP (Universal Measurement and Calibration Protocol) used for during ECU testing?",
      "options": [
        "Filtering incoming CAN FD frames",
        "Automating FIU relay fault matrices",
        "Reading RAM and tuning calibrations",
        "Signing Secure Boot firmware images"
      ],
      "ans": 2,
      "exp": "XCP (often paired with an `.a2l` description file) lets ControlDesk or INCA observe internal variables without adding extra CAN signals."
    },
    {
      "topic": "HIL / Testing",
      "q": "What is the purpose of AUTOSAR E2E alive counter + CRC checks in cyclic CAN messages?",
      "options": [
        "Compresses cyclic frames to 4 bytes",
        "Catches frozen, lost, or corrupted frames",
        "Unlocks SecurityAccess inside Extended session",
        "Replaces DBC scaling inside CANoe"
      ],
      "ans": 1,
      "exp": "The rolling alive counter catches stuck or dropped frames while CRC catches bit flips, allowing the ECU to enter a safe fallback."
    },
    {
      "topic": "HIL / Testing",
      "q": "What does a virtual ECU Level 3 (L3) typically include compared to Level 1 (L1)?",
      "options": [
        "Application code, BSW, and simulated OS",
        "Application math SWCs without COM stack",
        "Target MCU instruction-set timing simulator",
        "Physical ECU PCB with transceiver chips"
      ],
      "ans": 0,
      "exp": "L1 simulates application SWCs only; L3 adds AUTOSAR BSW and simulated OS so you can test UDS and CAN stacks on VEOS."
    },
    {
      "topic": "HIL / Testing",
      "q": "When a HIL test fails intermittently, what is the FIRST artifact an experienced HIL engineer attaches to the bug ticket?",
      "options": [
        "Raw .dbc file without test timestamps",
        "Full Simulink plant model source archive",
        "Latest CI build server console banner",
        "Timestamped bus trace and SW version"
      ],
      "ans": 3,
      "exp": "Developers can only reproduce intermittent ECU bugs with exact timestamps, SW/DBC versions, stimulus sequence, and raw trace logs."
    },
    {
      "topic": "HIL / Testing",
      "q": "What is a common test-engineering difference between `.blf` and `.mf4` log files?",
      "options": [
        ".blf stores analog; .mf4 stores text",
        ".blf stores code; .mf4 stores DBC",
        ".blf stores bus; .mf4 stores measurements",
        ".blf stores XML; .mf4 stores symbols"
      ],
      "ans": 2,
      "exp": "CANoe writes `.blf` (or text `.asc`), while dSPACE ControlDesk and ETAS INCA typically record high-rate signals in `.mf4`."
    },
    {
      "topic": "HIL / Testing",
      "q": "When a powered-off CAN bus is healthy, what resistance should a multimeter read between CAN_H and CAN_L?",
      "options": [
        "0 ohms (short circuit)",
        "60 ohms (parallel 120s)",
        "120 ohms (single end)",
        "1000 ohms (open stub)"
      ],
      "ans": 1,
      "exp": "High-speed CAN puts a 120-ohm resistor at each end of the trunk. In parallel they measure about 60 ohms. Reading 120 ohms usually means one end is missing or unplugged."
    },
    {
      "topic": "HIL / Testing",
      "q": "Why can calling bare `bus.recv(timeout=0.5)` once in a `python-can` UDS test flake on a real vehicle bench?",
      "options": [
        "Cyclic frames can arrive before 0x7E8",
        "SocketCAN drops all 0x7E8 response frames",
        "Python truncates payloads longer than 4B",
        "CAN FD disables recv timeout values"
      ],
      "ans": 0,
      "exp": "Always filter by `arbitration_id == 0x7E8` (in a deadline loop or via `can_filters`) so background rest-bus frames do not hijack the read."
    },
    {
      "topic": "HIL / Testing",
      "q": "In UDS `19 02 FF`, what does a DTC status byte of `0x28` indicate after traffic recovers from a CAN timeout?",
      "options": [
        "Active fault pending without NVM entry",
        "Test never executed since last clear",
        "Warning indicator active while ECU resets",
        "Confirmed and healed since last clear"
      ],
      "ans": 3,
      "exp": "ISO 14229 status bits: `0x01` is active failure, `0x08` is confirmed in NVM, and `0x20` means failed since last clear. `0x28` (`0x20 | 0x08`) means the fault happened, was stored, and is now healed."
    },
    {
      "topic": "HIL / Testing",
      "q": "What happens during a real-time task overrun on a dSPACE SCALEXIO bench?",
      "options": [
        "CAN baud rate drops to 100k",
        "Model finishes early and sleeps longer",
        "Step misses deadline and breaks determinism",
        "FIU relays open on KL30 rail"
      ],
      "ans": 2,
      "exp": "If the CPU misses its step deadline, actuator and bus outputs drift late and timing assertions become untrustworthy. Engineers simplify model math or widen the step size to fix it."
    },
    {
      "topic": "HIL / Testing",
      "q": "What is the practical difference between open-loop and closed-loop HIL testing?",
      "options": [
        "Closed-loop skips power supply voltage checks",
        "Closed-loop feeds ECU outputs into plant",
        "Open-loop requires real ECU wiring harnesses",
        "Open-loop updates plant velocity every step"
      ],
      "ans": 1,
      "exp": "Closed-loop testing lets a brake or torque command actually change wheel speed inside the plant model, catching feedback and oscillation bugs."
    },
    {
      "topic": "HIL / Testing",
      "q": "Which `pytest` feature runs the same UDS negative test across five invalid DIDs without copy-pasting five functions?",
      "options": [
        "@pytest.mark.parametrize",
        "@pytest.mark.skipif",
        "@pytest.mark.xfail",
        "@pytest.fixture(autouse=True)"
      ],
      "ans": 0,
      "exp": "`@pytest.mark.parametrize` generates one independent pass/fail case per input tuple, so one bad DID does not stop the rest from running."
    }
  ],
  "guides": [
    {
      "id": "realtime-hil",
      "category": "HIL & Testing",
      "title": "Real-Time HIL and dSPACE SCALEXIO",
      "level": "Core",
      "summary": "How physical ECUs are tested in real time with simulated sensors, load boards, FIU fault injection, ControlDesk, and AutomationDesk.",
      "sections": [
        {
          "heading": "1. Testing steps across the V-model (MIL to HIL)",
          "table": {
            "headers": ["Stage", "What runs", "Hardware needed", "Typical tools"],
            "rows": [
              ["MIL", "Math model only (plant + controller)", "None (PC)", "Simulink, Stateflow"],
              ["SiL", "Compiled C/C++ virtual ECU (vECU)", "None (PC / CI)", "dSPACE VEOS, FMU/FMI"],
              ["PiL", "Compiled code on target MCU chip", "Eval board", "Debug probe + target"],
              ["HIL", "Real ECU wired to real-time rig + FIU", "Full ECU + bench", "SCALEXIO, NI PXI, CANoe"]
            ]
          },
          "text": "Your Python `UDS_HIL_ECU_SIMULATOR` sits closest to the **SiL / virtual diagnostic bench** stage. Say that clearly in interviews instead of calling a PC script a physical HIL rig."
        },
        {
          "heading": "2. Anatomy of a Real-Time HIL bench",
          "text": "A HIL rig tricks a real ECU into reacting as if it sits inside a vehicle:\n- **Real-time CPU:** runs the plant model (engine, EV battery, brakes) in fixed steps like `1 ms` or `100 us`.\n- **I/O boards:** drive analog voltages, PWM waveforms, digital inputs, and CAN / CAN FD / LIN / Automotive Ethernet.\n- **FIU (Fault Injection Unit):** relays that switch open-circuit, short-to-GND, and short-to-VBAT faults onto ECU pins.\n- **Programmable power supply:** runs KL30 battery dips (for example `13.5 V` down to `6.0 V` cranking pulses) and KL15 ignition cycles.",
          "code": "Real ECU Pins & Harness\n  -> Load / Signal Conditioning\n  -> FIU Relays (Open / Short-to-GND / Short-to-VBAT)\n  -> I/O & Bus Boards (CAN FD, LIN, Eth, ADC/DAC, PWM)\n  -> Real-Time CPU (SCALEXIO / NI PXI) running plant model\n  -> Host PC (ControlDesk + AutomationDesk / Python pytest)"
        },
        {
          "heading": "3. Open-loop vs closed-loop, and real-time overruns",
          "text": "- **Open-loop:** you send fixed signals (for example `VehicleSpeed = 80 km/h`) and check the ECU output. Fast for simple DID or DTC tests.\n- **Closed-loop:** the ECU's actuator output (brake pressure, motor torque) feeds back into the plant model, which computes the next sensor reading. Needed for stability, ABS, and drive-cycle tests.\n- **Task overrun:** if the plant model takes `1.3 ms` inside a `1.0 ms` real-time loop, outputs arrive late. Fix it by simplifying model blocks, moving fast loops to FPGA, or widening step size.\n- **60-ohm bus check:** with power OFF, a healthy high-speed CAN trunk reads about `60 ohms` between `CAN_H` and `CAN_L` (two `120-ohm` resistors in parallel). Reading `120 ohms` means one resistor is missing."
        },
        {
          "heading": "4. Six-step triage before blaming the ECU",
          "text": "When a HIL testcase suddenly turns red, check the bench first:\n1. **Power and ground:** confirm KL30 voltage, KL15 state, and current draw on the PSU.\n2. **Wiring and FIU:** confirm no prior test left an FIU relay shorted or open.\n3. **Bus layer:** check `60 ohms` termination, bitrate (`500k` vs `500k/2M` FD), and error frame count.\n4. **Database match:** confirm `.dbc` and `.cdd`/`.odx` versions match the flashed ECU software build.\n5. **Rest-bus health:** verify cyclic frames, alive counters, and CRCs are running.\n6. **Capture trace:** save `.blf` or `.mf4` with timestamps before filing a defect ticket."
        },
        {
          "heading": "5. Daily dSPACE, Vector and ETAS tools",
          "text": "- **dSPACE SCALEXIO:** real-time HIL rig simulating sensors, actuators, and vehicle buses.\n- **dSPACE ControlDesk:** live signal watch, XCP/CCP tuning, and `.mf4` recording.\n- **dSPACE AutomationDesk:** Python test sequencer for nightly SiL/HIL regression suites.\n- **Vector CANoe / vTESTstudio:** bus simulation, CAPL test execution, and requirement-linked tests.\n- **ETAS (Bosch):** INCA (calibration), ISOLAR-AB (AUTOSAR), ESCRYPT CycurHSM.\n- **PEAK / Kvaser / Intrepid:** USB-to-CAN FD adapters for desk benches and pytest runners."
        }
      ],
      "questions": [
        "Explain MIL, SiL, PiL, and HIL in one sentence each.",
        "With power off, what resistance do you expect between CAN_H and CAN_L, and what does 120 ohms tell you?",
        "What is a real-time task overrun on SCALEXIO, and how do you respond?",
        "Walk through the bench checks you run before filing a failing HIL bug on the ECU."
      ],
      "checkAnswers": [
        "MIL runs math models only, SiL runs compiled virtual ECUs on a PC, PiL runs compiled code on a target MCU eval board, and HIL wires the real ECU to a real-time rig with FIU relays.",
        "Expect about 60 ohms (two 120-ohm termination resistors in parallel). Reading 120 ohms usually means one end of the CAN trunk is missing or unplugged.",
        "A task overrun happens when one model step runs longer than its fixed tick (for example 1.3 ms inside 1.0 ms). Simplify model blocks, move fast loops to FPGA, or widen the step time.",
        "Check KL30/KL15 power, clear stuck FIU relays, confirm 60-ohm bus health and bitrate, verify DBC/CDD match the flashed SW, confirm rest-bus frames run, and save a timestamped `.blf`/`.mf4` trace."
      ],
      "oneWin": "Write a 5-line note in your `UDS_HIL_ECU_SIMULATOR` README explaining why it sits at SiL/virtual diagnostic bench rather than physical HIL.",
      "deepLinks": [
        {
          "label": "dSPACE SCALEXIO (HIL hardware)",
          "url": "https://www.dspace.com/en/pub/home/products/hw/simulator_hardware/scalexio.cfm",
          "note": "opens rack, LabBox, I/O, and fault simulation specs"
        },
        {
          "label": "Vector SiL & HIL testing",
          "url": "https://www.vector.com/en/business-unit/testing-validation-diagnostics/testing-analysis/sil-hil-testing/",
          "note": "opens the CANoe, vTESTstudio, and VT System workflow"
        }
      ]
    },
    {
      "id": "veos-sil",
      "category": "HIL & Testing",
      "title": "VEOS and Virtual ECU (SiL and FMU)",
      "level": "Core",
      "summary": "Shift-left testing on a PC with virtual ECUs (L1 to L4), FMU/FMI co-simulation, and nightly CI pipelines before hardware arrives.",
      "sections": [
        {
          "heading": "1. Why teams test in VEOS before physical HIL",
          "text": "Physical HIL benches are expensive and scarce. **VEOS** (dSPACE) lets engineers run **virtual ECUs (vECUs)** alongside virtual CAN/Ethernet buses and plant models right on Windows or Linux. Tests run faster than or parallel to real time inside CI pipelines (Jenkins, GitHub Actions), catching UDS, DTC, and logic bugs months before prototype boards ship."
        },
        {
          "heading": "2. Virtual ECU levels (L1 to L4)",
          "table": {
            "headers": ["Level", "What is included", "Good for testing"],
            "rows": [
              ["L1", "Application SWCs only (compiled C)", "Control logic and math units"],
              ["L2", "Application + simulated RTE", "SWC-to-SWC interfaces"],
              ["L3", "App + AUTOSAR BSW (COM, Dcm, Dem) + OS", "CAN signals, UDS 0x22/0x27/0x19, DTCs"],
              ["L4", "Target instruction-set simulation", "Near-hardware timing and memory checks"]
            ]
          }
        },
        {
          "heading": "3. FMU and FMI co-simulation",
          "text": "An **FMU (Functional Mock-up Unit)** is a zip archive built to the open **FMI** standard (2.0 or 3.0). Inside sit `modelDescription.xml` (variable names, units, types) and compiled C/binary code (`.dll` or `.so`).\n- **Co-Simulation FMU:** brings its own solver step, so VEOS just exchanges input/output signals each tick.\n- **Model Exchange FMU:** exports raw math equations; the host tool supplies the solver."
        },
        {
          "heading": "4. What VEOS catches vs what only physical HIL catches",
          "table": {
            "headers": ["Check type", "VEOS (SiL)", "SCALEXIO (HIL)"],
            "rows": [
              ["UDS services, NRCs, DTC logic", "Fast, great in CI", "Yes (confirms real stack)"],
              ["State machines, E2E counters, CRC", "Yes, parallel runs", "Yes"],
              ["Interrupt timing, DMA, stack overflow", "Limited / no", "Yes (real MCU)"],
              ["CAN transceiver, 60-ohm load, EMC", "No", "Yes"],
              ["KL30 brown-out, pin short-to-GND (FIU)", "Modeled only", "Yes (real relays/current)"]
            ]
          },
          "code": "git push -> build vECU/FMU -> VEOS headless run -> pytest JUnit XML -> merge gate\n                                                   (physical HIL runs nightly)"
        }
      ],
      "questions": [
        "Which vECU level do you need to test UDS SecurityAccess (0x27) in SiL?",
        "Name three bug classes physical HIL catches that VEOS (SiL) misses.",
        "What is the difference between Co-Simulation and Model Exchange FMUs?"
      ],
      "checkAnswers": [
        "Level 3 (L3), because it includes AUTOSAR BSW modules (`COM`, `Dcm`, `Dem`) and a simulated OS alongside the application SWCs.",
        "Interrupt/DMA timing and stack overflows on the real MCU, physical CAN transceiver/60-ohm/EMC issues, and real KL30 brown-out or FIU short-to-GND electrical behavior.",
        "Co-Simulation FMUs bundle their own solver step and exchange inputs/outputs each tick; Model Exchange FMUs export raw equations so the host tool runs the solver."
      ],
      "oneWin": "Practice a 30-second spoken answer contrasting VEOS nightly CI runs with overnight SCALEXIO HIL runs.",
      "deepLinks": [
        {
          "label": "dSPACE VEOS (virtual ECU)",
          "url": "https://www.dspace.com/en/pub/home/products/sw/simulation_software/veos.cfm",
          "note": "opens VEOS PC and cloud vECU simulation directly"
        },
        {
          "label": "FMI 3.0 spec (FMU guide)",
          "url": "https://fmi-standard.org/docs/3.0.2/",
          "note": "opens Model Exchange and Co-Simulation FMU rules"
        }
      ]
    },
    {
      "id": "capl-canoe",
      "category": "HIL & Testing",
      "title": "CAPL Test Scripting (CANoe)",
      "level": "Core",
      "summary": "Write event-driven rest-bus nodes and automated pass/fail testcase suites in Vector CANoe using C-like CAPL syntax.",
      "sections": [
        {
          "heading": "1. Core CAPL building blocks",
          "text": "CAPL (Communication Access Programming Language) looks like C without pointers or dynamic memory. Scripts react to events on the bus:\n- **`variables`**: declare messages, timers, and counters.\n- **`on start`**: initialize timers and test state.\n- **`on message 0x244`**: run whenever CAN ID `0x244` arrives.\n- **`on timer tCyclic`**: transmit periodic rest-bus frames via `output(msg)`.\n- **`testcase TC_Name()`**: structured test function that records pass/fail verdicts in CANoe's HTML/XML report."
        },
        {
          "heading": "2. Rest-bus sender with clean fault-mute flag",
          "code": "variables\n{\n  msTimer tCyc;\n  int gMute244 = 0;\n  message 0x244 msgStatus = {dlc = 8};\n}\n\non start { setTimerCyclic(tCyc, 100); }\non timer tCyc\n{\n  if (gMute244 == 0)\n  {\n    msgStatus.byte(0) = (msgStatus.byte(0) + 1) & 0x0F;\n    output(msgStatus);\n  }\n}\n\ntestcase TC_Check_Timeout()\n{\n  gMute244 = 1; // clean mute without losing timer state\n  testWaitForTimeout(600);\n  gMute244 = 0;\n  if (testWaitForMessage(0x244, 250) == 1)\n    testStepPass(\"Bus\", \"0x244 resumed within 250 ms\");\n  else\n    testStepFail(\"Bus\", \"0x244 did not resume within 250 ms\");\n}"
        },
        {
          "heading": "3. Diagnostics and NRC verification",
          "text": "With a `.cdd` or `.odx` database loaded in CANoe, CAPL sends named UDS requests with `diagSendRequest`, waits with `testWaitForDiagResponse(req, 500)`, and inspects Negative Response Codes using `diagGetLastResponseCode(req)` (such as `0x35`, `0x36`, `0x37`, or `0x7F`).\n\nNote on bench helpers: functions like `fiuSetFault(...)`, `psuSetVoltage(...)`, or `stopVeosCyclic(...)` are **project-specific wrapper functions**, not built-in Vector CAPL keywords. Always ask which system-variable (`sysvar`) or vendor API controls the rack."
        },
        {
          "heading": "4. Four CAPL traps interviewers ask about",
          "text": "1. **Forgetting `== 1` on `testWaitForMessage`:** it returns `0` on timeout and `1` on hit. Calling it without checking always passes.\n2. **Blocking `while (1)` loops:** CAPL is single-threaded and event-driven; a blocking loop freezes the whole measurement.\n3. **Calling `diagGetLastResponseCode` before checking if a reply arrived:** wait for `testWaitForDiagResponse(req, timeout) == 1` first.\n4. **Using `on message *` in large buses:** logging or printing every frame on a busy FD bus slows down analysis. Filter by exact ID (`on message 0x244`)."
        }
      ],
      "questions": [
        "What is the return value of `testWaitForMessage(id, timeoutMs)` on hit vs timeout?",
        "Why use a `gMute244` flag inside `on timer` instead of blocking with `while(1)`?",
        "How do you verify NRC `0x37` cleanly in a CAPL diagnostic testcase?"
      ],
      "checkAnswers": [
        "It returns `1` if the frame arrived within `timeoutMs`, and `0` if it timed out. Always check `== 1` before calling `testStepPass`.",
        "CAPL is single-threaded and event-driven; a blocking `while(1)` freezes the entire measurement. Flipping a flag skips `output()` cleanly while timers keep ticking.",
        "Send the request, confirm `testWaitForDiagResponse(req, 500) == 1`, then check `diagGetLastResponseCode(req) == 0x37` before logging pass/fail."
      ],
      "oneWin": "Open the CAPL & Test Lab, toggle Inject Fault on 3 scenarios, and export one Markdown test report to review.",
      "deepLinks": [
        {
          "label": "CAPL tips and gotchas (no login)",
          "url": "https://github.com/udv2g/CAPL-tips",
          "note": "opens a free CAPL cheat sheet right away"
        },
        {
          "label": "Vector CANoe",
          "url": "https://www.vector.com/en/product/canoe/",
          "note": "opens CANoe bus simulation and testing details"
        },
        {
          "label": "Vector vTESTstudio",
          "url": "https://www.vector.com/en/product/vteststudio/",
          "note": "opens test table, diagram, and CAPL/Python test design"
        }
      ]
    },
    {
      "id": "python-automation",
      "category": "HIL & Testing",
      "title": "Python Test Automation (python-can, cantools, pytest)",
      "level": "Core",
      "summary": "Build CI-ready CAN/CAN FD and UDS validation suites in Python with safe teardown fixtures, DBC decoding, and JUnit XML reports.",
      "sections": [
        {
          "heading": "1. Main Python packages for AutoHIL and testing",
          "text": "- **`python-can`**: sends and reads classic CAN and CAN FD frames on Linux SocketCAN (`vcan0`, `can0`), PCAN, Vector, or Kvaser.\n- **`cantools`**: parses `.dbc`/`.arxml` files so assertions read signal names instead of magic byte positions.\n- **`can-isotp` + `udsoncan`**: speaks multi-frame ISO 15765-2 and ISO 14229 UDS requests.\n- **`pytest`**: runs repeatable test cases with `yield` teardown fixtures, `@pytest.mark.parametrize`, and `--junitxml` reports.\n- **`scapy`**: crafts Ethernet, VLAN, DoIP, and SOME/IP frames for zonal ECUs."
        },
        {
          "heading": "2. Safe fixture + ID-filtered receive helper",
          "text": "On a real bench, cyclic frames (`0x244`, `0x180`) arrive constantly. A bare `bus.recv()` grabs whatever frame shows up first instead of your UDS response (`0x7E8`). Filter by arbitration ID inside a deadline loop.",
          "code": "import time, can, cantools, pytest\n\ndef recv_id(bus, arb_id, timeout=0.5):\n    deadline = time.monotonic() + timeout\n    while time.monotonic() < deadline:\n        msg = bus.recv(timeout=max(0.0, deadline - time.monotonic()))\n        if msg is not None and msg.arbitration_id == arb_id:\n            return msg\n    return None\n\n@pytest.fixture\ndef bus():\n    b = can.interface.Bus(\n        channel=\"vcan0\", interface=\"socketcan\",\n        fd=True, bitrate=500000, data_bitrate=2000000\n    )\n    try:\n        yield b\n    finally:\n        b.shutdown()\n\n@pytest.mark.parametrize(\"did\", [0xF190, 0xF187, 0xF195])\ndef test_read_standard_dids(bus, did):\n    req = [0x03, 0x22, (did >> 8) & 0xFF, did & 0xFF, 0, 0, 0, 0]\n    bus.send(can.Message(arbitration_id=0x7E0, data=req, is_extended_id=False))\n    resp = recv_id(bus, 0x7E8, timeout=0.5)\n    assert resp is not None and resp.data[1] == 0x62"
        },
        {
          "heading": "3. Decoding DBC signals and CRC-8 (E2E Profile 1)",
          "text": "Use `struct.pack('>BBBH', ...)` for Big Endian bytes or `cantools` for signal names. For AUTOSAR E2E checks, compute CRC-8 SAE J1850 (`poly=0x1D`, `init=0xFF`, `xor=0xFF`) instead of hardcoding magic bytes.",
          "code": "def crc8_j1850(data: bytes) -> int:\n    crc = 0xFF\n    for byte in data:\n        crc ^= byte\n        for _ in range(8):\n            crc = ((crc << 1) ^ 0x1D) & 0xFF if (crc & 0x80) else (crc << 1) & 0xFF\n    return crc ^ 0xFF\n\ndb = cantools.database.load_file(\"vehicle.dbc\")\nsig = db.decode_message(0x244, bytes.fromhex(\"1770A00000000000\"))\n# VehicleSpeed = 60.0 km/h, BatterySOC = 80.0 %"
        },
        {
          "heading": "4. Starter portfolio project (run on vcan0 in one weekend)",
          "text": "1. Start `vcan0` in WSL/Linux and run your `UDS_HIL_ECU_SIMULATOR`.\n2. Write 10 `pytest` tests covering `10 03`, `22 F190`, `27 01/02` lockout (`0x35/0x36/0x37`), `2E` auth gate (`0x7F/0x33`), and `19 02 FF` DTC status `0x28`.\n3. Add a `try/finally` fixture that always resets the ECU session on failure.\n4. Run `pytest -v --junitxml=hil_report.xml` in GitHub Actions so every push proves green tests.\n5. Attach the JUnit XML summary and `.asc` capture snippet in your README."
        }
      ],
      "questions": [
        "Why does bare `bus.recv(timeout=0.5)` flake on a real bus with cyclic frames?",
        "Why use `try / yield / finally` inside a `pytest` HIL fixture?",
        "How does `@pytest.mark.parametrize` improve negative UDS testing?",
        "Which `pytest` flag exports XML reports for Jenkins or GitHub Actions?"
      ],
      "checkAnswers": [
        "Background rest-bus frames (like `0x244` or `0x180`) can arrive before `0x7E8`, so an unfiltered `recv()` returns the wrong arbitration ID.",
        "If an assertion raises mid-test, `finally` still runs and resets FIU relays, KL30 supply, or CAN bus handles so later tests start from a safe state.",
        "It generates one independent pass/fail test case per input value, so one failing DID does not stop the rest of the negative matrix from running.",
        "Use `--junitxml=report.xml` to emit standard JUnit XML verdicts that CI tools parse directly."
      ],
      "oneWin": "Add `recv_id` plus one `@pytest.mark.parametrize` DID test to `UDS_HIL_ECU_SIMULATOR` and run `pytest -v --junitxml=hil_report.xml`.",
      "deepLinks": [
        {
          "label": "python-can SocketCAN setup",
          "url": "https://python-can.readthedocs.io/en/stable/interfaces/socketcan.html",
          "note": "opens vcan0 setup, send/recv, timeouts, and periodic TX"
        },
        {
          "label": "pytest fixtures and yield teardown",
          "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html",
          "note": "opens safe cleanup patterns so FIU/PSU relays always reset"
        },
        {
          "label": "pytest parametrize guide",
          "url": "https://docs.pytest.org/en/stable/how-to/parametrize.html",
          "note": "opens running one negative test across many DIDs"
        },
        {
          "label": "pytest JUnit XML export",
          "url": "https://docs.pytest.org/en/stable/how-to/output.html#creating-junitxml-format-files",
          "note": "opens exact --junitxml setup for CI reports"
        },
        {
          "label": "udsoncan code examples",
          "url": "https://udsoncan.readthedocs.io/en/latest/udsoncan/examples.html",
          "note": "opens working Python ISO 14229 client examples"
        },
        {
          "label": "linux-can / can-utils",
          "url": "https://github.com/linux-can/can-utils",
          "note": "opens candump, cansend, cangen, and canplayer"
        }
      ]
    },
    {
      "id": "c-embedded",
      "category": "Programming",
      "title": "C and Embedded C",
      "level": "Core",
      "summary": "Where data lives on a microcontroller, how pointers and bits work, and the common C bugs that break ECU security.",
      "sections": [
        {
          "heading": "1. Where code and variables live on an ECU",
          "text": "An ECU microcontroller stores your code and fixed constants in **Flash** (stays saved when power turns off). Running variables live in **SRAM** (clears when power turns off). Most car firmware avoids `malloc` and `free` because carving up memory at runtime can run out of space or fragment it, which causes crashes while the car is running.",
          "code": "// Where each piece lives in Embedded C\nconst uint8_t FW_VERSION[4] = {1, 4, 2, 0}; // Flash (read-only)\nstatic uint32_t tx_count = 0;              // SRAM (kept while powered)\n// Variables inside a function live on the stack (small fixed size)"
        },
        {
          "heading": "2. Pointers, bits, and byte order",
          "text": "A pointer holds the memory address of a variable instead of its value. Car protocols pack several readings into one byte, so you need to read and flip single bits.\n\nWhen a number uses 2 or more bytes, check the byte order:\n- **Big Endian (Motorola):** biggest byte comes first (like writing `0x12 0x34` for `0x1234`).\n- **Little Endian (Intel):** smallest byte comes first (bytes arrive as `0x34 0x12`).",
          "code": "uint8_t flags = 0x00;\nflags |=  (1U << 3);         // turn bit 3 ON\nflags &= ~(1U << 3);         // turn bit 3 OFF\nflags ^=  (1U << 2);         // flip bit 2\nuint8_t bit3 = (flags >> 3) & 1U; // read bit 3 (0 or 1)\n\n// Join two CAN bytes [b0, b1] into a 16-bit number\nuint16_t raw_be = ((uint16_t)b[0] << 8) | b[1]; // Big Endian\nuint16_t raw_le = ((uint16_t)b[1] << 8) | b[0]; // Little Endian"
        },
        {
          "heading": "3. volatile, const, and static",
          "text": "- **`volatile`**: tells the compiler this value can change behind its back (from hardware or an interrupt). Read it fresh from memory every time.\n- **`const`**: marks data read-only so code cannot overwrite it by mistake. On microcontrollers it usually sits in Flash.\n- **`static`**: outside a function, only this `.c` file can see the variable. Inside a function, the variable remembers its value between calls.",
          "code": "#define CAN_STATUS_REG (*(volatile uint32_t *)0x40006400U)\nvolatile uint8_t g_rx_ready = 0; // changed by interrupt, checked in main()"
        },
        {
          "heading": "4. Common security bugs in automotive C",
          "text": "When you review a short UDS handler in C, check these five things first:\n1. Reading `buf[1]` or `buf[2]` without checking if `len` is big enough.\n2. Copying input with `strcpy`, `sprintf`, or `memcpy` without limiting the length.\n3. Signed/unsigned bugs or integer overflow when adding `offset + len`.\n4. Checking secret keys with early return or `memcmp` (response time can leak how many bytes matched).\n5. Resetting the failed-attempt lockout counter when the ECU reboots.",
          "code": "// Safer: check exact length, then compare every byte\nif (req_len != 4U) return NRC_INCORRECT_LENGTH; // 0x13\nuint8_t diff = 0;\nfor (size_t i = 0; i < 4U; i++) {\n  diff |= (uint8_t)(sent_key[i] ^ expected_key[i]);\n}\nreturn (diff == 0U) ? OK : NRC_INVALID_KEY;"
        }
      ],
      "questions": [
        "What is the difference between `const int *p` and `int * const p`?",
        "Why do you need `volatile` for a flag shared between an interrupt and `main()`?",
        "How do you check `offset + len <= buf_size` without integer overflow?"
      ],
      "checkAnswers": [
        "`const int *p` lets you repoint `p` but not change `*p`; `int * const p` locks the address inside `p` while letting you change `*p`.",
        "Without `volatile`, the compiler can cache the flag in a CPU register because it never sees the ISR modify it, turning a wait loop into a hang.",
        "Check `offset <= buf_size && len <= buf_size - offset` so the addition never wraps around past the maximum integer value."
      ],
      "oneWin": "Read all 4 Embedded C entries in Spot Bug and explain each fix out loud without clicking Reveal Bug.",
      "deepLinks": [
        {
          "label": "Beej's Guide: Pointers chapter",
          "url": "https://beej.us/guide/bgc/html/split/pointers.html",
          "note": "opens Chapter 5 directly (memory, addresses, dereferencing)"
        },
        {
          "label": "C fixed-width integers (cppreference)",
          "url": "https://en.cppreference.com/c/types/integer",
          "note": "opens uint8_t, uint16_t, uint32_t, and min/max limits"
        },
        {
          "label": "The Car Hacker's Handbook",
          "url": "https://opengarages.org/handbook/",
          "note": "opens free book reading and download links"
        }
      ]
    },
    {
      "id": "embedded-cpp",
      "category": "Programming",
      "title": "Embedded C++ (and Adaptive AUTOSAR)",
      "level": "Important",
      "summary": "Where vehicles use C++ instead of C, the safer C++ features to learn first, and which features ECU builds turn off.",
      "sections": [
        {
          "heading": "1. Where C++ shows up in a car",
          "text": "Small, hard real-time ECUs (brakes, engine, body lights) mostly use **Embedded C**. Bigger computers inside the car (Adaptive AUTOSAR, ADAS, infotainment, telematics, and PC testing tools) use **C++14, C++17, or C++20**."
        },
        {
          "heading": "2. Safer replacements for raw C habits",
          "text": "- **References (`T&` or `const T&`):** pass an existing object without allowing `NULL`.\n- **`std::array<uint8_t, 8>`:** a fixed-size array that still knows its own `.size()`, with zero heap allocation.\n- **`enum class`:** keeps UDS codes grouped under their own type so you do not mix them up with random integers.\n- **`constexpr`:** asks the compiler to calculate values during build time instead of while the car is driving.\n- **RAII:** tie cleanup to an object's lifetime so sockets, locks, and CAN handles close automatically when a function exits.",
          "code": "enum class UdsNrc : uint8_t {\n  InvalidKey = 0x35,\n  ExceededAttempts = 0x36,\n  TimeDelayNotExpired = 0x37\n};\n\nconstexpr uint8_t positiveSid(uint8_t req) {\n  return static_cast<uint8_t>(req + 0x40U);\n}"
        },
        {
          "heading": "3. Features many ECU projects turn off",
          "text": "Tight microcontroller builds often pass `-fno-exceptions -fno-rtti` to the compiler and avoid `new`/`delete` after startup. That keeps binary size smaller and makes timing predictable."
        }
      ],
      "questions": [
        "Why do many embedded teams disable C++ exceptions and RTTI?",
        "What is RAII in simple terms, and what bug does it prevent?",
        "How is `std::array` different from `std::vector` in how it uses memory?"
      ],
      "checkAnswers": [
        "Exceptions and RTTI bloat ROM/flash footprint and create non-deterministic stack-unwind paths that hurt real-time predictability.",
        "Resource Acquisition Is Initialization binds cleanup to an object's scope destructor, preventing leaked sockets, mutex locks, or open CAN handles on early returns.",
        "`std::array` stores a fixed count on the stack or static memory with zero heap allocation; `std::vector` dynamically allocates and resizes on the heap."
      ],
      "oneWin": "Rewrite one fixed-size C buffer helper as `std::array<uint8_t, 8>` and `enum class` NRCs on paper or in a scratch file.",
      "deepLinks": [
        {
          "label": "LearnCpp: enum class lesson",
          "url": "https://www.learncpp.com/cpp-tutorial/scoped-enumerations-enum-classes/",
          "note": "opens the scoped enum class tutorial directly"
        },
        {
          "label": "std::array reference",
          "url": "https://en.cppreference.com/cpp/container/array",
          "note": "opens fixed-size stack array methods and examples"
        },
        {
          "label": "AUTOSAR Adaptive Platform",
          "url": "https://www.autosar.org/standards/adaptive-platform",
          "note": "opens the Adaptive C++ / POSIX standard page"
        }
      ]
    },
    {
      "id": "protocols-all",
      "category": "Protocols",
      "title": "CAN, CAN FD, LIN, FlexRay, and Ethernet",
      "level": "Core",
      "summary": "Plain comparison of the main networks inside a vehicle, how fast they run, how they are wired, and where security fails.",
      "sections": [
        {
          "heading": "1. Side-by-side bus comparison",
          "table": {
            "headers": [
              "Protocol",
              "Speed",
              "Payload",
              "Wiring",
              "Typical use",
              "Security issue"
            ],
            "rows": [
              [
                "CAN 2.0A/B",
                "Up to 1 Mbps",
                "0-8 bytes",
                "2-wire twisted pair",
                "Engine, brakes, body, diagnostics",
                "No built-in login or encryption; spoofing, replay, and low-ID flooding"
              ],
              [
                "CAN FD",
                "Up to 5-8 Mbps (data)",
                "0-64 bytes",
                "2-wire twisted pair",
                "ADAS, EV battery (BMS), gateways",
                "Fits SecOC auth tags plus freshness counters in one frame"
              ],
              [
                "LIN",
                "Up to 20 kbps",
                "1-8 bytes",
                "1 wire (12V), 1 master",
                "Windows, wipers, mirrors, seats",
                "No auth; easy to tap or inject frames on the wire"
              ],
              [
                "FlexRay",
                "Up to 10 Mbps",
                "Up to 254 bytes",
                "Dual twisted pair",
                "Older chassis and steer-by-wire",
                "Being replaced by Automotive Ethernet in newer cars"
              ],
              [
                "Auto Ethernet",
                "100M / 1G / 10GBASE-T1",
                "Up to 1500B (UDP/TCP)",
                "Single twisted pair",
                "Central computer, cameras, DoIP, SOME/IP, OTA",
                "Open ports, VLAN mistakes, weak TLS/MACsec setup, SOME/IP spoofing"
              ]
            ]
          }
        },
        {
          "heading": "2. What changes in CAN FD",
          "text": "CAN FD keeps the same slower speed during arbitration (so older chips stay compatible), then switches to a faster speed for the data bytes using the **BRS (Bit Rate Switch)** bit. Payload grows from 8 bytes up to **64 bytes**:\n\n`DLC 0-8 -> 0-8 bytes | 9 -> 12 | 10 -> 16 | 11 -> 20 | 12 -> 24 | 13 -> 32 | 14 -> 48 | 15 -> 64 bytes`.\n\n**Why security cares:** 8 bytes is too cramped for both real data and a crypto tag. 64 bytes makes **AUTOSAR SecOC** practical."
        },
        {
          "heading": "3. How LIN works",
          "text": "LIN is a cheap **single-wire** bus for simple comfort parts that do not affect safety. One **Master** calls devices on a fixed schedule: `Break -> Sync (0x55) -> Protected ID (6-bit ID + 2 parity bits)`. Only the matching **Slave** replies with 1 to 8 bytes and a checksum."
        },
        {
          "heading": "4. Automotive Ethernet, DoIP, and SOME/IP",
          "text": "Newer cars group ECUs into zones wired with **Automotive Ethernet**. Three names to know:\n- **DoIP (ISO 13400):** sends UDS diagnostics over TCP port **13400** (or TLS port **3496**).\n- **SOME/IP:** lets ECUs advertise and call services over IP (Service Discovery uses UDP **30490**).\n- **MACsec (802.1AE) / TLS / IPsec:** encrypts and authenticates Ethernet traffic."
        }
      ],
      "questions": [
        "What does the BRS bit do in CAN FD, and what sizes map to DLC 12, 13, 14, and 15?",
        "Why does LIN not need arbitration like CAN?",
        "Which port does DoIP use by default, and which port is used with TLS?"
      ],
      "checkAnswers": [
        "BRS (Bit Rate Switch) accelerates the data phase after arbitration. DLC 12=24, 13=32, 14=48, and 15=64 bytes.",
        "LIN uses one master node polling slaves on a fixed schedule table, so only one node is allowed to transmit at a time.",
        "Default unencrypted DoIP uses TCP/UDP port `13400`; DoIP over TLS uses port `3496`."
      ],
      "oneWin": "Decode `244#0000177000000000` and `7E8#101462F19057415A` in the CAN Decoder tab without checking the cheat-sheet.",
      "deepLinks": [
        {
          "label": "CAN bus intro (start here)",
          "url": "https://www.csselectronics.com/pages/can-bus-simple-intro-tutorial",
          "note": "opens frames, arbitration, and wiring basics"
        },
        {
          "label": "CAN FD intro",
          "url": "https://www.csselectronics.com/pages/can-fd-flexible-data-rate-intro",
          "note": "opens 64-byte frames, BRS bit, and DLC mapping"
        },
        {
          "label": "LIN bus intro",
          "url": "https://www.csselectronics.com/pages/lin-bus-protocol-intro-basics",
          "note": "opens master/slave scheduling and frame layout"
        },
        {
          "label": "UDS (ISO 14229) intro",
          "url": "https://www.csselectronics.com/pages/uds-protocol-tutorial-unified-diagnostic-services",
          "note": "opens UDS request format, SIDs, and NRCs"
        },
        {
          "label": "Linux SocketCAN docs",
          "url": "https://www.kernel.org/doc/html/latest/networking/can.html",
          "note": "opens kernel raw CAN and ISO-TP socket rules"
        },
        {
          "label": "ICSim (practice on vcan0)",
          "url": "https://github.com/zombieCraig/ICSim",
          "note": "opens the virtual car cluster lab repo"
        }
      ]
    },
    {
      "id": "file-formats",
      "category": "Formats & Tooling",
      "title": "Automotive File Formats",
      "level": "Job Ready",
      "summary": "Quick lookup for .dbc, .ldf, .arxml, .odx/.cdd, .asc/.blf, .mf4, .hex/.s19, .elf/.bin, and .pcap.",
      "sections": [
        {
          "heading": "1. File extension reference",
          "table": {
            "headers": [
              "Extension",
              "What it stores",
              "Readable text?",
              "Common use"
            ],
            "rows": [
              [
                ".dbc",
                "CAN message IDs, signals, bit positions, scale factor, units",
                "Yes",
                "Decoding traffic in CANoe, Wireshark, cantools"
              ],
              [
                ".ldf",
                "LIN schedule, frame IDs, slave signals",
                "Yes",
                "LIN simulation and decoding"
              ],
              [
                ".arxml",
                "AUTOSAR XML configs (SWC, RTE, BSW, SecOC, Crypto)",
                "Yes (XML)",
                "DaVinci Configurator, EB tresos, ISOLAR"
              ],
              [
                ".cdd / .odx / .pdx",
                "UDS services, DIDs, DTCs, and NRCs for an ECU",
                "ODX: XML; PDX: ZIP",
                "Diagnostic tools and pentest scoping"
              ],
              [
                ".asc / .blf",
                "Timestamped CAN/LIN/Ethernet captures",
                "ASC: Yes; BLF: Binary",
                "Replaying captures and checking incidents"
              ],
              [
                ".mf4 / .mdf",
                "High-speed multi-bus and sensor recordings",
                "Binary",
                "dSPACE, ETAS, ADAS/HIL logs"
              ],
              [
                ".hex / .s19",
                "Firmware bytes with target addresses and checksums",
                "Yes (ASCII hex)",
                "ECU flashing and bootloader testing"
              ],
              [
                ".elf / .bin / .map",
                "Compiled binary, raw flash dump, symbol address map",
                "MAP: Yes; rest binary",
                "Ghidra reverse engineering and memory checks"
              ],
              [
                ".pcap / .pcapng",
                "Network packet capture (Ethernet, DoIP, SOME/IP, SocketCAN)",
                "Binary",
                "Wireshark packet inspection"
              ]
            ]
          }
        },
        {
          "heading": "2. How to read one line in a .dbc file",
          "text": "`BO_` starts a CAN message; `SG_` defines one signal inside it:\n- `BO_ <ID> <MsgName>: <LenBytes> <SenderECU>`\n- `SG_ <Name> : <StartBit>|<Length>@<Order><Sign> (<Factor>,<Offset>) [<Min>|<Max>] \"<Unit>\" <Receiver>`\n- Order: `0` = Big Endian (Motorola), `1` = Little Endian (Intel). Sign: `+` unsigned, `-` signed.",
          "code": "BO_ 580 VehicleStatus: 8 VCU\n SG_ VehicleSpeed : 7|16@0+ (0.01,0) [0|300] \"km/h\" Cluster,TCU\n SG_ BatterySOC   : 23|8@0+ (0.5,0) [0|100] \"%\" Cluster\n\n// Worked decode for frame 244#1770A00000000000:\n// Bytes [0..1] BE = 0x1770 = 6000 -> 6000 * 0.01 + 0 = 60.00 km/h\n// Byte  [2]       = 0xA0   = 160  -> 160  * 0.5  + 0 = 80.0 %\n// Compare LE (Intel): 180#E803 -> 0x03E8 = 1000 -> 1000 * 0.25 = 250.0 rpm"
        }
      ],
      "questions": [
        "How is a `.hex` or `.s19` firmware file different from a raw `.bin` dump?",
        "What useful info does an `.odx` or `.pdx` file give a tester?",
        "In a DBC `SG_` line, what do `@0+` and `@1-` mean?"
      ],
      "checkAnswers": [
        "`.hex` and `.s19` store ASCII lines containing explicit memory addresses and line checksums; `.bin` is raw contiguous bytes with no address header.",
        "It lists supported UDS services, DIDs, routines, DTC definitions, session requirements, and expected NRCs for automated tests and scoping.",
        "`@0+` means Motorola (Big Endian) unsigned; `@1-` means Intel (Little Endian) signed."
      ],
      "oneWin": "Work through all 3 `dbcSamples` in the CAN Decoder and verify both Big Endian and Little Endian math by hand.",
      "deepLinks": [
        {
          "label": "DBC file intro (start here)",
          "url": "https://www.csselectronics.com/pages/can-dbc-file-database-intro",
          "note": "opens BO_/SG_ syntax, scaling, and byte order"
        },
        {
          "label": "cantools docs (Python DBC)",
          "url": "https://cantools.readthedocs.io/en/latest/",
          "note": "opens copy-paste Python DBC decode examples"
        },
        {
          "label": "Ghidra cheat sheet",
          "url": "https://github.com/NationalSecurityAgency/ghidra/blob/master/GhidraDocs/CheatSheet.html",
          "note": "opens official shortcuts for reading .elf and .bin dumps"
        }
      ]
    },
    {
      "id": "autosar-deep",
      "category": "Architecture",
      "title": "AUTOSAR Classic, Adaptive, and Security Modules",
      "level": "Core",
      "summary": "How AUTOSAR layers fit together, the four security modules you hear in interviews, and when teams pick Classic vs Adaptive.",
      "sections": [
        {
          "heading": "1. Classic AUTOSAR layers",
          "code": "+----------------------------------------------------------+\n|        Application Layer  (SWCs - Software Components)   |\n+----------------------------------------------------------+\n|            RTE  (Runtime Environment - connects SWCs)    |\n+----------------------------------------------------------+\n|  Services Layer   | OS, COM, Dcm (UDS), Dem (DTC),       |\n|                   | CSM (Crypto), SecOC, IdsM, NvM       |\n+----------------------------------------------------------+\n|  ECU Abstraction  | CanIf, EthIf, CryIf, MemIf, IoHwAb   |\n+----------------------------------------------------------+\n|  MCAL             | CanDrv, EthDrv, CryptoDrv(HSM), Fls  |\n+----------------------------------------------------------+\n|  Microcontroller Hardware (TriCore / Cortex-R + HSM)     |\n+----------------------------------------------------------+"
        },
        {
          "heading": "2. Four AUTOSAR security modules to know",
          "text": "- **CSM (Crypto Service Manager):** shared API for hashing, AES, CMAC, ECDSA, and random numbers.\n- **CryIf (Crypto Interface):** passes crypto jobs from CSM to either a software library or an **HSM driver**.\n- **SecOC (Secure Onboard Communication):** attaches a short **MAC + Freshness Value (counter)** to messages so attackers cannot fake or replay them.\n- **IdsM (Intrusion Detection System Manager):** gathers security events (like failed `SecurityAccess` tries or bad SecOC MACs) and sends qualified alerts to an **IdsR / VSOC**."
        },
        {
          "heading": "3. Classic vs Adaptive AUTOSAR",
          "text": "- **Classic AUTOSAR:** bare-metal or RTOS microcontroller, fixed config at compile time, written in **C**, used for strict timing (brakes, BMS, airbag).\n- **Adaptive AUTOSAR:** runs on **Linux or QNX** SoCs, discovers services at runtime (SOME/IP), written in **C++14/17**, supports **IAM**, TLS/IPsec, and OTA updates (UCM)."
        }
      ],
      "questions": [
        "Trace a crypto call from SecOC through CSM, CryIf, and the Crypto Driver.",
        "How does IdsM support UNECE R155 monitoring?",
        "When does a carmaker pick Adaptive AUTOSAR instead of Classic?"
      ],
      "checkAnswers": [
        "SecOC submits a MAC/verify job to CSM, CSM routes it via CryIf, and CryIf dispatches it to either a software crypto library or an HSM Crypto Driver.",
        "IdsM collects onboard security events (failed `0x27`, invalid SecOC MACs), applies filters, and forwards qualified alerts (QSEv) to an IdsR or VSOC.",
        "For POSIX SoCs (Linux/QNX) needing C++, dynamic service discovery over SOME/IP, high-bandwidth ADAS/central compute, or OTA management (UCM)."
      ],
      "oneWin": "Draw the 6-box Classic AUTOSAR stack from memory and circle `Dcm`, `Dem`, `CSM`, `CryIf`, `SecOC`, and `IdsM`.",
      "deepLinks": [
        {
          "label": "AUTOSAR Classic Platform",
          "url": "https://www.autosar.org/standards/classic-platform",
          "note": "opens the Classic ECU architecture standards page"
        },
        {
          "label": "AUTOSAR Adaptive Platform",
          "url": "https://www.autosar.org/standards/adaptive-platform",
          "note": "opens the Adaptive POSIX/C++ standards page"
        }
      ]
    },
    {
      "id": "ecu-hardware",
      "category": "Architecture",
      "title": "ECU Hardware Basics",
      "level": "Core",
      "summary": "Inside an ECU board: microcontroller, bootloader, interrupts, watchdog timer, and debug ports (UART, SPI, I2C, JTAG/SWD).",
      "sections": [
        {
          "heading": "1. Main parts inside an ECU",
          "text": "An ECU combines a **microcontroller or SoC** (ARM Cortex-M/R/A, Infineon TriCore AURIX, NXP S32K/S32G, Renesas RH850) with a **CAN/LIN/Ethernet transceiver**, power chips, I/O pins, and often an **HSM (Hardware Security Module)** for isolated crypto keys."
        },
        {
          "heading": "2. Board-level buses and security risks",
          "table": {
            "headers": [
              "Interface",
              "Pins",
              "Normal job",
              "Security risk"
            ],
            "rows": [
              [
                "UART",
                "TX, RX, GND",
                "Debug logs and serial console",
                "Open U-Boot or Linux root shell if left active"
              ],
              [
                "SPI",
                "SCLK, MOSI, MISO, CS",
                "External flash memory, TPM, transceivers",
                "Read firmware straight off the flash chip"
              ],
              [
                "I2C",
                "SDA, SCL",
                "EEPROM, sensors, small auth chips",
                "Read or spoof saved settings and sensor data"
              ],
              [
                "JTAG / SWD",
                "TCK/SWCLK, TMS/SWDIO, TDO, TDI",
                "Chip debugging and flashing",
                "Full memory and key dump if readout lock is off"
              ]
            ]
          }
        },
        {
          "heading": "3. Bootloader, interrupts, and watchdog",
          "text": "- **Flash Bootloader (FBL):** small locked code that runs first on power-on, checks the firmware signature (**Secure Boot**), and handles **UDS flashing (`0x34/0x36/0x37`)**.\n- **Interrupts (ISRs):** pause normal code right away when something happens (like a CAN frame arriving). Keep them short and mark shared flags `volatile`.\n- **Watchdog Timer (WDT):** reboots the ECU if code freezes. Fuzzers watch for unexpected resets for this reason."
        }
      ],
      "questions": [
        "How do carmakers lock JTAG/SWD on production ECUs?",
        "Why might a UDS fuzzer cause a Watchdog reboot?",
        "What is the wiring difference between SPI and I2C?"
      ],
      "checkAnswers": [
        "By enabling Readout Protection (RDP) fuses, disabling debug pins in production lifecycle state, or gating debug behind signed challenge-response authentication.",
        "A malformed UDS frame can hang a parser, starve the main loop, or crash firmware so the watchdog timer stops being kicked and resets the MCU.",
        "SPI uses 4 lines (`SCLK`, `MOSI`, `MISO`, plus one `CS` per slave) for faster full-duplex links; I2C shares 2 open-drain lines (`SDA`, `SCL`) with addressed devices."
      ],
      "oneWin": "Add one row to your own TARA table linking a debug interface or watchdog reset finding to a concrete HIL verification check.",
      "deepLinks": [
        {
          "label": "The Car Hacker's Handbook",
          "url": "https://opengarages.org/handbook/",
          "note": "opens free book reading and download links"
        },
        {
          "label": "Ghidra cheat sheet",
          "url": "https://github.com/NationalSecurityAgency/ghidra/blob/master/GhidraDocs/CheatSheet.html",
          "note": "opens official shortcuts for reading dumped ECU firmware"
        }
      ]
    }
  ],
  "books": [
    {
      "title": "pytest Fixtures & Teardown Guide",
      "author": "pytest Dev Team",
      "tag": "Free Official",
      "category": "Python Automation",
      "why": "Opens directly on fixtures and yield teardown used for safe FIU and power-supply cleanup.",
      "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html"
    },
    {
      "title": "FMI 3.0 Spec (FMU / SiL)",
      "author": "Modelica Association",
      "tag": "Free Official",
      "category": "VEOS & Virtual ECU",
      "why": "Opens directly on the FMI 3.0 reference for Model Exchange and Co-Simulation FMUs.",
      "url": "https://fmi-standard.org/docs/3.0.2/"
    },
    {
      "title": "The Car Hacker's Handbook",
      "author": "Craig Smith",
      "tag": "Free Online",
      "category": "Automotive Security",
      "why": "Practical introduction to CAN bus, SocketCAN, ICSim, UDS diagnostics, ECU reverse engineering, and threat modeling.",
      "url": "https://opengarages.org/handbook/"
    },
    {
      "title": "Automotive Cybersecurity Engineering Handbook",
      "author": "Dennis Kengo Oka",
      "tag": "Book",
      "category": "ISO 21434 & CSMS",
      "why": "Walks through ISO/SAE 21434, UNECE WP.29 R155, TARA, connected car setups, and security testing.",
      "url": ""
    },
    {
      "title": "Making Embedded Systems",
      "author": "Elecia White",
      "tag": "Book",
      "category": "Embedded C & MCU",
      "why": "Plain explanations of microcontrollers, interrupts, memory maps, SPI/I2C/UART, timers, and clean C/C++.",
      "url": ""
    },
    {
      "title": "The C Programming Language (2nd Ed.)",
      "author": "Brian Kernighan & Dennis Ritchie",
      "tag": "Classic Book",
      "category": "C Basics",
      "why": "Short book covering pointers, bitwise ops, arrays, structs, and memory layout directly.",
      "url": ""
    },
    {
      "title": "Effective Modern C++",
      "author": "Scott Meyers",
      "tag": "Book",
      "category": "C++14 / C++17",
      "why": "Covers C++11/14/17 patterns commonly used in Adaptive AUTOSAR, ADAS, and car software tools.",
      "url": ""
    },
    {
      "title": "Serious Cryptography",
      "author": "Jean-Philippe Aumasson",
      "tag": "Book",
      "category": "Cryptography",
      "why": "Light on heavy math. Explains AES, GCM, CMAC, HMAC, RSA, ECDSA, TLS, and why XOR schemes fail.",
      "url": ""
    },
    {
      "title": "The Ghidra Book",
      "author": "Chris Eagle & Kara Nance",
      "tag": "Book",
      "category": "Reverse Engineering",
      "why": "Step-by-step guide to disassembling and reading ECU firmware binaries with Ghidra.",
      "url": ""
    },
    {
      "title": "Mastering Embedded Linux Programming",
      "author": "Chris Simmonds",
      "tag": "Book",
      "category": "IVI / Adaptive AUTOSAR",
      "why": "Good for Automotive Linux, infotainment units, Yocto, U-Boot bootloaders, kernel drivers, and telematics.",
      "url": ""
    },
    {
      "title": "CAN & CAN FD Intro (No Login)",
      "author": "CSS Electronics",
      "tag": "Free Guide",
      "category": "CAN / LIN / UDS",
      "why": "Opens directly on CAN bus frames, arbitration, and wiring with zero signup or menu hunting.",
      "url": "https://www.csselectronics.com/pages/can-bus-simple-intro-tutorial"
    },
    {
      "title": "AUTOSAR Classic Platform",
      "author": "AUTOSAR Consortium",
      "tag": "Free Official",
      "category": "AUTOSAR",
      "why": "Opens directly on the Classic Platform standards instead of the main marketing page.",
      "url": "https://www.autosar.org/standards/classic-platform"
    },
    {
      "title": "dSPACE VEOS (Virtual ECU)",
      "author": "dSPACE GmbH",
      "tag": "Free Official",
      "category": "HIL / SIL Testing",
      "why": "Opens directly on the VEOS virtual ECU simulation platform page.",
      "url": "https://www.dspace.com/en/pub/home/products/sw/simulation_software/veos.cfm"
    },
    {
      "title": "linux-can / can-utils",
      "author": "Open Source (GitHub)",
      "tag": "Free Practice",
      "category": "Hands-On Labs",
      "why": "Practice candump, cansend, canplayer, and cangen inside WSL or Linux with no hardware.",
      "url": "https://github.com/linux-can/can-utils"
    }
  ],
  "spotBugs": [
    {
      "id": "b1",
      "topic": "Embedded C / UDS",
      "title": "Missing length check in UDS ReadDID",
      "code": "void handle_uds(uint8_t *req, size_t len) {\n  uint8_t did_hi = req[1];\n  uint8_t did_lo = req[2];\n  // ... process ReadDataByIdentifier (0x22)\n}",
      "bug": "It never checks if `len == 3` before reading `req[1]` and `req[2]`. A short request like `22` or `22 F1` reads past the end of the buffer.",
      "fix": "Check `if (req == NULL || len != 3U) { send_nrc(0x22, 0x13); return; }` (NRC 0x13 means wrong length or format)."
    },
    {
      "id": "b2",
      "topic": "Embedded C / Auth",
      "title": "Weak XOR key and early return timing leak",
      "code": "bool check_key(uint8_t seed[4], uint8_t key[4]) {\n  for (int i = 0; i < 4; i++) {\n    if (key[i] != (seed[i] ^ 0xA5))\n      return false; // exits early!\n  }\n  return true;\n}",
      "bug": "Two bugs: (1) XOR with a fixed value `0xA5` can be found from a single seed/key pair; (2) returning early leaks how many leading bytes matched by measuring reply time.",
      "fix": "Use HSM-backed HMAC-SHA256, AES-CMAC, or ECDSA and compare every byte with `diff |= a[i] ^ b[i]` before returning."
    },
    {
      "id": "b3",
      "topic": "Embedded C / Memory",
      "title": "Unbounded strcpy on WriteVIN (0x2E)",
      "code": "void write_vin(const char *input) {\n  char vin[17];\n  strcpy(vin, input);\n  save_to_nvm(vin, 17);\n}",
      "bug": "`strcpy` does not limit how many bytes it copies. An input longer than 16 chars plus a null byte writes past `vin` on the stack.",
      "fix": "Check `input_len == 17U` and copy with `memcpy(vin, input, 17U)`."
    },
    {
      "id": "b4",
      "topic": "Embedded C / ISR",
      "title": "Missing volatile on CAN RX flag",
      "code": "uint8_t can_rx_ready = 0;\n\nvoid CAN_RX_ISR(void) {\n  can_rx_ready = 1;\n}\n\nvoid main_loop(void) {\n  while (!can_rx_ready) { } // can hang with -O2\n}",
      "bug": "Without `volatile`, the compiler thinks `can_rx_ready` never changes inside `main_loop` and can turn the loop into an infinite wait.",
      "fix": "Write `volatile uint8_t can_rx_ready = 0;`, or use an atomic flag or RTOS queue."
    },
    {
      "id": "b5",
      "topic": "AUTOSAR / SecOC",
      "title": "MAC without a Freshness Value",
      "code": "// CAN Frame sent periodically by Brake ECU:\n// [brake_cmd (4B)] [AES_CMAC_trunc(brake_cmd) (4B)]",
      "bug": "An attacker cannot edit the bytes, but there is no counter or timestamp (Freshness Value). They can record an old valid frame and send it again later.",
      "fix": "Include `data_id || brake_cmd || freshness_value` inside the MAC and reject old counter values (how AUTOSAR SecOC works)."
    },
    {
      "id": "b6",
      "topic": "Python / Fuzzing",
      "title": "Fuzzer misses an auth bypass reply",
      "code": "resp = send_uds([0x2E, 0xF1, 0x90] + list(b\"HACKED\"))\nif resp is None:\n    log(\"ECU timed out\")",
      "bug": "It only logs timeouts. If a locked ECU accepts the write and sends `0x6E F1 90`, the script ignores a serious authentication bypass.",
      "fix": "Expect NRC `0x7F 0x2E 0x33` (or `0x7F`) while locked. Flag any `0x6E` positive reply, timeout, or unexpected reset."
    },
    {
      "id": "b7",
      "topic": "CAPL / HIL",
      "title": "CAPL test ignores timeout return value",
      "code": "testcase TC_WaitSpeed() {\n  testWaitForMessage(0x244, 500);\n  testStepPass(\"Bus\", \"Frame OK\"); // always passes!\n}",
      "bug": "`testWaitForMessage` returns `0` when the frame never arrives. Without checking `== 1`, this testcase reports PASS even when the bus is unplugged.",
      "fix": "Check `if (testWaitForMessage(0x244, 500) == 1) testStepPass(...); else testStepFail(...);`."
    },
    {
      "id": "b8",
      "topic": "Python / HIL",
      "title": "pytest leaves FIU short-to-GND active on failure",
      "code": "def test_sensor_fault(hil_fiu, ecu):\n    hil_fiu.set_fault(\"TPS1\", \"SHORT_TO_GND\")\n    assert ecu.read(\"Fallback\") == 1\n    hil_fiu.clear_fault(\"TPS1\") # skipped if assert fails!",
      "bug": "When the `assert` raises `AssertionError`, `clear_fault` never runs. The physical FIU relay stays shorted for every remaining test in the suite.",
      "fix": "Wrap fault injection in `try: ... finally: hil_fiu.clear_fault(\"TPS1\")` or use a `yield` fixture."
    },
    {
      "id": "b9",
      "topic": "Python / HIL",
      "title": "Unfiltered bus.recv() grabs the wrong CAN frame",
      "code": "bus.send(can.Message(arbitration_id=0x7E0, data=[0x02, 0x10, 0x03, 0, 0, 0, 0, 0]))\nrx = bus.recv(timeout=0.5)\nassert rx.data[1] == 0x50",
      "bug": "On a real vehicle or rest-bus rig, cyclic frames like `0x244` arrive every 20 to 100 ms. Bare `bus.recv()` can return `0x244` instead of `0x7E8`, making tests flake randomly.",
      "fix": "Loop until `time.monotonic() < deadline` and match `msg.arbitration_id == 0x7E8`, or configure `bus.set_filters([{\"can_id\": 0x7E8, \"can_mask\": 0x7FF}])`."
    },
    {
      "id": "b10",
      "topic": "CAPL / HIL",
      "title": "Calling diagGetLastResponseCode without checking response",
      "code": "diagSendRequest(reqKey);\nif (diagGetLastResponseCode(reqKey) == 0x37)\n  testStepPass(\"Lockout\", \"NRC 0x37 seen\");",
      "bug": "It never waits for the diagnostic reply with `testWaitForDiagResponse(reqKey, 500) == 1`. It may read a stale result or fail before the ECU finishes responding.",
      "fix": "Call `if (testWaitForDiagResponse(reqKey, 500) == 1)` first, then inspect `diagGetLastResponseCode(reqKey)`."
    }
  ],
  "dbcSamples": [
    {
      "label": "EV VehicleSpeed (BE)",
      "line": "SG_ VehicleSpeed : 7|16@0+ (0.01,0) [0|300] \"km/h\" Cluster",
      "frame": "244#1770640000000000",
      "startByte": 0,
      "length": 2,
      "endian": "be",
      "factor": 0.01,
      "offset": 0
    },
    {
      "label": "Battery SOC (1B)",
      "line": "SG_ BatterySOC : 23|8@0+ (0.5,0) [0|100] \"%\" Cluster",
      "frame": "244#1770A00000000000",
      "startByte": 2,
      "length": 1,
      "endian": "be",
      "factor": 0.5,
      "offset": 0
    },
    {
      "label": "Motor RPM (LE)",
      "line": "SG_ MotorRPM : 0|16@1+ (0.25,0) [0|16000] \"rpm\" VCU",
      "frame": "180#E803000000000000",
      "startByte": 0,
      "length": 2,
      "endian": "le",
      "factor": 0.25,
      "offset": 0
    }
  ]
} as {
  careerLadder: CareerStage[];
  fourWeekPlan: PlanWeek[];
  roadmap: RoadmapPhase[];
  defaultNotes: StudyNote[];
  cheatsheets: CheatSheet[];
  canSamples: CanSample[];
  defaultTara: TaraEntry[];
  quizBank: QuizQuestion[];
  guides: Guide[];
  books: Book[];
  spotBugs: SpotBug[];
  dbcSamples: DbcSample[];
};
