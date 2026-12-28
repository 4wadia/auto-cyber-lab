/* Detailed Engineering Library, Books, Protocols, Formats & Spot-the-Bug Labs */

window.ACL_LIBRARY = {
  guides: [
    {
      id: "c-embedded",
      category: "Programming",
      title: "C & Embedded C (Zero to ECU-Ready)",
      level: "Core · Must Master",
      summary: "Memory layout, pointers, volatile, bitwise math, endianness, ISR safety, and the exact C security bugs interviewers test.",
      sections: [
        {
          heading: "1. Memory Layout of an Embedded ECU",
          text: "On microcontrollers (ARM Cortex-M, TriCore AURIX), code and constants live in **Flash (non-volatile)**, while variables live in **SRAM (volatile)**. Dynamic allocation (`malloc`/`free`) is usually avoided in automotive firmware because heap fragmentation can cause unpredictable crashes during safety-critical operation.",
          code: `// Typical placement in Embedded C
const uint8_t FW_VERSION[4] = {1, 4, 2, 0}; // Flash (.rodata)
static uint32_t tx_count = 0;              // SRAM (.bss / .data)
// Local variables live on the stack (bounded size!)`,
        },
        {
          heading: "2. Pointers, Bitwise Ops & Endianness",
          text: "Protocols pack multiple signals into single bytes. You must comfortably set, clear, toggle, and extract bits — and know whether a bus sends **Big Endian (Motorola, MSB first)** or **Little Endian (Intel, LSB first)**.",
          code: `uint8_t flags = 0x00;
flags |=  (1U << 3);         // Set bit 3
flags &= ~(1U << 3);         // Clear bit 3
flags ^=  (1U << 2);         // Toggle bit 2
uint8_t bit3 = (flags >> 3) & 1U;

// Big-endian 16-bit decode from CAN bytes [b0, b1]
uint16_t raw_be = ((uint16_t)b[0] << 8) | b[1];
// Little-endian 16-bit decode
uint16_t raw_le = ((uint16_t)b[1] << 8) | b[0];`,
        },
        {
          heading: "3. volatile, const & static",
          text: "- **volatile**: tells the compiler a variable can change unexpectedly (hardware registers, ISR flags, DMA buffers), so never cache it in a CPU register.\n- **const**: marks data read-only (stored in Flash on MCUs, prevents accidental writes).\n- **static**: inside a file limits visibility to that `.c` file (encapsulation); inside a function keeps state across calls.",
          code: `#define CAN_STATUS_REG (*(volatile uint32_t *)0x40006400U)
volatile uint8_t g_rx_ready = 0; // Set inside ISR, polled in main loop`,
        },
        {
          heading: "4. Top Security Bugs in Automotive C",
          text: "Interviewers frequently hand you a 10-line UDS handler and ask what is wrong. Always check: (1) missing payload length check before indexing `buf[i]`, (2) unbounded `strcpy`/`sprintf`/`memcpy`, (3) signed/unsigned integer underflow/overflow on length fields, (4) timing side-channels in `memcmp` on keys/MACs, and (5) forgetting to persist SecurityAccess lockout counters across resets.",
          code: `// SAFE length-checked copy + constant-time compare
if (req_len != 4U) return NRC_INCORRECT_LENGTH; // 0x13
uint8_t diff = 0;
for (size_t i = 0; i < 4U; i++) {
  diff |= (uint8_t)(sent_key[i] ^ expected_key[i]);
}
return (diff == 0U) ? OK : NRC_INVALID_KEY;`,
        },
      ],
      questions: [
        "What is the difference between `const int *p` and `int * const p`?",
        "Why is `volatile` required for a flag shared between an ISR and `main()`?",
        "How do you prevent integer overflow when computing `offset + len <= buf_size`?",
      ],
    },
    {
      id: "embedded-cpp",
      category: "Programming",
      title: "Embedded C++ (Modern & Adaptive AUTOSAR)",
      level: "Important · SDV Growth",
      summary: "Why modern ECUs and Adaptive AUTOSAR adopt C++14/17 — RAII, constexpr, std::array, references, and embedded restrictions.",
      sections: [
        {
          heading: "1. Where C++ Is Used in Vehicles",
          text: "Classic deeply-embedded ECUs (brakes, powertrain, body) are mostly **Embedded C**. High-performance compute platforms — **Adaptive AUTOSAR, ADAS, infotainment (IVI), telematics, and simulators/tools** — heavily use **Modern C++ (C++14/17/20)**.",
        },
        {
          heading: "2. Safer Alternatives to C Patterns",
          text: "- Use **references (`T&` / `const T&`)** when null is invalid.\n- Use **`std::array<uint8_t, 8>`** instead of raw decaying C arrays so size is preserved.\n- Use **`enum class`** for strongly typed UDS SIDs / NRCs (prevents accidental int mixing).\n- Use **`constexpr`** to compute lookup tables at compile time in Flash instead of SRAM.\n- Use **RAII** (constructors/destructors) so sockets, mutexes, and CAN handles always clean up safely.",
          code: `enum class UdsNrc : uint8_t {
  InvalidKey = 0x35,
  ExceededAttempts = 0x36,
  TimeDelayNotExpired = 0x37
};

constexpr uint8_t positiveSid(uint8_t req) { return static_cast<uint8_t>(req + 0x40U); }`,
        },
        {
          heading: "3. Features Often Disabled on MCUs",
          text: "In constrained real-time automotive builds, teams commonly compile with `-fno-exceptions -fno-rtti` and ban `new`/`delete` after startup (to guarantee deterministic timing and small binary size).",
        },
      ],
      questions: [
        "Why do many embedded teams disable exceptions and RTTI?",
        "What is RAII and how does it prevent resource leaks?",
        "How does `std::array` differ from `std::vector` in memory allocation?",
      ],
    },
    {
      id: "python-auto",
      category: "Programming",
      title: "Python for Automotive Testing & Security",
      level: "Core · Your Strength",
      summary: "Essential libraries (`python-can`, `isotp`, `udsoncan`, `scapy`, `pytest`, `struct`) for ECU testing, fuzzing, and log analysis.",
      sections: [
        {
          heading: "1. Core Automotive Python Stack",
          text: "- **`python-can`**: send/receive CAN & CAN FD frames over SocketCAN (`vcan0`/`can0`), Vector, PCAN, Kvaser.\n- **`can-isotp`**: handles multi-frame ISO 15765-2 segmentation over CAN.\n- **`udsoncan`**: full ISO 14229 client (`DiagnosticSessionControl`, `SecurityAccess`, `ReadDID`, flashing).\n- **`cantools`**: load `.dbc` files, encode/decode real signals in 2 lines.\n- **`scapy`**: craft Ethernet, VLAN, DoIP, and SOME/IP packets.\n- **`pytest`**: automated negative/positive security validation suites (like your 12-test simulator!).",
        },
        {
          heading: "2. Binary Packing & Minimal UDS Fuzzer Pattern",
          text: "Security testers use `struct.pack` / `struct.unpack` to build frames accurately and fuzz SIDs, sub-functions, and lengths against a bench ECU or simulator.",
          code: `import can, struct

bus = can.interface.Bus(channel="vcan0", interface="socketcan")

# Pack a UDS 27 02 key frame (big-endian 2-byte key)
key = 0x1234
payload = struct.pack(">BBBH", 0x04, 0x27, 0x02, key).ljust(8, b"\\x00")
msg = can.Message(arbitration_id=0x7E0, data=payload, is_extended_id=False)
bus.send(msg)`,
        },
        {
          heading: "3. What a Good Fuzzing Report Logs",
          text: "Always record: exact TX frame + prior session/security state, RX response or timeout, whether the ECU reset (check `0x10 01` or heartbeat), and unexpected positive responses while locked (authentication bypass!).",
        },
      ],
      questions: [
        "How do you decode a 16-bit big-endian signal in Python?",
        "Difference between `python-can`, `can-isotp`, and `udsoncan`?",
        "How would you design a basic stateful UDS fuzzer in Python?",
      ],
    },
    {
      id: "protocols-all",
      category: "Protocols",
      title: "CAN, CAN FD, LIN, FlexRay & Automotive Ethernet",
      level: "Core · Interviews",
      summary: "Side-by-side comparison of every major in-vehicle network — speeds, wiring, topology, typical ECUs, and security risks.",
      sections: [
        {
          heading: "1. Complete In-Vehicle Bus Comparison",
          table: {
            headers: ["Protocol", "Speed", "Payload", "Wiring / Topology", "Typical Use", "Key Security Angle"],
            rows: [
              ["CAN 2.0A/B", "Up to 1 Mbps", "0–8 bytes", "2-wire twisted pair, multi-master", "Powertrain, chassis, body, diagnostics", "No built-in auth/encryption; spoofing, replay, DoS via low ID"],
              ["CAN FD", "Up to 5–8 Mbps (data phase)", "0–64 bytes", "2-wire twisted pair, backward-compatible", "ADAS, EV BMS, Secure Gateways", "Enough room for SecOC MAC + Freshness Value without extra frames"],
              ["LIN", "Up to 20 kbps", "1–8 bytes", "1-wire (12V), 1 master / N slaves", "Windows, wipers, mirrors, seat motors", "No auth; physical tap or rogue master injection"],
              ["FlexRay", "Up to 10 Mbps", "Up to 254 bytes", "Dual-channel twisted pair, time-triggered", "Legacy chassis / steer-by-wire", "Mostly replaced by Automotive Ethernet in new architectures"],
              ["Auto Ethernet", "100M / 1G / 10GBASE-T1", "Up to 1500B (UDP/TCP)", "Single twisted pair, switched star", "Central compute, cameras, DoIP, SOME/IP, OTA", "VLAN hopping, open TCP ports, TLS/MACsec misconfig, SOME/IP spoofing"],
            ],
          },
        },
        {
          heading: "2. CAN FD Key Differences (Very Common Question!)",
          text: "CAN FD (Flexible Data-Rate) speeds up ONLY the **data phase** (using the **BRS — Bit Rate Switch** bit) while keeping arbitration compatible with classic CAN. Payload jumps from 8 bytes to **64 bytes** via non-linear DLC mapping:\n\n`DLC 0–8 → 0–8 bytes | 9 → 12 | 10 → 16 | 11 → 20 | 12 → 24 | 13 → 32 | 14 → 48 | 15 → 64 bytes`.\n\n**Security win:** Classic CAN struggles to fit an encrypted/authenticated message + MAC in 8 bytes. CAN FD fits full **AUTOSAR SecOC** tags easily.",
        },
        {
          heading: "3. LIN Protocol Basics",
          text: "LIN (Local Interconnect Network) is a low-cost **single-wire UART** sub-bus for non-safety body comfort features. One **Master** sends headers according to a fixed **schedule table**: `Break (13+ dominant bits) → Sync (0x55) → Protected ID (6-bit ID + 2 parity bits)`. The target **Slave** responds with 1–8 data bytes + checksum.",
        },
        {
          heading: "4. Automotive Ethernet, DoIP & SOME/IP",
          text: "Modern **Software-Defined Vehicles (SDVs)** use a zonal architecture connected by **Automotive Ethernet (100BASE-T1 / 1000BASE-T1)**. Key protocols to know:\n- **DoIP (ISO 13400)**: carries UDS diagnostics over IP/TCP port **13400** (TLS on **3496** for secure DoIP).\n- **SOME/IP**: service-oriented RPC middleware (publish/subscribe, Service Discovery over UDP **30490**) between ECUs.\n- **gPTP (802.1AS)**: sub-microsecond time sync for ADAS sensors.\n- **MACsec (802.1AE) / TLS / IPsec**: link-layer and transport-layer encryption & authentication.",
        },
      ],
      questions: [
        "Explain how BRS works in CAN FD and list the DLC mapping for 12, 13, 14, 15.",
        "Why doesn't LIN need arbitration like CAN?",
        "What port does DoIP use, and how is it secured?",
      ],
    },
    {
      id: "file-formats",
      category: "Formats & Tooling",
      title: "All Automotive File Formats Cheat-Sheet",
      level: "Job Essential",
      summary: "Every file extension you will see in automotive engineering and cybersecurity: .dbc, .arxml, .odx/.cdd, .blf/.asc/.mf4, .hex/.s19, .elf/.bin.",
      sections: [
        {
          heading: "1. Format Reference Table",
          table: {
            headers: ["Extension", "Full Name / Purpose", "Human-Readable?", "Where You See It"],
            rows: [
              [".dbc", "Vector CAN Database (messages, signals, bit positions, factor/offset, units)", "Yes (plain text)", "Decoding CAN traffic in CANoe, Wireshark, cantools"],
              [".ldf", "LIN Description File (master schedule, frame IDs, slave signals)", "Yes (plain text)", "LIN bus simulation & decoding"],
              [".arxml", "AUTOSAR XML (SWC, RTE, BSW, SecOC, Crypto stack, ECU configs)", "Yes (XML)", "DaVinci Configurator, EB tresos, ISOLAR"],
              [".cdd / .odx / .pdx", "CANdela / Open Diagnostic Data Exchange (UDS services, DIDs, DTCs, NRCs)", "ODX=XML; PDX=ZIP", "Diagnostic testers, SecurityAccess docs, pentest scoping"],
              [".asc / .blf", "Vector ASCII / Binary Logging Format (timestamped CAN/LIN/Eth traces)", "ASC=Yes; BLF=Bin", "Replaying vehicle captures & incident analysis"],
              [".mf4 / .mdf", "ASAM Measurement Data Format v4 (high-speed multi-bus + sensor logs)", "Binary", "dSPACE, ETAS, ADAS/HIL validation logs"],
              [".hex / .s19", "Intel HEX / Motorola S-Record (firmware image + memory addresses + checksum)", "Yes (ASCII hex)", "ECU flashing, bootloader testing, firmware reverse engineering"],
              [".elf / .bin / .map", "Executable/Linkable Format, raw flash dump, linker symbol map", "MAP=Yes; rest Bin", "Ghidra reverse engineering, static analysis, memory audits"],
              [".pcap / .pcapng", "Packet Capture (Ethernet, DoIP, SOME/IP, SocketCAN)", "Binary", "Wireshark dissection & forensic evidence"],
            ],
          },
        },
        {
          heading: "2. Reading a Real .dbc Snippet",
          text: "Understanding `SG_` syntax instantly impresses interviewers:\n- `BO_ <ID> <MsgName>: <LenBytes> <TxECU>`\n- `SG_ <SigName> : <StartBit>|<Len>@<ByteOrder><Sign> (<Factor>,<Offset>) [<Min>|<Max>] \"<Unit>\" <RxECU>`\n- ByteOrder: `0` = Big Endian (Motorola), `1` = Little Endian (Intel). Sign: `+` unsigned, `-` signed.",
          code: `BO_ 580 VehicleStatus: 8 VCU
 SG_ VehicleSpeed : 7|16@0+ (0.01,0) [0|300] "km/h" Cluster,TCU
 SG_ BatterySOC   : 23|8@0+ (0.5,0) [0|100] "%" Cluster`,
        },
      ],
      questions: [
        "What is the difference between `.hex`/`.s19` and a raw `.bin` firmware dump?",
        "What information does a `.pdx` / `.odx` file give a penetration tester?",
        "In a DBC `SG_` line, what do `@0+` and `@1-` mean?",
      ],
    },
    {
      id: "autosar-deep",
      category: "Architecture",
      title: "AUTOSAR Classic & Adaptive (Plus Security Stack)",
      level: "Core · Tier-1 JDs",
      summary: "Complete layered architecture diagram, RTE, BSW, MCAL, Crypto Stack (CSM/CryIf), SecOC, IdsM, and Adaptive AUTOSAR.",
      sections: [
        {
          heading: "1. Classic AUTOSAR Layered Architecture",
          code: `+----------------------------------------------------------+
|        Application Layer  (SWCs — Software Components)   |
+----------------------------------------------------------+
|            RTE  (Runtime Environment — virtual bus)      |
+----------------------------------------------------------+
|  Services Layer   | OS, COM, Dcm (UDS), Dem (DTC),       |
|                   | CSM (Crypto), SecOC, IdsM, NvM       |
+----------------------------------------------------------+
|  ECU Abstraction  | CanIf, EthIf, CryIf, MemIf, IoHwAb   |
+----------------------------------------------------------+
|  MCAL             | CanDrv, EthDrv, CryptoDrv(HSM), Fls  |
+----------------------------------------------------------+
|  Microcontroller Hardware (TriCore / Cortex-R + HSM)     |
+----------------------------------------------------------+`,
        },
        {
          heading: "2. The 4 AUTOSAR Security Modules to Name-Drop Accurately",
          text: "- **CSM (Crypto Service Manager):** standard API for hashing, AES, CMAC, ECDSA, RNG used by apps/SecOC/Dcm.\n- **CryIf (Crypto Interface):** routes crypto jobs to either software crypto libraries or a hardware **HSM driver**.\n- **SecOC (Secure Onboard Communication):** adds truncated **MAC + Freshness Value (FV)** to CAN/CAN FD/Ethernet PDUs to prevent spoofing and replay.\n- **IdsM (Intrusion Detection System Manager):** collects **Security Events (SEv)** (e.g. failed `SecurityAccess`, invalid SecOC MACs) and reports qualified alerts (QSEv) to an **IdsR / VSOC**!",
        },
        {
          heading: "3. Classic vs Adaptive AUTOSAR",
          text: "- **Classic AUTOSAR:** runs on bare-metal/RTOS MCUs, statically configured at compile time, **C**, hard real-time safety (brakes, BMS, airbag).\n- **Adaptive AUTOSAR:** runs on POSIX OS (**Embedded Linux / QNX**) on SoCs, dynamic service discovery (SOME/IP), **C++14/17**, supports **IAM (Identity & Access Management)**, TLS/IPsec, OTA updates (UCM), ADAS & central compute.",
        },
      ],
      questions: [
        "Explain the path of an encryption call through CSM → CryIf → Crypto Driver.",
        "How does IdsM help satisfy UNECE R155 monitoring requirements?",
        "When would an OEM pick Adaptive AUTOSAR over Classic AUTOSAR?",
      ],
    },
    {
      id: "dspace-hil",
      category: "Formats & Tooling",
      title: "dSPACE, Vector, ETAS & V-Model (MIL/SIL/PIL/HIL)",
      level: "Job Differentiator",
      summary: "How automotive ECUs are validated across the V-model using dSPACE HIL rigs, MicroAutoBox, ControlDesk, VEOS, and Vector CANoe.",
      sections: [
        {
          heading: "1. The Automotive Testing Pyramid (MIL → HIL)",
          code: `MIL (Model-in-the-Loop)     -> Simulink/Stateflow math model only
SIL (Software-in-the-Loop)  -> Compiled C/C++ code running on PC (e.g. dSPACE VEOS)
PIL (Processor-in-the-Loop) -> Code running on target MCU, simulated plant
HIL (Hardware-in-the-Loop)  -> Real ECU wired to real-time rig simulating car/sensors!`,
          text: "Your Python `UDS_HIL_ECU_SIMULATOR` models the **SIL / virtual-bench** end of this workflow! Knowing where your project sits on the V-model gives you crisp answers in interviews.",
        },
        {
          heading: "2. dSPACE Ecosystem (Must-Know Names)",
          text: "- **SCALEXIO:** modular real-time **HIL simulator** system (simulates engine, BMS, sensors, CAN/CAN FD/LIN/Ethernet fault injection).\n- **MicroAutoBox III:** rugged in-vehicle **rapid control prototyping (RCP)** hardware.\n- **ControlDesk:** operator GUI to monitor signals, calibrate parameters, and record `.mf4` traces.\n- **VEOS:** PC-based **virtual ECU (vECU)** simulation platform for SIL testing without physical hardware.\n- **AutomationDesk:** Python-based automated test execution & regression reporting (great tie-in to your `pytest` experience!).\n- **TargetLink:** generates production C code from Simulink models.",
        },
        {
          heading: "3. Other Industry Toolchains You'll Hear Daily",
          text: "- **Vector:** CANoe (simulation/testing + **CAPL** scripting), CANalyzer (monitoring), DaVinci Configurator/Developer (AUTOSAR), vTESTstudio.\n- **ETAS (Bosch):** INCA (ECU calibration), ISOLAR-AB (AUTOSAR), ESCRYPT CycurHSM.\n- **PEAK / Kvaser / Intrepid:** affordable USB-to-CAN adapters for bench testing & pentesting.",
        },
      ],
      questions: [
        "Explain the difference between SIL, PIL, and HIL testing.",
        "What is the difference between dSPACE ControlDesk and AutomationDesk?",
        "How can you perform automotive cybersecurity testing on a HIL rig?",
      ],
    },
    {
      id: "ecu-hardware",
      category: "Architecture",
      title: "Embedded Systems & ECU Hardware Fundamentals",
      level: "Core Foundation",
      summary: "Microcontrollers, Flash Bootloader, NVIC interrupts, Watchdog timers, and board-level buses (UART, SPI, I2C, JTAG/SWD).",
      sections: [
        {
          heading: "1. Inside an Automotive ECU",
          text: "Every ECU pairs a **Microcontroller/SoC** (ARM Cortex-M/R/A, Infineon TriCore AURIX, NXP S32K/S32G, Renesas RH850) with a **CAN/LIN/Eth transceiver**, **PMIC (power management)**, voltage regulators, analog/digital I/O, and often a dedicated **HSM (Hardware Security Module)**.",
        },
        {
          heading: "2. Board-Level Buses & Security Risk",
          table: {
            headers: ["Interface", "Pins", "Typical Role", "Pentesting Risk"],
            rows: [
              ["UART", "TX, RX, GND", "Debug logs, serial console, bootloader shell", "Unauthenticated U-Boot or Linux root shell if left open"],
              ["SPI", "SCLK, MOSI, MISO, CS", "External NOR flash, TPM, transceiver config", "Dump firmware directly from external SPI flash chip"],
              ["I2C", "SDA, SCL", "EEPROM, sensors, crypto auth chips", "Read/spoof config or sensor readings"],
              ["JTAG / SWD", "TCK/SWCLK, TMS/SWDIO, TDO, TDI", "On-chip debugging & flash programming", "Full memory/key extraction if readout protection (RDP) isn't blown"],
            ],
          },
        },
        {
          heading: "3. Bootloader, Interrupts & Watchdog",
          text: "- **Flash Bootloader (FBL):** small immutable code that runs at power-on, verifies firmware signature (**Secure Boot**), and handles **UDS flashing (`0x34/0x36/0x37`)**.\n- **Interrupts (ISRs):** pause normal execution immediately when a CAN frame arrives — must be short, never block, and use `volatile` shared flags.\n- **Watchdog Timer (WDT):** resets the ECU if software hangs — also why fuzzers watch for unexpected resets!",
        },
      ],
      questions: [
        "How do OEMs secure JTAG/SWD on production ECUs?",
        "Why might a UDS fuzzer accidentally trigger a Watchdog reset?",
        "Difference between SPI and I2C wiring?",
      ],
    },
  ],

  books: [
    {
      title: "The Car Hacker's Handbook",
      author: "Craig Smith",
      tag: "Free Online · Must Read",
      category: "Automotive Security",
      why: "The #1 beginner-to-practical guide on CAN bus, SocketCAN, ICSim, UDS diagnostics, ECU reverse engineering, and automotive threat modeling.",
      url: "https://opengarages.org/handbook/",
    },
    {
      title: "Automotive Cybersecurity Engineering Handbook",
      author: "Dennis Kengo Oka",
      tag: "Book",
      category: "ISO 21434 & CSMS",
      why: "Practical industry walkthrough of ISO/SAE 21434, UNECE WP.29 R155, TARA, connected vehicle architectures, and security testing workflows.",
      url: "",
    },
    {
      title: "Making Embedded Systems",
      author: "Elecia White",
      tag: "Book",
      category: "Embedded C & MCU",
      why: "Crystal-clear mental models for microcontrollers, interrupts, memory maps, SPI/I2C/UART, timers, and writing clean embedded C/C++.",
      url: "",
    },
    {
      title: "The C Programming Language (2nd Ed.)",
      author: "Brian Kernighan & Dennis Ritchie",
      tag: "Classic Book",
      category: "C Fundamentals",
      why: "Short, dense, timeless foundation for pointers, bitwise operators, arrays, structs, and memory layout.",
      url: "",
    },
    {
      title: "Effective Modern C++",
      author: "Scott Meyers",
      tag: "Book",
      category: "Modern C++",
      why: "Bridges C++11/14/17 idioms used heavily in Adaptive AUTOSAR, ADAS, and high-performance automotive tooling.",
      url: "",
    },
    {
      title: "Serious Cryptography",
      author: "Jean-Philippe Aumasson",
      tag: "Book",
      category: "Cryptography",
      why: "Beginner-friendly, math-light guide to AES, GCM, CMAC, HMAC, RSA, ECC/ECDSA, TLS, and real-world implementation mistakes (why XOR fails!).",
      url: "",
    },
    {
      title: "The Ghidra Book",
      author: "Chris Eagle & Kara Nance",
      tag: "Book",
      category: "Reverse Engineering",
      why: "Hands-on guide to disassembling and decompiling ECU firmware binaries using the free NSA Ghidra reverse-engineering suite.",
      url: "",
    },
    {
      title: "Mastering Embedded Linux Programming",
      author: "Chris Simmonds",
      tag: "Book",
      category: "IVI / Adaptive AUTOSAR",
      why: "Essential for Automotive Linux, IVI head units, Yocto, U-Boot bootloaders, kernel drivers, and telematics boxes.",
      url: "",
    },
    {
      title: "Vector E-Learning (Free Automotive Courses)",
      author: "Vector Informatik",
      tag: "Free Official",
      category: "CAN / LIN / AUTOSAR",
      why: "Free interactive modules covering CAN, CAN FD, LIN, Automotive Ethernet, UDS, AUTOSAR, and cybersecurity straight from the industry toolchain leader.",
      url: "https://elearning.vector.com/",
    },
    {
      title: "AUTOSAR Public Standards & Specs",
      author: "AUTOSAR Consortium",
      tag: "Free Official",
      category: "AUTOSAR",
      why: "Official specs for Classic/Adaptive architecture, SecOC, CSM, CryIf, and IdsM — great for quoting exact module names in interviews.",
      url: "https://www.autosar.org/",
    },
    {
      title: "dSPACE System & HIL Knowledge Base",
      author: "dSPACE GmbH",
      tag: "Free Official",
      category: "HIL / SIL Testing",
      why: "Official whitepapers and product overviews for SCALEXIO, MicroAutoBox, ControlDesk, VEOS, and HIL cybersecurity testing.",
      url: "https://www.dspace.com/",
    },
    {
      title: "linux-can / can-utils & ICSim",
      author: "Open Source (GitHub)",
      tag: "Free Practice",
      category: "Hands-On Labs",
      why: "Practice candump, cansend, canplayer, cangen, and Instrument Cluster Simulator right inside WSL/Linux with zero hardware.",
      url: "https://github.com/linux-can/can-utils",
    },
  ],

  spotBugs: [
    {
      id: "b1",
      topic: "Embedded C / UDS",
      title: "Missing Bounds Check in UDS ReadDID Handler",
      code: `void handle_uds(uint8_t *req, size_t len) {
  uint8_t did_hi = req[1];
  uint8_t did_lo = req[2];
  // ... process ReadDataByIdentifier (0x22)
}`,
      bug: "Does not verify `len == 3` (or even `len >= 3`) before reading `req[1]` and `req[2]`, causing an out-of-bounds read if a tester sends a truncated `22` or `22 F1` frame!",
      fix: "Check `if (req == NULL || len != 3U) { send_nrc(0x22, 0x13); return; }` (NRC 0x13 = incorrectMessageLengthOrInvalidFormat).",
    },
    {
      id: "b2",
      topic: "Embedded C / Auth",
      title: "Timing Side-Channel & Weak Key Math",
      code: `bool check_key(uint8_t seed[4], uint8_t key[4]) {
  for (int i = 0; i < 4; i++) {
    if (key[i] != (seed[i] ^ 0xA5))
      return false; // exits early!
  }
  return true;
}`,
      bug: "Two bugs: (1) XOR with a hardcoded constant `0xA5` is trivially recovered from one seed/key pair; (2) early `return false` leaks how many leading bytes matched via response timing.",
      fix: "Use HSM-backed HMAC-SHA256 / AES-CMAC / ECDSA challenge-response and compare tags with a constant-time accumulator (`diff |= a[i] ^ b[i]`).",
    },
    {
      id: "b3",
      topic: "Embedded C / Memory",
      title: "Unbounded Stack Buffer Copy on WriteVIN (0x2E)",
      code: `void write_vin(const char *input) {
  char vin[17];
  strcpy(vin, input);
  save_to_nvm(vin, 17);
}`,
      bug: "`strcpy` performs zero bounds checking. A crafted diagnostic payload longer than 16 chars (+ NUL) overflows `vin` on the stack, risking crash or code execution.",
      fix: "Validate exact length (`input_len == 17U`) and use bounded `memcpy(vin, input, 17U)` (no reliance on NUL termination).",
    },
    {
      id: "b4",
      topic: "Embedded C / ISR",
      title: "Missing volatile on Shared CAN RX Flag",
      code: `uint8_t can_rx_ready = 0;

void CAN_RX_ISR(void) {
  can_rx_ready = 1;
}

void main_loop(void) {
  while (!can_rx_ready) { } // hangs in -O2!
}`,
      bug: "Without `volatile`, the compiler optimizes `while (!can_rx_ready)` into an infinite loop because nothing inside `main_loop` modifies `can_rx_ready`.",
      fix: "Declare `volatile uint8_t can_rx_ready = 0;` (or use an atomic/RTOS queue/semaphore).",
    },
    {
      id: "b5",
      topic: "AUTOSAR / SecOC",
      title: "MAC Without Freshness Value",
      code: `// CAN Frame sent periodically by Brake ECU:
// [brake_cmd (4B)] [AES_CMAC_trunc(brake_cmd) (4B)]`,
      bug: "Integrity is protected against forgery, but there is NO Freshness Value (counter or timestamp). An attacker can record a valid 'release brake' frame and replay it later!",
      fix: "Compute MAC over `data_id || brake_cmd || freshness_value` and verify monotonically increasing Freshness Values on the receiver (standard AUTOSAR SecOC).",
    },
    {
      id: "b6",
      topic: "Python / Fuzzing",
      title: "Silent SecurityAccess Bypass Check Missing",
      code: `resp = send_uds([0x2E, 0xF1, 0x90] + list(b"HACKED"))
if resp is None:
    log("ECU timed out")`,
      bug: "Only checks for timeouts! If the ECU wrongly replies `0x6E F1 90` (positive WriteDID response) while LOCKED, the fuzzer completely misses a critical authentication bypass.",
      fix: "Assert expected NRC (`0x7F 0x2E 0x33` or `0x7F`) when locked; flag ANY `0x6E` positive response, `None` timeout, or unexpected reset as a security finding!",
    },
  ],

  dbcSamples: [
    {
      label: "EV VehicleSpeed (BE)",
      line: 'SG_ VehicleSpeed : 7|16@0+ (0.01,0) [0|300] "km/h" Cluster',
      frame: "244#1770640000000000",
      startByte: 0,
      length: 2,
      endian: "be",
      factor: 0.01,
      offset: 0,
    },
    {
      label: "Battery SOC (1B)",
      line: 'SG_ BatterySOC : 23|8@0+ (0.5,0) [0|100] "%" Cluster',
      frame: "244#1770A00000000000",
      startByte: 2,
      length: 1,
      endian: "be",
      factor: 0.5,
      offset: 0,
    },
    {
      label: "Motor RPM (LE)",
      line: 'SG_ MotorRPM : 0|16@1+ (0.25,0) [0|16000] "rpm" VCU',
      frame: "180#E803000000000000",
      startByte: 0,
      length: 2,
      endian: "le",
      factor: 0.25,
      offset: 0,
    },
  ],
};
