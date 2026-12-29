# AutoCyberLab (Parth Wadia)

Automotive cybersecurity study hub and browser labs, rebuilt with **Meta Astryx (`@astryxdesign/core`)**, React 19, Vite, and Bun. Hosted on GitHub Pages via GitHub Actions.

**Live Site:** https://4wadia.github.io/auto-cyber-lab/

## What is inside
- **Overview and 4-week plan:** interactive isometric ECU diagram, 4 separate compact metric cards, lab list, and 4-week study plan.
- **Roadmap:** 5 ordered tracks (24 items) saved locally in `localStorage`.
- **Library (8 guides + 12 books and free links):** plain-English notes on C, Embedded C++, Python, CAN/CAN FD/LIN/FlexRay/Ethernet, file formats, AUTOSAR Classic and Adaptive, dSPACE/Vector/ETAS and V-Model, and ECU hardware. Every guide includes free links to go deeper.
- **Notes and cheat-sheets:** add/edit/delete/search notes in a modal dialog with JSON export/import, plus 4 built-in cheat-sheets.
- **UDS (ISO 14229) Virtual ECU Simulator:** sessions, DIDs, `WriteVIN`, DTCs, `RoutineControl`, hardened `SecurityAccess` lockout toggle, key helper, and brute-force demo.
- **CAN Frame Decoder and DBC Signal Extractor:** 11/29-bit priority, ISO-TP check, ASCII payload, 64-bit matrix, sample `.dbc` loader, and signal scaling.
- **ISO/SAE 21434 TARA Builder:** 4x4 risk matrix, register table, sample entries, and Markdown/JSON export.
- **Quiz, Flashcards, and Spot-the-Bug:** 41 practice questions, flashcards, and 6 code-audit challenges.
- **Profile:** links to GitHub, `UDS_HIL_ECU_SIMULATOR`, and LinkedIn.

## Run locally
```bash
bun install
bun run dev
```

## Build
```bash
bun run build
```
