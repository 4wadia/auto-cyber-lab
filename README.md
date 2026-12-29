# AutoCyberLab (Parth Wadia)

Automotive cybersecurity study hub and browser labs. Zero build step, offline-ready, mobile-friendly, and hosted on GitHub Pages.

**Live Site:** https://4wadia.github.io/auto-cyber-lab/

## What is inside
- **Overview and 4-week plan:** tracks checklist progress, saved notes, TARA count, and best quiz score locally in `localStorage`.
- **Roadmap:** 5 ordered tracks matching common entry-level automotive security job postings in India (Embedded C, UDS/CAN-FD/DoIP/SOME/IP/LIN, Crypto/SecOC/Secure Boot, ISO/SAE 21434 + UNECE R155/R156 + AIS-189/190, Fuzzing and Firmware).
- **Library (`8` guides + `12` books and free links):** plain-English notes on C, Embedded C++, Python, CAN/CAN FD/LIN/FlexRay/Ethernet, file formats (`.dbc`, `.arxml`, `.odx`/`.pdx`, `.blf`/`.asc`, `.mf4`, `.hex`/`.s19`, `.elf`/`.bin`), AUTOSAR Classic and Adaptive (CSM/CryIf/SecOC/IdsM), dSPACE/Vector/ETAS and V-Model, and ECU hardware. Every guide ends with free links to go deeper.
- **Notes and cheat-sheets:** built-in quick references plus add/edit/delete/search notes with JSON export and import.
- **UDS (ISO 14229) Virtual ECU Simulator:** sessions, DIDs, `WriteVIN`, DTCs, `RoutineControl`, vulnerable vs hardened `SecurityAccess` (`NRC 0x36/0x37` lockout), key helper, and brute-force demo.
- **CAN Frame Decoder and DBC Signal Extractor:** 11/29-bit arbitration priority, ISO-TP header check, 64-bit matrix, ASCII view, sample `.dbc` `SG_` loader, and Big/Little Endian scaling.
- **ISO/SAE 21434 TARA Builder:** 4x4 Impact x Feasibility matrix, sample entries, and Markdown/JSON export.
- **Quiz, Flashcards, and Spot-the-Bug:** 41 practice questions, swipe flashcards, and 6 code-audit exercises.
- **Profile:** links to GitHub, `UDS_HIL_ECU_SIMULATOR`, and LinkedIn.

## Files
- `index.html`, `styles.css`, `data.js`, `library.js`, `app.js`, `sw.js`, `manifest.webmanifest`, `README.md`

## Run locally
Open `index.html` in any browser. No Node.js or build step needed.
