[中文](./README.md) | **English**

# AGI Horizon Observatory · Global Frontier AI Progress & AGI Countdown

An interactive research observatory and dynamic countdown tracking global frontier AI lab progress, the 8 critical maturity conditions for **Economic & Scientific General Intelligence (AGI)**, and calibrated arrival timelines.

**Live Observatory**: https://roloria.github.io/agi-horizon-observatory/  
**Full Research Report**: [English Report](./report/AGI_Progress_Research_Report_2026_EN.md) · [中文研究报告](./report/AGI_Progress_Research_Report_2026.md)

## Architecture & Repository Structure

- [`report/AGI_Progress_Research_Report_2026_EN.md`](./report/AGI_Progress_Research_Report_2026_EN.md) & [`report/AGI_Progress_Research_Report_2026.md`](./report/AGI_Progress_Research_Report_2026.md): Bilingual research reports synced directly into the web reader
- [`shared/agi-engine.mjs`](./shared/agi-engine.mjs): Deterministic countdown engine (translation-equivariant weighted SoftMax $\beta = 0.8$ + hard bottleneck anchor + 70%/30% external calibration) shared by the React UI and Node CLI
- [`data/`](./data/): Structured JSON data layer (`conditions.json`, `labs.json`, `forecasts.json`, `changelog.json`, `agi-state.json`)
- [`scripts/update-agi-data.mjs`](./scripts/update-agi-data.mjs): CLI updater that syncs live Metaculus API endpoints and recomputes P50 / P15 / P80 countdown days
- [`.github/workflows/`](./.github/workflows/): Daily automated data refresh (`update-agi-countdown.yml`) and static GitHub Pages deployment (`deploy-pages.yml`)

## Quick Start

```bash
npm install
npm run dev
```

Build production bundle (`dist/`):

```bash
npm run build
```

## Dynamic Updates & Re-Scoring

1. **Sync Metaculus public status and recalculate countdown for today**:
   ```bash
   npm run update:data
   ```
   > Setting `METACULUS_API_TOKEN` (locally or in GitHub Actions Secrets) enables pulling live community median dates and confidence intervals from Metaculus Q3479 and Q5121.

2. **Adjust a maturity dimension upon a major breakthrough and log to Changelog**:
   ```bash
   npm run update:data -- --set-condition continual-learning=56 --note "Online continual learning breakthrough"
   ```

3. **Dry-run simulation (preview output without writing files)**:
   ```bash
   npm run update:dry -- --set-condition alignment-governance=65
   ```
