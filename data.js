/* Built-in curriculum, cheat-sheets, interview bank, and sample lab datasets */

window.ACL_DATA = {
  fourWeekPlan: [
    {
      week: "WEEK 1",
      title: "Deploy Hub + C & UDS Core",
      desc: "Host this site on GitHub Pages. Publish your UDS_HIL_ECU_SIMULATOR writeup. Practice pointers, bitmasks & endianness in C daily.",
    },
    {
      week: "WEEK 2",
      title: "Protocols & Tooling Labs",
      desc: "Use can-utils + ICSim + Wireshark CAN/ISO-TP dissectors. Drill UDS flashing services (0x34/0x36/0x37) and NRC codes daily.",
    },
    {
      week: "WEEK 3",
      title: "TARA + AIS-189/190 Portfolio",
      desc: "Build a full sample TARA in the TARA Builder for a Telematics or Body Controller ECU mapped to ISO/SAE 21434 & AIS-189/190. Export Markdown.",
    },
    {
      week: "WEEK 4",
      title: "Fuzzer + Firmware + Outreach",
      desc: "Write a Python UDS fuzzer against your ECU simulator, document a binwalk/Ghidra lab note, then add the live site URL to your resume & cold emails.",
    },
  ],

  roadmap: [
    {
      id: "p1",
      tag: "Priority 1 · High ROI",
      title: "Embedded C & Memory Safety",
      desc: "Move C from beginner to confident reading and auditing ECU firmware code.",
      items: [
        { id: "c1", title: "Pointers, pointer arithmetic & const correctness", desc: "Explain char* vs uint8_t*, dangling pointers, and pass-by-reference in embedded drivers." },
        { id: "c2", title: "Bitwise operations, bitfields & endianness", desc: "Mask/set/clear bits, extract CAN signals, convert Big Endian (Motorola) vs Little Endian (Intel)." },
        { id: "c3", title: "Structs, volatile, static & stack vs heap", desc: "Why volatile matters for hardware registers and why dynamic malloc is avoided in ECUs." },
        { id: "c4", title: "Spot classic C security bugs", desc: "Buffer overflow (strcpy/memcpy without bounds), integer overflow, signed/unsigned mismatch." },
        { id: "c5", title: "Harden your own C SecurityAccess code", desc: "Replace XOR seed/key with constant-time compare + lockout state persisted across resets." },
      ],
    },
    {
      id: "p2",
      tag: "Priority 2 · Core Automotive",
      title: "Protocols, Diagnostics & Linux Tooling",
      desc: "Go beyond basic 4-service CAN to cover what Indian JDs actually test.",
      items: [
        { id: "p2_1", title: "CAN 2.0 vs CAN FD & Arbitration", desc: "Standard (11-bit) vs Extended (29-bit), recessive/dominant bits, bit stuffing, error frames." },
        { id: "p2_2", title: "ISO-TP (ISO 15765-2) multi-frame segmentation", desc: "Single Frame (0x0), First Frame (0x1), Consecutive Frame (0x2), Flow Control (0x3)." },
        { id: "p2_3", title: "UDS flashing & security services", desc: "0x2E WriteDID, 0x31 RoutineControl, 0x34 RequestDownload, 0x36 TransferData, 0x37 TransferExit." },
        { id: "p2_4", title: "DoIP (ISO 13400), LIN & Automotive Ethernet / SOME/IP", desc: "Know when OEMs use DoIP over TCP port 13400 vs CAN, and basic SOME/IP service discovery." },
        { id: "p2_5", title: "can-utils, ICSim & Wireshark dissectors", desc: "Practice candump, cansend, canplayer, cangen on vcan0; inspect ISO-TP & UDS in Wireshark." },
        { id: "p2_6", title: "Vector CANoe / CAPL concepts", desc: "Study free Vector e-learning basics so you can discuss CAPL test scripts and DBC files in interviews." },
      ],
    },
    {
      id: "p3",
      tag: "Priority 3 · Defense",
      title: "Cryptography, Secure Boot & AUTOSAR Security",
      desc: "Understand the real defenses that replace weak XOR seed/key schemes.",
      items: [
        { id: "cr1", title: "Symmetric vs Asymmetric crypto", desc: "AES-128/256 (CBC, GCM, CMAC), SHA-256, HMAC vs RSA/ECC/ECDSA — when each is used in ECUs." },
        { id: "cr2", title: "Secure Boot & Hardware Root of Trust", desc: "Immutable ROM bootloader → verifies signature of bootloader → verifies app firmware chain." },
        { id: "cr3", title: "HSM / SHE / ARM TrustZone concepts", desc: "Why keys must live in isolated secure storage instead of flash memory readable over JTAG." },
        { id: "cr4", title: "AUTOSAR SecOC (Secure Onboard Communication)", desc: "Authenticator = truncated CMAC over payload + Freshness Value to stop spoofing & replay attacks." },
        { id: "cr5", title: "Secure Flashing / Signed OTA & PKI", desc: "Code signing, anti-rollback counters, X.509 certificates, TLS 1.3 between TCU and backend." },
      ],
    },
    {
      id: "p4",
      tag: "Priority 4 · India Differentiator",
      title: "ISO/SAE 21434, UNECE R155/R156 & AIS-189/190",
      desc: "Small Indian consultancies live and breathe these exact compliance deliverables.",
      items: [
        { id: "st1", title: "ISO/SAE 21434 lifecycle & work products", desc: "Item Definition → TARA → CS Goals → CS Concept → Requirements → Verification → CS Case → PSIRT." },
        { id: "st2", title: "UNECE WP.29 R155 (CSMS) & R156 (SUMS)", desc: "Type-approval requirements for Cybersecurity Management & Software Update Management Systems." },
        { id: "st3", title: "India AIS-189 & AIS-190 alignment", desc: "Understand how Indian OEMs/EVs comply with CSMS (AIS-189) and SUMS (AIS-190) homologation." },
        { id: "st4", title: "Publish 1 complete sample TARA", desc: "Export a polished Markdown TARA from the TARA Builder tab and link it on GitHub / resume." },
      ],
    },
    {
      id: "p5",
      tag: "Priority 5 · Offensive Proof-of-Work",
      title: "Fuzzing, Firmware & Hardware Security",
      desc: "Stand out for vehicle pentesting labs (HackersEra, Defender Labs, ISECURION, CyMobility).",
      items: [
        { id: "of1", title: "Write a Python UDS fuzzer", desc: "Fuzz SIDs, sub-functions, DIDs, and lengths against UDS_HIL_ECU_SIMULATOR and log anomalies." },
        { id: "of2", title: "Static firmware triage basics", desc: "Practice file, strings, entropy check, binwalk, and viewing a sample ARM/ELF binary in Ghidra." },
        { id: "of3", title: "Hardware debug interfaces (conceptual)", desc: "UART root shells, JTAG/SWD dumping, SPI flash extraction, and debug-port disabling." },
        { id: "of4", title: "Android Automotive / IVI basics", desc: "adb basics, APK inspection, exported components, insecure local storage." },
      ],
    },
  ],

  defaultNotes: [
    {
      id: "n-seed-1",
      title: "can-utils Quick Commands (Linux / WSL)",
      topic: "UDS / CAN",
      url: "https://github.com/linux-can/can-utils",
      updated: "2026-12-28",
      body: `# Bring up virtual CAN interface
sudo modprobe vcan
sudo ip link add dev vcan0 type vcan
sudo ip link set up vcan0

# Monitor, send, replay, generate CAN traffic
candump vcan0
cansend vcan0 7E0#0210030000000000
cangen vcan0 -g 50 -I 123 -L 8
canplayer -I capture.log`,
    },
    {
      id: "n-seed-2",
      title: "Why XOR Seed/Key Fails (SecurityAccess Notes)",
      topic: "ISO 21434 / AIS",
      url: "https://github.com/WAZSAM/UDS_HIL_ECU_SIMULATOR",
      updated: "2026-12-28",
      body: `Finding from UDS_HIL_ECU_SIMULATOR:
- Lockout (NRC 0x37 requiredTimeDelayNotExpired) slows online brute-force attempts.
- Residual risk: a weak 2-byte XOR seed/key (e.g., key = seed ^ constant) can be recovered in 1–2 pairs if observed on CAN or extracted from firmware.
- Proper fix: cryptographic challenge-response (HMAC-SHA256 / AES-CMAC / ECDSA) with secret stored inside HSM + constant-time comparison + persistent attempt counter across ECU resets.`,
    },
    {
      id: "n-seed-3",
      title: "AIS-189 & AIS-190 Talking Points for Indian Interviews",
      topic: "ISO 21434 / AIS",
      url: "",
      updated: "2026-12-28",
      body: `- AIS-189 mirrors UNECE R155: Cybersecurity Management System (CSMS) across vehicle lifecycle (concept, dev, production, ops, decommissioning).
- AIS-190 mirrors UNECE R156: Software Update Management System (SUMS) ensuring secure, authentic, rollback-safe OTA updates.
- ISO/SAE 21434 provides the engineering process framework (TARA, cybersecurity goals, V&V, CS case) that helps demonstrate compliance.`,
    },
  ],

  cheatsheets: [
    {
      title: "UDS (ISO 14229) Essential Service IDs (SIDs) & NRCs",
      content: `Common Request SIDs (Positive Response = SID + 0x40):
  0x10  DiagnosticSessionControl   -> 0x50   (01 Default, 02 Programming, 03 Extended)
  0x11  ECUReset                   -> 0x51   (01 Hard, 02 KeyOffOn, 03 Soft)
  0x14  ClearDiagnosticInformation -> 0x54
  0x19  ReadDTCInformation         -> 0x59   (02 reportDTCByStatusMask)
  0x22  ReadDataByIdentifier       -> 0x62   (F190 VIN, F187 Part#, F195 SW Ver)
  0x27  SecurityAccess             -> 0x67   (Odd = RequestSeed, Even = SendKey)
  0x2E  WriteDataByIdentifier      -> 0x6E
  0x31  RoutineControl             -> 0x71   (01 Start, 02 Stop, 03 RequestResults)
  0x34  RequestDownload            -> 0x74   (Flashing start)
  0x36  TransferData               -> 0x76   (Flashing payload)
  0x37  RequestTransferExit        -> 0x77   (Flashing end)
  0x3E  TesterPresent              -> 0x7E   (Keep non-default session alive)

Negative Response Format: 7F <OriginalSID> <NRC>
  0x11  serviceNotSupported
  0x12  subFunctionNotSupported
  0x13  incorrectMessageLengthOrInvalidFormat
  0x22  conditionsNotCorrect
  0x24  requestSequenceError
  0x31  requestOutOfRange
  0x33  securityAccessDenied
  0x35  invalidKey
  0x36  exceededNumberOfAttempts
  0x37  requiredTimeDelayNotExpired
  0x78  requestCorrectlyReceived-ResponsePending
  0x7E  subFunctionNotSupportedInActiveSession
  0x7F  serviceNotSupportedInActiveSession`,
    },
    {
      title: "CAN 2.0 & ISO-TP (ISO 15765-2) Frame Anatomy",
      content: `CAN Arbitration:
  - Lower Arbitration ID = HIGHER bus priority (0 = dominant, 1 = recessive).
  - Standard ID: 11-bit (0x000–0x7FF). Extended ID: 29-bit (0x00000000–0x1FFFFFFF).
  - Classic CAN payload: 0–8 bytes. CAN FD payload: up to 64 bytes.

ISO-TP PCI First Nibble (Byte 0 upper 4 bits):
  0x0_  Single Frame (SF):      length = lower nibble (0–7 bytes)
  0x1_  First Frame (FF):       12-bit total length = ((b0 & 0x0F) << 8) | b1
  0x2_  Consecutive Frame (CF): sequence number = lower nibble (0x0–0xF wrapping)
  0x3_  Flow Control (FC):      0=CTS (ContinueToSend), 1=Wait, 2=Overflow`,
    },
    {
      title: "ISO/SAE 21434 TARA Flow & Attack Potential Factors",
      content: `1. Asset Identification (data, SW, interfaces, HW) + Cybersecurity Properties (C, I, A)
2. Damage Scenarios + Impact Rating: Negligible (1) | Moderate (2) | Major (3) | Severe (4)
3. Threat Scenarios + Attack Paths (e.g., OBD-II -> UDS 0x27 -> brute-force)
4. Attack Feasibility Rating (Attack Potential factors):
   - Elapsed Time
   - Specialist Expertise
   - Knowledge of Item / Component
   - Window of Opportunity
   - Equipment
5. Risk Determination (Impact x Feasibility -> Risk 1..5)
6. Risk Treatment Decision: Reduce | Avoid | Share | Retain
7. Cybersecurity Goals -> Cybersecurity Claims / Requirements`,
    },
    {
      title: "AUTOSAR SecOC & Secure Boot Cheat-Sheet",
      content: `Secure Boot (Chain of Trust):
  Immutable Boot ROM -> verifies signature of Flash Bootloader (FBL)
                     -> verifies signature of Application SW & Calibration
  Uses asymmetric signature (ECDSA/RSA) verified with public key in OTP/HSM.

SecOC (Secure Onboard Communication):
  Frame = [Authentic Payload] + [Freshness Value (truncated)] + [MAC (truncated CMAC)]
  - MAC protects integrity & authenticity (stops spoofing).
  - Freshness Value (counter/timestamp) stops replay attacks.
  - Keys live inside HSM / SHE, never in plain application flash.`,
    },
  ],

  canSamples: [
    { label: "UDS Ext Session", frame: "7E0#0210030000000000" },
    { label: "UDS Seed Response", frame: "7E8#046701A1B2000000" },
    { label: "NRC 0x37 Lockout", frame: "7E8#037F273700000000" },
    { label: "ISO-TP First Frame (VIN)", frame: "7E8#101462F19057415A" },
    { label: "Vehicle Speed Example", frame: "244#0000177000000000" },
    { label: "Extended 29-bit OBD", frame: "18DAF110#03410D3C00000000" },
  ],

  defaultTara: [
    {
      id: "T-01",
      asset: "UDS SecurityAccess (0x27)",
      property: "Authorization",
      damage: "Unauthorized ECU unlocking allows security-gated writes or firmware reflashing.",
      threat: "Attacker connects to OBD-II, sends 27 01, brute-forces weak 2-byte XOR key via 27 02.",
      impact: 4,
      feasibility: 3,
      treatment: "Reduce",
      ref: "ISO 21434 / AIS-189",
      goal: "Replace XOR seed/key with HMAC-SHA256 or ECDSA challenge-response and enforce NRC 0x37 exponential lockout.",
    },
    {
      id: "T-02",
      asset: "In-Vehicle CAN Bus",
      property: "Integrity",
      damage: "Spoofed brake/speed/cluster frames mislead driver or affect vehicle control.",
      threat: "Compromised node or physical tap injects high-priority (low ID) forged CAN frames.",
      impact: 4,
      feasibility: 2,
      treatment: "Reduce",
      ref: "ISO 21434 / SecOC",
      goal: "Deploy AUTOSAR SecOC (AES-CMAC + Freshness Value) on safety-relevant signals and gateway filtering.",
    },
    {
      id: "T-03",
      asset: "OTA Update Package",
      property: "Authenticity",
      damage: "Malicious or downgraded firmware installed across fleet (supply-chain/rollback risk).",
      threat: "MITM or compromised update server delivers unsigned or older vulnerable firmware image.",
      impact: 4,
      feasibility: 2,
      treatment: "Reduce",
      ref: "UNECE R156 / AIS-190",
      goal: "Enforce cryptographic code signing (ECDSA), TLS 1.3 transport, Secure Boot verification, and anti-rollback counters.",
    },
    {
      id: "T-04",
      asset: "ECU Diagnostic Flash / DIDs",
      property: "Confidentiality",
      damage: "Exposure of VIN, calibration parameters, or proprietary logic enables targeted attacks.",
      threat: "Unauthenticated diagnostic scanning enumerates readable DIDs (0x22) and routines (0x31).",
      impact: 2,
      feasibility: 4,
      treatment: "Reduce",
      ref: "ISO 21434 Cl. 15",
      goal: "Gate sensitive DIDs and routines behind Extended/Programming session and SecurityAccess.",
    },
  ],

  quizBank: [
    {
      topic: "UDS / CAN",
      q: "In UDS (ISO 14229), what is the positive response SID for a request with SID 0x27 (SecurityAccess)?",
      options: ["0x27", "0x67", "0x7F", "0xA7"],
      ans: 1,
      exp: "Positive responses always equal Request SID + 0x40. 0x27 + 0x40 = 0x67.",
    },
    {
      topic: "UDS / CAN",
      q: "Which Negative Response Code (NRC) tells the tester that the ECU lockout timer has NOT expired yet?",
      options: ["0x33 securityAccessDenied", "0x35 invalidKey", "0x36 exceededNumberOfAttempts", "0x37 requiredTimeDelayNotExpired"],
      ans: 3,
      exp: "NRC 0x37 means requiredTimeDelayNotExpired — returned while the ECU stays locked after too many failed key attempts (0x36).",
    },
    {
      topic: "UDS / CAN",
      q: "On a CAN bus, if Node A transmits ID 0x100 and Node B transmits ID 0x200 at the exact same instant, which wins arbitration?",
      options: ["Node B (0x200)", "Node A (0x100)", "Both collide and drop", "Random backoff"],
      ans: 1,
      exp: "Lower CAN ID wins arbitration because 0 is dominant and 1 is recessive. 0x100 puts a dominant 0 on the bus earlier than 0x200.",
    },
    {
      topic: "UDS / CAN",
      q: "What does ISO-TP PCI byte 0x10 0x14 represent in a CAN payload?",
      options: ["Single Frame of 16 bytes", "First Frame with total length 0x014 (20 bytes)", "Consecutive Frame #4", "Flow Control Wait"],
      ans: 1,
      exp: "Upper nibble 0x1 signals First Frame (FF). The remaining 12 bits (0x014) give the total multi-frame message length: 20 bytes.",
    },
    {
      topic: "UDS / CAN",
      q: "What does a response frame `7F 2E 33` mean?",
      options: ["WriteDID succeeded", "WriteDID rejected: securityAccessDenied", "ReadDID rejected: invalidKey", "RoutineControl unsupported"],
      ans: 1,
      exp: "0x7F = negative response, 0x2E = WriteDataByIdentifier, 0x33 = securityAccessDenied (ECU needs SecurityAccess unlock first).",
    },
    {
      topic: "UDS / CAN",
      q: "Which UDS service is used periodically to keep a non-default diagnostic session from timing out?",
      options: ["0x10 DiagnosticSessionControl", "0x11 ECUReset", "0x3E TesterPresent", "0x19 ReadDTCInformation"],
      ans: 2,
      exp: "TesterPresent (0x3E, often 0x3E 0x80 with suppressPosRspMsgIndicationBit) resets the S3Server session timeout.",
    },
    {
      topic: "UDS / CAN",
      q: "Which protocol carries UDS diagnostics over Automotive Ethernet (commonly TCP port 13400)?",
      options: ["LIN", "DoIP (ISO 13400)", "FlexRay", "J1939"],
      ans: 1,
      exp: "Diagnostics over Internet Protocol (DoIP, ISO 13400) encapsulates UDS messages over Ethernet/TCP port 13400 (and TLS for secure DoIP).",
    },
    {
      topic: "UDS / CAN",
      q: "Which sequence of UDS services represents a typical firmware flashing transfer?",
      options: ["0x19 → 0x14 → 0x22", "0x34 → 0x36 → 0x37", "0x27 → 0x3E → 0x10", "0x22 → 0x2E → 0x11"],
      ans: 1,
      exp: "0x34 RequestDownload starts the transfer, 0x36 TransferData sends blocks, and 0x37 RequestTransferExit completes it.",
    },
    {
      topic: "ISO 21434 / AIS",
      q: "Which Indian Automotive Industry Standards mirror UNECE R155 (CSMS) and R156 (SUMS)?",
      options: ["AIS-140 & AIS-156", "AIS-189 & AIS-190", "AIS-004 & AIS-038", "ISO 9001 & ISO 27001"],
      ans: 1,
      exp: "AIS-189 covers Cybersecurity Management Systems (CSMS, mirroring R155) and AIS-190 covers Software Update Management Systems (SUMS, mirroring R156).",
    },
    {
      topic: "ISO 21434 / AIS",
      q: "In ISO/SAE 21434 TARA, what two ratings are combined to compute the Risk value?",
      options: ["Likelihood and Cost", "Impact Rating and Attack Feasibility Rating", "Severity and Controllability", "ASIL and Exposure"],
      ans: 1,
      exp: "TARA multiplies/maps Damage Scenario Impact Rating with Attack Path Feasibility Rating to derive Risk (1 to 5). Severity/Exposure/Controllability belong to ISO 26262 safety.",
    },
    {
      topic: "ISO 21434 / AIS",
      q: "Which four risk treatment decisions exist in ISO/SAE 21434?",
      options: ["Fix, Ignore, Defer, Accept", "Reduce, Avoid, Share, Retain", "Block, Detect, Respond, Recover", "Encrypt, Sign, Hash, Tokenize"],
      ans: 1,
      exp: "ISO/SAE 21434 defines four risk treatment decisions: Reduce (mitigate), Avoid (remove feature/source), Share (contract/insurance), and Retain (accept residual risk).",
    },
    {
      topic: "ISO 21434 / AIS",
      q: "Why does adding exponential lockout (NRC 0x37) NOT completely eliminate risk for a weak XOR seed/key?",
      options: ["Lockout disables CAN completely", "It only slows online guessing; weak math remains a residual risk if algorithm/pairs are exposed", "NRC 0x37 leaks the key", "XOR is FIPS-approved"],
      ans: 1,
      exp: "Lockout mitigates brute-force speed, but a trivial XOR scheme allows key derivation from captured pairs or reverse engineering — leaving residual risk.",
    },
    {
      topic: "ISO 21434 / AIS",
      q: "What is the role of a PSIRT in automotive cybersecurity?",
      options: ["Writing AUTOSAR drivers", "Managing product vulnerability reports, triage, advisories, and coordinated fixes post-production", "Manufacturing PCBs", "Running factory end-of-line tests"],
      ans: 1,
      exp: "Product Security Incident Response Team (PSIRT) handles post-SOP vulnerability monitoring, triage, coordination, and remediation under CSMS.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "In AUTOSAR SecOC, what is the purpose of the Freshness Value alongside the MAC?",
      options: ["Compress the CAN payload", "Prevent replay attacks of previously valid authenticated messages", "Increase baud rate", "Replace arbitration IDs"],
      ans: 1,
      exp: "A MAC alone stops forgery, but an attacker can still replay an old valid message. Including a Freshness Value (counter/timestamp) rejects stale replays.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "What verifies the application firmware signature during Secure Boot?",
      options: ["The user's OBD-II dongle", "An immutable Root of Trust / trusted bootloader using a stored public key", "The infotainment browser", "Plaintext CRC-16"],
      ans: 1,
      exp: "A CRC only detects accidental corruption. Secure Boot uses an immutable Root of Trust (ROM/HSM) to verify a cryptographic signature with a trusted public key.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "Why should secret symmetric keys or private signing keys NOT be stored in regular ECU application flash?",
      options: ["Flash is too slow", "They can be dumped via debug interfaces (JTAG/SWD) or firmware vulnerabilities", "Flash loses data on power-off", "Compilers block keys"],
      ans: 1,
      exp: "Secrets belong inside an HSM/SHE or secure enclave with hardware access isolation, not readable general-purpose flash.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "Which pair correctly distinguishes symmetric vs asymmetric cryptography in vehicles?",
      options: ["AES-CMAC (symmetric) vs ECDSA (asymmetric)", "SHA-256 (symmetric) vs Base64 (asymmetric)", "XOR (asymmetric) vs CRC32 (symmetric)", "TLS (symmetric) vs CAN (asymmetric)"],
      ans: 0,
      exp: "AES/AES-CMAC uses a shared secret key (fast for SecOC); ECDSA uses a private/public key pair (ideal for firmware signing & Secure Boot).",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "Which property does a CRC (Cyclic Redundancy Check) NOT provide?",
      options: ["Accidental bit-error detection", "Cryptographic authenticity against an intentional attacker", "Fast hardware calculation", "Frame integrity against noise"],
      ans: 1,
      exp: "Anyone can recompute a valid CRC over forged data. Intentional tampering requires a MAC or digital signature.",
    },
    {
      topic: "Embedded C",
      q: "Why is the `volatile` keyword important for memory-mapped hardware registers in Embedded C?",
      options: ["It encrypts the variable", "It prevents the compiler from optimizing away or caching reads/writes that hardware can change", "It moves the variable to heap", "It makes operations atomic"],
      ans: 1,
      exp: "`volatile` tells the compiler the value may change outside normal program flow (e.g., peripheral registers or ISRs), forcing actual memory access.",
    },
    {
      topic: "Embedded C",
      q: "Which C function call poses an obvious buffer overflow risk when handling untrusted UDS payload bytes?",
      options: ["memcpy(dst, src, min(len, sizeof(dst)))", "strcpy(dst, untrusted_input)", "snprintf(dst, sizeof(dst), \"%s\", s)", "memcmp(a, b, len)"],
      ans: 1,
      exp: "`strcpy` performs no bounds check and copies until a null byte, overflowing `dst` if `untrusted_input` is longer than `dst`.",
    },
    {
      topic: "Embedded C",
      q: "Why should SecurityAccess key comparison in C avoid returning early on the first mismatched byte?",
      options: ["Early return corrupts CAN framing", "Timing side-channels can leak how many leading bytes matched", "Compilers reject early return", "It breaks NRC 0x11"],
      ans: 1,
      exp: "Constant-time comparison prevents attackers from measuring response-time differences to guess keys byte by byte.",
    },
    {
      topic: "Pentesting / Hardware",
      q: "Which command-line tool is commonly used first to scan firmware binaries for embedded filesystems and compressed blobs?",
      options: ["nmap", "binwalk", "ping", "ipconfig"],
      ans: 1,
      exp: "`binwalk` detects magic signatures of embedded bootloaders, kernels, SquashFS/JFFS2 filesystems, and archives inside firmware images.",
    },
    {
      topic: "Pentesting / Hardware",
      q: "Which hardware interface on an ECU PCB most commonly exposes an interactive Linux/bootloader serial console if left enabled?",
      options: ["UART", "Ethernet PHY", "LED anode", "CAN_H alone"],
      ans: 0,
      exp: "Exposed UART TX/RX/GND test pads often expose boot logs and sometimes U-Boot or root shells on production/dev boards.",
    },
    {
      topic: "Pentesting / Hardware",
      q: "When fuzzing a UDS ECU simulator, what is the smartest way to detect potential bugs?",
      options: ["Check only HTTP 200 codes", "Log crashes, timeouts/no responses, unexpected positive responses while locked, and abnormal NRC sequences", "Send only valid 10 01 frames", "Disconnect vcan0"],
      ans: 1,
      exp: "Effective UDS fuzzing monitors crashes, resets, hang/timeouts, state bypasses (locked -> accepted), and malformed NRC handling.",
    },
    // Expanded bank: CAN FD, LIN, Ethernet, File Formats, AUTOSAR, dSPACE, Embedded C++
    {
      topic: "UDS / CAN",
      q: "What is the maximum payload size of a single CAN FD frame, and what bit switches to the faster data rate?",
      options: ["16 bytes, RTR bit", "64 bytes, BRS (Bit Rate Switch) bit", "32 bytes, IDE bit", "1500 bytes, ACK bit"],
      ans: 1,
      exp: "CAN FD carries up to 64 bytes per frame and uses the BRS bit to accelerate the data phase while keeping arbitration classic-speed.",
    },
    {
      topic: "UDS / CAN",
      q: "In CAN FD, how many data bytes does DLC = 12 (0xC) represent?",
      options: ["12 bytes", "16 bytes", "24 bytes", "64 bytes"],
      ans: 2,
      exp: "CAN FD DLC mapping above 8 is non-linear: 9→12, 10→16, 11→20, 12→24, 13→32, 14→48, 15→64 bytes.",
    },
    {
      topic: "UDS / CAN",
      q: "Which statement accurately describes the LIN bus?",
      options: ["Dual-channel 10 Mbps fiber optic", "Low-cost single-wire (~20 kbps), 1 Master / multiple Slaves, UART-based", "Multi-master CSMA/CD Ethernet", "Requires TLS 1.3 natively"],
      ans: 1,
      exp: "LIN is a 12V single-wire master-slave sub-bus (up to 20 kbps) used for comfort electronics like windows, mirrors, and wipers.",
    },
    {
      topic: "UDS / CAN",
      q: "What TCP port does unencrypted DoIP (ISO 13400) typically use for vehicle diagnostics over Ethernet?",
      options: ["80", "443", "13400", "30490"],
      ans: 2,
      exp: "DoIP uses TCP/UDP port 13400 (and 3496 for DoIP over TLS). Port 30490 is commonly used by SOME/IP Service Discovery.",
    },
    {
      topic: "UDS / CAN",
      q: "In Automotive Ethernet, what is SOME/IP used for?",
      options: ["Charging the EV battery", "Service-oriented RPC communication & publish/subscribe between ECUs", "Replacing CAN arbitration resistors", "Flashing raw JTAG pins"],
      ans: 1,
      exp: "SOME/IP (Scalable service-Oriented MiddlewarE over IP) lets SDV/Adaptive AUTOSAR ECUs discover and call services over Ethernet.",
    },
    {
      topic: "Formats & Tooling",
      q: "Which file format defines CAN message IDs, signal start bits, lengths, endianness, factors, and units?",
      options: [".dbc", ".pdf", ".wav", ".csv"],
      ans: 0,
      exp: "A `.dbc` (Database CAN) file maps raw CAN hex payloads to human-readable physical signals used in CANoe, Wireshark, and `cantools`.",
    },
    {
      topic: "Formats & Tooling",
      q: "What is the main difference between `.hex` / `.s19` and a raw `.bin` firmware file?",
      options: ["`.hex`/`.s19` store ASCII records with target memory addresses and checksums; `.bin` is raw contiguous bytes", "`.bin` only works on Windows", "`.hex` is encrypted by default", "There is no difference"],
      ans: 0,
      exp: "Intel HEX (`.hex`) and Motorola S-Record (`.s19`) wrap bytes in ASCII lines containing start addresses and checksums for flash loaders.",
    },
    {
      topic: "Formats & Tooling",
      q: "Which pair of diagnostic file formats describes UDS services, DIDs, DTCs, and NRCs for testers?",
      options: [".jpg / .png", ".odx / .pdx (and .cdd)", ".mp4 / .mf4", ".ldf / .c"],
      ans: 1,
      exp: "`.odx` (XML diagnostic data), `.pdx` (packaged ODX archive), and Vector `.cdd` describe an ECU's UDS diagnostic interface.",
    },
    {
      topic: "Formats & Tooling",
      q: "What is the difference between SIL and HIL in the automotive V-model?",
      options: ["SIL runs compiled code on a PC without ECU hardware; HIL connects the real ECU hardware to a real-time rig", "HIL has no hardware", "SIL only tests paint color", "They are identical"],
      ans: 0,
      exp: "SIL (Software-in-the-Loop, e.g., dSPACE VEOS) tests virtual ECU code on a PC; HIL (e.g., dSPACE SCALEXIO) tests the physical ECU wired to simulated sensors/buses.",
    },
    {
      topic: "Formats & Tooling",
      q: "In the dSPACE ecosystem, which tool is commonly used for Python-based automated test execution?",
      options: ["AutomationDesk", "Photoshop", "Wireshark", "TargetLink"],
      ans: 0,
      exp: "dSPACE AutomationDesk automates SIL/HIL regression tests in Python; ControlDesk handles interactive signal monitoring/logging (`.mf4`).",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "In Classic AUTOSAR, which module routes crypto requests from CSM to either software crypto or an HSM driver?",
      options: ["CanIf", "CryIf (Crypto Interface)", "Dem", "RTE"],
      ans: 1,
      exp: "The Classic AUTOSAR crypto path is Application/SecOC/Dcm → **CSM** → **CryIf** → **Crypto Driver (SW or HSM)**.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "What is the role of AUTOSAR IdsM (Intrusion Detection System Manager)?",
      options: ["Control windshield wipers", "Collect and filter security events (SEv) on ECUs to forward alerts toward a VSOC", "Replace the bootloader", "Generate `.dbc` files"],
      ans: 1,
      exp: "IdsM collects security events (failed SecurityAccess, bad SecOC MACs) and sends qualified alerts (QSEv) to an IdsR / VSOC for R155 monitoring.",
    },
    {
      topic: "Crypto / AUTOSAR",
      q: "Which statement correctly contrasts Classic AUTOSAR vs Adaptive AUTOSAR?",
      options: ["Classic uses C++ on Linux; Adaptive uses C on bare metal", "Classic targets static real-time MCUs in C; Adaptive targets POSIX SoCs (Linux/QNX) in C++ with dynamic services", "Adaptive has no cybersecurity features", "Both require Python"],
      ans: 1,
      exp: "Classic runs statically on RTOS/MCUs in C (hard real-time); Adaptive runs dynamically on POSIX OSes in C++ for SDV central compute/ADAS.",
    },
    {
      topic: "Embedded C",
      q: "Why do many safety-critical Embedded C++ automotive builds disable exceptions and RTTI (`-fno-exceptions -fno-rtti`)?",
      options: ["C++ lacks integers", "To preserve deterministic execution time, smaller ROM footprint, and predictable memory usage", "Because CAN doesn't allow classes", "To enable buffer overflows"],
      ans: 1,
      exp: "Exceptions and RTTI add binary overhead and non-deterministic unwind paths, so real-time ECU projects often rely on return codes/`enum class` instead.",
    },
    {
      topic: "Embedded C",
      q: "In Modern Embedded C++, why is `std::array<uint8_t, 8>` preferred over a raw C array?",
      options: ["It allocates on the heap", "It carries fixed size safely with zero heap overhead and prevents silent pointer decay", "It encrypts CAN payloads automatically", "It disables bounds warnings"],
      ans: 1,
      exp: "`std::array` has zero runtime memory overhead, stays on the stack/Flash, and exposes `.size()` cleanly without decaying to a raw pointer.",
    },
    {
      topic: "Pentesting / Hardware",
      q: "Which hardware debug interface allows full Flash/key extraction if readout protection (RDP) is NOT locked down?",
      options: ["JTAG / SWD", "HDMI", "USB audio", "CAN termination resistor"],
      ans: 0,
      exp: "Leaving JTAG or SWD unlocked on production MCUs allows attackers to halt the CPU, dump Flash, and extract secrets.",
    },
    {
      topic: "Pentesting / Hardware",
      q: "In Python, which library parses `.dbc` files to encode and decode CAN signals by name?",
      options: ["cantools", "matplotlib", "flask", "pillow"],
      ans: 0,
      exp: "`cantools` parses `.dbc`/`.arxml` databases and pairs cleanly with `python-can` to decode live `candump`/SocketCAN frames.",
    },
  ],
};
