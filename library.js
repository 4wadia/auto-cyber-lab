/* Study Library: guides, books, spot-the-bug audits, and sample DBC signals */

window.ACL_LIBRARY = {
  guides: [
    {
      id: "c-embedded",
      category: "Programming",
      title: "C and Embedded C",
      level: "Core",
      summary: "Where data lives on a microcontroller, how pointers and bits work, and the common C bugs that break ECU security.",
      sections: [
        {
          heading: "1. Where code and variables live on an ECU",
          text: "An ECU microcontroller stores your code and fixed constants in **Flash** (stays saved when power turns off). Running variables live in **SRAM** (clears when power turns off). Most car firmware avoids `malloc` and `free` because carving up memory at runtime can run out of space or fragment it, which causes crashes while the car is running.",
          code: `// Where each piece lives in Embedded C
const uint8_t FW_VERSION[4] = {1, 4, 2, 0}; // Flash (read-only)
static uint32_t tx_count = 0;              // SRAM (kept while powered)
// Variables inside a function live on the stack (small fixed size)`,
        },
        {
          heading: "2. Pointers, bits, and byte order",
          text: "A pointer holds the memory address of a variable instead of its value. Car protocols pack several readings into one byte, so you need to read and flip single bits.\n\nWhen a number uses 2 or more bytes, check the byte order:\n- **Big Endian (Motorola):** biggest byte comes first (like writing `0x12 0x34` for `0x1234`).\n- **Little Endian (Intel):** smallest byte comes first (bytes arrive as `0x34 0x12`).",
          code: `uint8_t flags = 0x00;
flags |=  (1U << 3);         // turn bit 3 ON
flags &= ~(1U << 3);         // turn bit 3 OFF
flags ^=  (1U << 2);         // flip bit 2
uint8_t bit3 = (flags >> 3) & 1U; // read bit 3 (0 or 1)

// Join two CAN bytes [b0, b1] into a 16-bit number
uint16_t raw_be = ((uint16_t)b[0] << 8) | b[1]; // Big Endian
uint16_t raw_le = ((uint16_t)b[1] << 8) | b[0]; // Little Endian`,
        },
        {
          heading: "3. volatile, const, and static",
          text: "- **`volatile`**: tells the compiler this value can change behind its back (from hardware or an interrupt). Read it fresh from memory every time.\n- **`const`**: marks data read-only so code cannot overwrite it by mistake. On microcontrollers it usually sits in Flash.\n- **`static`**: outside a function, only this `.c` file can see the variable. Inside a function, the variable remembers its value between calls.",
          code: `#define CAN_STATUS_REG (*(volatile uint32_t *)0x40006400U)
volatile uint8_t g_rx_ready = 0; // changed by interrupt, checked in main()`,
        },
        {
          heading: "4. Common security bugs in automotive C",
          text: "When you review a short UDS handler in C, check these five things first:\n1. Reading `buf[1]` or `buf[2]` without checking if `len` is big enough.\n2. Copying input with `strcpy`, `sprintf`, or `memcpy` without limiting the length.\n3. Signed/unsigned bugs or integer overflow when adding `offset + len`.\n4. Checking secret keys with early return or `memcmp` (response time can leak how many bytes matched).\n5. Resetting the failed-attempt lockout counter when the ECU reboots.",
          code: `// Safer: check exact length, then compare every byte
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
        "Why do you need `volatile` for a flag shared between an interrupt and `main()`?",
        "How do you check `offset + len <= buf_size` without integer overflow?",
      ],
      deepLinks: [
        { label: "Beej's Guide to C Programming", url: "https://beej.us/guide/bgc/", note: "Free, plain-English walkthrough of pointers, structs, and memory." },
        { label: "cppreference C documentation", url: "https://cppreference.com", note: "Look up exact C standard types, integer limits, and library rules." },
        { label: "The Car Hacker's Handbook", url: "https://opengarages.org/handbook/", note: "Free chapters showing how C concepts tie into real ECU code." },
      ],
    },
    {
      id: "embedded-cpp",
      category: "Programming",
      title: "Embedded C++ (and Adaptive AUTOSAR)",
      level: "Important",
      summary: "Where vehicles use C++ instead of C, the safer C++ features to learn first, and which features ECU builds turn off.",
      sections: [
        {
          heading: "1. Where C++ shows up in a car",
          text: "Small, hard real-time ECUs (brakes, engine, body lights) mostly use **Embedded C**. Bigger computers inside the car (Adaptive AUTOSAR, ADAS, infotainment, telematics, and PC testing tools) use **C++14, C++17, or C++20**.",
        },
        {
          heading: "2. Safer replacements for raw C habits",
          text: "- **References (`T&` or `const T&`):** pass an existing object without allowing `NULL`.\n- **`std::array<uint8_t, 8>`:** a fixed-size array that still knows its own `.size()`, with zero heap allocation.\n- **`enum class`:** keeps UDS codes grouped under their own type so you do not mix them up with random integers.\n- **`constexpr`:** asks the compiler to calculate values during build time instead of while the car is driving.\n- **RAII:** tie cleanup to an object's lifetime so sockets, locks, and CAN handles close automatically when a function exits.",
          code: `enum class UdsNrc : uint8_t {
  InvalidKey = 0x35,
  ExceededAttempts = 0x36,
  TimeDelayNotExpired = 0x37
};

constexpr uint8_t positiveSid(uint8_t req) {
  return static_cast<uint8_t>(req + 0x40U);
}`,
        },
        {
          heading: "3. Features many ECU projects turn off",
          text: "Tight microcontroller builds often pass `-fno-exceptions -fno-rtti` to the compiler and avoid `new`/`delete` after startup. That keeps binary size smaller and makes timing predictable.",
        },
      ],
      questions: [
        "Why do many embedded teams disable C++ exceptions and RTTI?",
        "What is RAII in simple terms, and what bug does it prevent?",
        "How is `std::array` different from `std::vector` in how it uses memory?",
      ],
      deepLinks: [
        { label: "LearnCpp.com", url: "https://www.learncpp.com/", note: "Free step-by-step C++ lessons with simple examples." },
        { label: "cppreference C++ reference", url: "https://cppreference.com", note: "Details on `std::array`, `enum class`, `constexpr`, and memory rules." },
        { label: "AUTOSAR official site", url: "https://www.autosar.org/", note: "Adaptive AUTOSAR specs showing where C++ fits in vehicles." },
      ],
    },
    {
      id: "python-auto",
      category: "Programming",
      title: "Python for Car Testing and Security",
      level: "Core",
      summary: "The Python packages used to talk to CAN, build UDS requests, read DBC files, test ECUs, and log fuzzing results.",
      sections: [
        {
          heading: "1. Main Python packages to know",
          text: "- **`python-can`**: sends and reads CAN and CAN FD frames on Linux SocketCAN (`vcan0`, `can0`), Vector, PCAN, or Kvaser adapters.\n- **`can-isotp`**: splits and joins long messages across several CAN frames (ISO 15765-2).\n- **`udsoncan`**: speaks ISO 14229 UDS requests like `SecurityAccess`, `ReadDID`, and flashing.\n- **`cantools`**: opens `.dbc` files so you can turn raw hex bytes into readable numbers like speed in km/h.\n- **`scapy`**: builds and inspects Ethernet, VLAN, DoIP, and SOME/IP packets.\n- **`pytest`**: runs repeatable pass/fail security tests automatically.",
        },
        {
          heading: "2. Packing bytes for a simple CAN/UDS script",
          text: "`struct.pack` turns Python integers into raw bytes in the exact byte order you ask for (`>` means Big Endian, `<` means Little Endian, `B` is 1 byte, `H` is 2 bytes).",
          code: `import can, struct

bus = can.interface.Bus(channel="vcan0", interface="socketcan")

# Build a UDS 27 02 frame with a 2-byte key (Big Endian)
key = 0x1234
payload = struct.pack(">BBBH", 0x04, 0x27, 0x02, key).ljust(8, b"\\x00")
msg = can.Message(arbitration_id=0x7E0, data=payload, is_extended_id=False)
bus.send(msg)`,
        },
        {
          heading: "3. What to log when fuzzing an ECU",
          text: "Write down every request you sent, the session and lock state right before it, the reply (or timeout), whether the ECU rebooted, and any time a locked ECU accepted a protected command.",
        },
      ],
      questions: [
        "How do you unpack a 2-byte Big Endian number in Python with `struct`?",
        "What does each of `python-can`, `can-isotp`, and `udsoncan` handle?",
        "What signs show a bug when fuzzing a UDS ECU?",
      ],
      deepLinks: [
        { label: "python-can docs", url: "https://python-can.readthedocs.io", note: "Setup and examples for SocketCAN, virtual buses, and USB adapters." },
        { label: "udsoncan docs", url: "https://udsoncan.readthedocs.io", note: "Client guide for every common ISO 14229 UDS service." },
        { label: "cantools docs", url: "https://cantools.readthedocs.io", note: "How to load `.dbc` files and decode CAN messages in Python." },
        { label: "linux-can / can-utils", url: "https://github.com/linux-can/can-utils", note: "Command-line tools (`candump`, `cansend`, `cangen`) to test on Linux." },
      ],
    },
    {
      id: "protocols-all",
      category: "Protocols",
      title: "CAN, CAN FD, LIN, FlexRay, and Ethernet",
      level: "Core",
      summary: "Plain comparison of the main networks inside a vehicle, how fast they run, how they are wired, and where security fails.",
      sections: [
        {
          heading: "1. Side-by-side bus comparison",
          table: {
            headers: ["Protocol", "Speed", "Payload", "Wiring", "Typical use", "Security issue"],
            rows: [
              ["CAN 2.0A/B", "Up to 1 Mbps", "0-8 bytes", "2-wire twisted pair", "Engine, brakes, body, diagnostics", "No built-in login or encryption; spoofing, replay, and low-ID flooding"],
              ["CAN FD", "Up to 5-8 Mbps (data)", "0-64 bytes", "2-wire twisted pair", "ADAS, EV battery (BMS), gateways", "Fits SecOC auth tags plus freshness counters in one frame"],
              ["LIN", "Up to 20 kbps", "1-8 bytes", "1 wire (12V), 1 master", "Windows, wipers, mirrors, seats", "No auth; easy to tap or inject frames on the wire"],
              ["FlexRay", "Up to 10 Mbps", "Up to 254 bytes", "Dual twisted pair", "Older chassis and steer-by-wire", "Being replaced by Automotive Ethernet in newer cars"],
              ["Auto Ethernet", "100M / 1G / 10GBASE-T1", "Up to 1500B (UDP/TCP)", "Single twisted pair", "Central computer, cameras, DoIP, SOME/IP, OTA", "Open ports, VLAN mistakes, weak TLS/MACsec setup, SOME/IP spoofing"],
            ],
          },
        },
        {
          heading: "2. What changes in CAN FD",
          text: "CAN FD keeps the same slower speed during arbitration (so older chips stay compatible), then switches to a faster speed for the data bytes using the **BRS (Bit Rate Switch)** bit. Payload grows from 8 bytes up to **64 bytes**:\n\n`DLC 0-8 -> 0-8 bytes | 9 -> 12 | 10 -> 16 | 11 -> 20 | 12 -> 24 | 13 -> 32 | 14 -> 48 | 15 -> 64 bytes`.\n\n**Why security cares:** 8 bytes is too cramped for both real data and a crypto tag. 64 bytes makes **AUTOSAR SecOC** practical.",
        },
        {
          heading: "3. How LIN works",
          text: "LIN is a cheap **single-wire** bus for simple comfort parts that do not affect safety. One **Master** calls devices on a fixed schedule: `Break -> Sync (0x55) -> Protected ID (6-bit ID + 2 parity bits)`. Only the matching **Slave** replies with 1 to 8 bytes and a checksum.",
        },
        {
          heading: "4. Automotive Ethernet, DoIP, and SOME/IP",
          text: "Newer cars group ECUs into zones wired with **Automotive Ethernet**. Three names to know:\n- **DoIP (ISO 13400):** sends UDS diagnostics over TCP port **13400** (or TLS port **3496**).\n- **SOME/IP:** lets ECUs advertise and call services over IP (Service Discovery uses UDP **30490**).\n- **MACsec (802.1AE) / TLS / IPsec:** encrypts and authenticates Ethernet traffic.",
        },
      ],
      questions: [
        "What does the BRS bit do in CAN FD, and what sizes map to DLC 12, 13, 14, and 15?",
        "Why does LIN not need arbitration like CAN?",
        "Which port does DoIP use by default, and which port is used with TLS?",
      ],
      deepLinks: [
        { label: "Linux Kernel SocketCAN docs", url: "https://www.kernel.org/doc/html/latest/networking/can.html", note: "How Linux represents CAN interfaces and raw/ISO-TP sockets." },
        { label: "CSS Electronics CAN & DBC guides", url: "https://www.csselectronics.com/", note: "Beginner-friendly explanations of CAN, CAN FD, J1939, and DBC files." },
        { label: "Vector E-Learning", url: "https://elearning.vector.com/", note: "Free lessons on CAN, CAN FD, LIN, Automotive Ethernet, and UDS." },
        { label: "ICSim (virtual car cluster)", url: "https://github.com/zombieCraig/ICSim", note: "Practice reading and spoofing virtual CAN traffic with zero hardware." },
      ],
    },
    {
      id: "file-formats",
      category: "Formats & Tooling",
      title: "Automotive File Formats",
      level: "Job Ready",
      summary: "Quick lookup for .dbc, .ldf, .arxml, .odx/.cdd, .asc/.blf, .mf4, .hex/.s19, .elf/.bin, and .pcap.",
      sections: [
        {
          heading: "1. File extension reference",
          table: {
            headers: ["Extension", "What it stores", "Readable text?", "Common use"],
            rows: [
              [".dbc", "CAN message IDs, signals, bit positions, scale factor, units", "Yes", "Decoding traffic in CANoe, Wireshark, cantools"],
              [".ldf", "LIN schedule, frame IDs, slave signals", "Yes", "LIN simulation and decoding"],
              [".arxml", "AUTOSAR XML configs (SWC, RTE, BSW, SecOC, Crypto)", "Yes (XML)", "DaVinci Configurator, EB tresos, ISOLAR"],
              [".cdd / .odx / .pdx", "UDS services, DIDs, DTCs, and NRCs for an ECU", "ODX: XML; PDX: ZIP", "Diagnostic tools and pentest scoping"],
              [".asc / .blf", "Timestamped CAN/LIN/Ethernet captures", "ASC: Yes; BLF: Binary", "Replaying captures and checking incidents"],
              [".mf4 / .mdf", "High-speed multi-bus and sensor recordings", "Binary", "dSPACE, ETAS, ADAS/HIL logs"],
              [".hex / .s19", "Firmware bytes with target addresses and checksums", "Yes (ASCII hex)", "ECU flashing and bootloader testing"],
              [".elf / .bin / .map", "Compiled binary, raw flash dump, symbol address map", "MAP: Yes; rest binary", "Ghidra reverse engineering and memory checks"],
              [".pcap / .pcapng", "Network packet capture (Ethernet, DoIP, SOME/IP, SocketCAN)", "Binary", "Wireshark packet inspection"],
            ],
          },
        },
        {
          heading: "2. How to read one line in a .dbc file",
          text: "`BO_` starts a CAN message; `SG_` defines one signal inside it:\n- `BO_ <ID> <MsgName>: <LenBytes> <SenderECU>`\n- `SG_ <Name> : <StartBit>|<Length>@<Order><Sign> (<Factor>,<Offset>) [<Min>|<Max>] \"<Unit>\" <Receiver>`\n- Order: `0` = Big Endian (Motorola), `1` = Little Endian (Intel). Sign: `+` unsigned, `-` signed.",
          code: `BO_ 580 VehicleStatus: 8 VCU
 SG_ VehicleSpeed : 7|16@0+ (0.01,0) [0|300] "km/h" Cluster,TCU
 SG_ BatterySOC   : 23|8@0+ (0.5,0) [0|100] "%" Cluster`,
        },
      ],
      questions: [
        "How is a `.hex` or `.s19` firmware file different from a raw `.bin` dump?",
        "What useful info does an `.odx` or `.pdx` file give a tester?",
        "In a DBC `SG_` line, what do `@0+` and `@1-` mean?",
      ],
      deepLinks: [
        { label: "CSS Electronics DBC intro", url: "https://www.csselectronics.com/", note: "Step-by-step guide to reading DBC files with real CAN logs." },
        { label: "cantools docs", url: "https://cantools.readthedocs.io", note: "Parse `.dbc` and `.arxml` files right from Python." },
        { label: "Ghidra (free RE tool)", url: "https://ghidra-sre.org/", note: "Inspect `.elf` and `.bin` ECU firmware dumps." },
      ],
    },
    {
      id: "autosar-deep",
      category: "Architecture",
      title: "AUTOSAR Classic, Adaptive, and Security Modules",
      level: "Core",
      summary: "How AUTOSAR layers fit together, the four security modules you hear in interviews, and when teams pick Classic vs Adaptive.",
      sections: [
        {
          heading: "1. Classic AUTOSAR layers",
          code: `+----------------------------------------------------------+
|        Application Layer  (SWCs - Software Components)   |
+----------------------------------------------------------+
|            RTE  (Runtime Environment - connects SWCs)    |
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
          heading: "2. Four AUTOSAR security modules to know",
          text: "- **CSM (Crypto Service Manager):** shared API for hashing, AES, CMAC, ECDSA, and random numbers.\n- **CryIf (Crypto Interface):** passes crypto jobs from CSM to either a software library or an **HSM driver**.\n- **SecOC (Secure Onboard Communication):** attaches a short **MAC + Freshness Value (counter)** to messages so attackers cannot fake or replay them.\n- **IdsM (Intrusion Detection System Manager):** gathers security events (like failed `SecurityAccess` tries or bad SecOC MACs) and sends qualified alerts to an **IdsR / VSOC**.",
        },
        {
          heading: "3. Classic vs Adaptive AUTOSAR",
          text: "- **Classic AUTOSAR:** bare-metal or RTOS microcontroller, fixed config at compile time, written in **C**, used for strict timing (brakes, BMS, airbag).\n- **Adaptive AUTOSAR:** runs on **Linux or QNX** SoCs, discovers services at runtime (SOME/IP), written in **C++14/17**, supports **IAM**, TLS/IPsec, and OTA updates (UCM).",
        },
      ],
      questions: [
        "Trace a crypto call from SecOC through CSM, CryIf, and the Crypto Driver.",
        "How does IdsM support UNECE R155 monitoring?",
        "When does a carmaker pick Adaptive AUTOSAR instead of Classic?",
      ],
      deepLinks: [
        { label: "AUTOSAR official standards", url: "https://www.autosar.org/", note: "Free public specifications for Classic, Adaptive, SecOC, CSM, and IdsM." },
        { label: "Vector E-Learning", url: "https://elearning.vector.com/", note: "Intro courses explaining AUTOSAR layers visually." },
      ],
    },
    {
      id: "dspace-hil",
      category: "Formats & Tooling",
      title: "dSPACE, Vector, ETAS, and the V-Model",
      level: "Job Ready",
      summary: "How ECUs move from math model (MIL) to virtual code (SIL) to real hardware rigs (HIL), plus common tool names.",
      sections: [
        {
          heading: "1. Testing steps (MIL to HIL)",
          code: `MIL (Model-in-the-Loop)     -> Math model only (Simulink/Stateflow)
SIL (Software-in-the-Loop)  -> Compiled C/C++ running on a PC (e.g. dSPACE VEOS)
PIL (Processor-in-the-Loop) -> Code running on target chip with simulated car
HIL (Hardware-in-the-Loop)  -> Real ECU wired to a rig faking sensors and buses`,
          text: "Your Python `UDS_HIL_ECU_SIMULATOR` sits near the **SIL / virtual bench** stage. Knowing that helps you explain clearly where your project fits.",
        },
        {
          heading: "2. Common dSPACE tools",
          text: "- **SCALEXIO:** real-time **HIL rig** that simulates engines, batteries, sensors, and CAN/LIN/Ethernet traffic.\n- **MicroAutoBox III:** rugged box used inside test cars for rapid prototyping.\n- **ControlDesk:** screen to watch live signals, tweak values, and save `.mf4` logs.\n- **VEOS:** runs virtual ECUs on a PC for SIL testing with no hardware needed.\n- **AutomationDesk:** runs automated test scripts in **Python** (similar idea to `pytest`).\n- **TargetLink:** turns Simulink models into C code.",
        },
        {
          heading: "3. Other tool makers you will see",
          text: "- **Vector:** CANoe (test and simulation with **CAPL** scripts), CANalyzer, DaVinci (AUTOSAR), vTESTstudio.\n- **ETAS (Bosch):** INCA (calibration), ISOLAR-AB (AUTOSAR), ESCRYPT CycurHSM.\n- **PEAK / Kvaser / Intrepid:** USB-to-CAN adapters for desk testing and pentesting.",
        },
      ],
      questions: [
        "Explain SIL vs PIL vs HIL in one sentence each.",
        "What is the difference between dSPACE ControlDesk and AutomationDesk?",
        "How do teams run cybersecurity tests on a HIL bench?",
      ],
      deepLinks: [
        { label: "dSPACE official site", url: "https://www.dspace.com/", note: "Docs and overviews for SCALEXIO, VEOS, ControlDesk, and AutomationDesk." },
        { label: "Vector E-Learning", url: "https://elearning.vector.com/", note: "Free modules on CANoe, CAPL, and ECU testing." },
      ],
    },
    {
      id: "ecu-hardware",
      category: "Architecture",
      title: "ECU Hardware Basics",
      level: "Core",
      summary: "Inside an ECU board: microcontroller, bootloader, interrupts, watchdog timer, and debug ports (UART, SPI, I2C, JTAG/SWD).",
      sections: [
        {
          heading: "1. Main parts inside an ECU",
          text: "An ECU combines a **microcontroller or SoC** (ARM Cortex-M/R/A, Infineon TriCore AURIX, NXP S32K/S32G, Renesas RH850) with a **CAN/LIN/Ethernet transceiver**, power chips, I/O pins, and often an **HSM (Hardware Security Module)** for isolated crypto keys.",
        },
        {
          heading: "2. Board-level buses and security risks",
          table: {
            headers: ["Interface", "Pins", "Normal job", "Security risk"],
            rows: [
              ["UART", "TX, RX, GND", "Debug logs and serial console", "Open U-Boot or Linux root shell if left active"],
              ["SPI", "SCLK, MOSI, MISO, CS", "External flash memory, TPM, transceivers", "Read firmware straight off the flash chip"],
              ["I2C", "SDA, SCL", "EEPROM, sensors, small auth chips", "Read or spoof saved settings and sensor data"],
              ["JTAG / SWD", "TCK/SWCLK, TMS/SWDIO, TDO, TDI", "Chip debugging and flashing", "Full memory and key dump if readout lock is off"],
            ],
          },
        },
        {
          heading: "3. Bootloader, interrupts, and watchdog",
          text: "- **Flash Bootloader (FBL):** small locked code that runs first on power-on, checks the firmware signature (**Secure Boot**), and handles **UDS flashing (`0x34/0x36/0x37`)**.\n- **Interrupts (ISRs):** pause normal code right away when something happens (like a CAN frame arriving). Keep them short and mark shared flags `volatile`.\n- **Watchdog Timer (WDT):** reboots the ECU if code freezes. Fuzzers watch for unexpected resets for this reason.",
        },
      ],
      questions: [
        "How do carmakers lock JTAG/SWD on production ECUs?",
        "Why might a UDS fuzzer cause a Watchdog reboot?",
        "What is the wiring difference between SPI and I2C?",
      ],
      deepLinks: [
        { label: "The Car Hacker's Handbook", url: "https://opengarages.org/handbook/", note: "Covers ECU hardware, UART/JTAG probing, and firmware extraction." },
        { label: "Ghidra official site", url: "https://ghidra-sre.org/", note: "Free NSA reverse-engineering tool for reading dumped ECU firmware." },
      ],
    },
  ],

  books: [
    {
      title: "The Car Hacker's Handbook",
      author: "Craig Smith",
      tag: "Free Online",
      category: "Automotive Security",
      why: "Practical introduction to CAN bus, SocketCAN, ICSim, UDS diagnostics, ECU reverse engineering, and threat modeling.",
      url: "https://opengarages.org/handbook/",
    },
    {
      title: "Automotive Cybersecurity Engineering Handbook",
      author: "Dennis Kengo Oka",
      tag: "Book",
      category: "ISO 21434 & CSMS",
      why: "Walks through ISO/SAE 21434, UNECE WP.29 R155, TARA, connected car setups, and security testing.",
      url: "",
    },
    {
      title: "Making Embedded Systems",
      author: "Elecia White",
      tag: "Book",
      category: "Embedded C & MCU",
      why: "Plain explanations of microcontrollers, interrupts, memory maps, SPI/I2C/UART, timers, and clean C/C++.",
      url: "",
    },
    {
      title: "The C Programming Language (2nd Ed.)",
      author: "Brian Kernighan & Dennis Ritchie",
      tag: "Classic Book",
      category: "C Basics",
      why: "Short book covering pointers, bitwise ops, arrays, structs, and memory layout directly.",
      url: "",
    },
    {
      title: "Effective Modern C++",
      author: "Scott Meyers",
      tag: "Book",
      category: "C++14 / C++17",
      why: "Covers C++11/14/17 patterns commonly used in Adaptive AUTOSAR, ADAS, and car software tools.",
      url: "",
    },
    {
      title: "Serious Cryptography",
      author: "Jean-Philippe Aumasson",
      tag: "Book",
      category: "Cryptography",
      why: "Light on heavy math. Explains AES, GCM, CMAC, HMAC, RSA, ECDSA, TLS, and why XOR schemes fail.",
      url: "",
    },
    {
      title: "The Ghidra Book",
      author: "Chris Eagle & Kara Nance",
      tag: "Book",
      category: "Reverse Engineering",
      why: "Step-by-step guide to disassembling and reading ECU firmware binaries with Ghidra.",
      url: "",
    },
    {
      title: "Mastering Embedded Linux Programming",
      author: "Chris Simmonds",
      tag: "Book",
      category: "IVI / Adaptive AUTOSAR",
      why: "Good for Automotive Linux, infotainment units, Yocto, U-Boot bootloaders, kernel drivers, and telematics.",
      url: "",
    },
    {
      title: "Vector E-Learning",
      author: "Vector Informatik",
      tag: "Free Official",
      category: "CAN / LIN / AUTOSAR",
      why: "Free interactive modules on CAN, CAN FD, LIN, Automotive Ethernet, UDS, AUTOSAR, and car security.",
      url: "https://elearning.vector.com/",
    },
    {
      title: "AUTOSAR Public Standards",
      author: "AUTOSAR Consortium",
      tag: "Free Official",
      category: "AUTOSAR",
      why: "Official specs for Classic and Adaptive architecture, SecOC, CSM, CryIf, and IdsM.",
      url: "https://www.autosar.org/",
    },
    {
      title: "dSPACE Knowledge Base",
      author: "dSPACE GmbH",
      tag: "Free Official",
      category: "HIL / SIL Testing",
      why: "Product docs and notes covering SCALEXIO, MicroAutoBox, ControlDesk, VEOS, and HIL security testing.",
      url: "https://www.dspace.com/",
    },
    {
      title: "linux-can / can-utils",
      author: "Open Source (GitHub)",
      tag: "Free Practice",
      category: "Hands-On Labs",
      why: "Practice candump, cansend, canplayer, and cangen inside WSL or Linux with no hardware.",
      url: "https://github.com/linux-can/can-utils",
    },
  ],

  spotBugs: [
    {
      id: "b1",
      topic: "Embedded C / UDS",
      title: "Missing length check in UDS ReadDID",
      code: `void handle_uds(uint8_t *req, size_t len) {
  uint8_t did_hi = req[1];
  uint8_t did_lo = req[2];
  // ... process ReadDataByIdentifier (0x22)
}`,
      bug: "It never checks if `len == 3` before reading `req[1]` and `req[2]`. A short request like `22` or `22 F1` reads past the end of the buffer.",
      fix: "Check `if (req == NULL || len != 3U) { send_nrc(0x22, 0x13); return; }` (NRC 0x13 means wrong length or format).",
    },
    {
      id: "b2",
      topic: "Embedded C / Auth",
      title: "Weak XOR key and early return timing leak",
      code: `bool check_key(uint8_t seed[4], uint8_t key[4]) {
  for (int i = 0; i < 4; i++) {
    if (key[i] != (seed[i] ^ 0xA5))
      return false; // exits early!
  }
  return true;
}`,
      bug: "Two bugs: (1) XOR with a fixed value `0xA5` can be found from a single seed/key pair; (2) returning early leaks how many leading bytes matched by measuring reply time.",
      fix: "Use HSM-backed HMAC-SHA256, AES-CMAC, or ECDSA and compare every byte with `diff |= a[i] ^ b[i]` before returning.",
    },
    {
      id: "b3",
      topic: "Embedded C / Memory",
      title: "Unbounded strcpy on WriteVIN (0x2E)",
      code: `void write_vin(const char *input) {
  char vin[17];
  strcpy(vin, input);
  save_to_nvm(vin, 17);
}`,
      bug: "`strcpy` does not limit how many bytes it copies. An input longer than 16 chars plus a null byte writes past `vin` on the stack.",
      fix: "Check `input_len == 17U` and copy with `memcpy(vin, input, 17U)`.",
    },
    {
      id: "b4",
      topic: "Embedded C / ISR",
      title: "Missing volatile on CAN RX flag",
      code: `uint8_t can_rx_ready = 0;

void CAN_RX_ISR(void) {
  can_rx_ready = 1;
}

void main_loop(void) {
  while (!can_rx_ready) { } // can hang with -O2
}`,
      bug: "Without `volatile`, the compiler thinks `can_rx_ready` never changes inside `main_loop` and can turn the loop into an infinite wait.",
      fix: "Write `volatile uint8_t can_rx_ready = 0;`, or use an atomic flag or RTOS queue.",
    },
    {
      id: "b5",
      topic: "AUTOSAR / SecOC",
      title: "MAC without a Freshness Value",
      code: `// CAN Frame sent periodically by Brake ECU:
// [brake_cmd (4B)] [AES_CMAC_trunc(brake_cmd) (4B)]`,
      bug: "An attacker cannot edit the bytes, but there is no counter or timestamp (Freshness Value). They can record an old valid frame and send it again later.",
      fix: "Include `data_id || brake_cmd || freshness_value` inside the MAC and reject old counter values (how AUTOSAR SecOC works).",
    },
    {
      id: "b6",
      topic: "Python / Fuzzing",
      title: "Fuzzer misses an auth bypass reply",
      code: `resp = send_uds([0x2E, 0xF1, 0x90] + list(b"HACKED"))
if resp is None:
    log("ECU timed out")`,
      bug: "It only logs timeouts. If a locked ECU accepts the write and sends `0x6E F1 90`, the script ignores a serious authentication bypass.",
      fix: "Expect NRC `0x7F 0x2E 0x33` (or `0x7F`) while locked. Flag any `0x6E` positive reply, timeout, or unexpected reset.",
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
