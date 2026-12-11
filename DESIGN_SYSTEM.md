# RETURNIQ — Cyber Neural Intelligence Design System

**Project:** RETURNIQ (AI-Powered Retail Return Intelligence Platform)  
**Team:** UV ENGINEERS (`ZE2K26152`) — Bannari Amman Institute of Technology  
**Event:** ZENITH'26 — RT-02 (Returns Fraud vs. Genuine Grievance Sorter)

---

## 1. Visual Identity & Design Principles

RETURNIQ uses a **Cyberpunk + Neural Intelligence** aesthetic engineered to look like an enterprise AI risk command centre rather than a generic dark template or game UI.

- **Restrained Luminance:** Cyan (`#00E5FF`) is the primary structural identity; Neural Blue (`#2675FF`) and Cyber Violet (`#8B5CF6`) highlight ML/neural components; Magenta (`#EC4899`) is reserved for subtle gradient accents only.
- **Operational Clarity First:** Dense data tables, charts, and review panels avoid neon glare and heavy blur so fraud analysts can read metrics and explanations without eye strain.
- **Truthful Telemetry:** Every metric, probability, and rank displayed in the UI comes from live FastAPI endpoints (`/api/health`, `/api/dashboard`, `/api/official/summary`, `/api/evaluation`, etc.).

---

## 2. Official Colour Tokens

Defined in `frontend/src/app/globals.css`:

| Token | Hex | Role |
|---|---|---|
| `--bg-obsidian` | `#060810` | Primary page canvas |
| `--bg-space` | `#090D18` | Secondary gradient layer |
| `--bg-midnight` | `#0D1424` | Sidebar, inset cards, table headers |
| `--bg-panel` | `#111B2C` | `.neural-panel` card surface |
| `--bg-elevated` | `#172238` | Hover states, interactive controls |
| `--accent-cyan` | `#00E5FF` | Primary CTA, active nav, neural highlights |
| `--accent-blue` | `#2675FF` | Data flow & intelligence nodes |
| `--accent-violet` | `#8B5CF6` | Neural architecture & fairness accents |
| `--accent-purple` | `#A855F7` | Secondary orbital/chart highlight |
| `--accent-magenta` | `#EC4899` | Selective accent only |
| `--accent-soft-cyan` | `#67E8F9` | Secondary badges & monospaced highlights |
| `--text-primary` | `#F8FAFC` | Primary headings & body text |
| `--text-muted` | `#94A3B8` | Descriptions & table headers |
| `--status-approve` | `#20C997` | `AUTO-APPROVE` |
| `--status-inspect` | `#F5B942` | `INSPECT` |
| `--status-escalate` | `#F05268` | `ESCALATE` |

---

## 3. Typography System

Loaded via `next/font/google` in `frontend/src/app/layout.tsx`:

- **Headings (`--font-space`, `.font-heading`):** `Space Grotesk` — modern geometric technical headings.
- **Body (`--font-inter`, `font-sans`):** `Inter` — readable UI copy, navigation, forms, and descriptions.
- **Telemetry & Metrics (`--font-mono`, `font-mono tabular-nums`):** `JetBrains Mono` — Return IDs, probabilities, scores, confusion matrices, and system status tags.

---

## 4. Reusable Components & Visual Surfaces

- **`AppShell` (`frontend/src/components/AppShell.tsx`):** Persistent Command Centre sidebar + responsive mobile drawer, `UV ENGINEERS · ZE2K26152` badge, and top status header.
- **`NeuralCore3D` (`frontend/src/components/NeuralCore3D.tsx`):** Lazy-loaded (`next/dynamic` with `ssr: false`) Three.js WebGL 3D Neural Sphere with interconnected nodes, 3 orbital rings, floating particle field, pointer parallax, GPU `.dispose()` cleanup, and automatic SVG/CSS fallback when `prefers-reduced-motion: reduce` is active or WebGL is unavailable.
- **`NeuralFlowPipeline` (`frontend/src/components/NeuralFlowPipeline.tsx`):** 6-stage interactive architecture visualizer accurately reflecting `official_pipeline.py` & `model_engine.py` (Return Request → Structured + Multilingual NLP → Feature Engineering → Hybrid ML Model → Calibrated `P(abusive)` → Cost-Sensitive 3-Way Decision).
- **`RiskGauge` (`frontend/src/components/RiskGauge.tsx`):** Radial SVG gauge for calibrated `P(abusive)` with explicit disclaimer that probability is an estimate, not proof of abuse.
- **`DecisionBadge` (`frontend/src/components/DecisionBadge.tsx`):** Unified status pill for `AUTO-APPROVE` (`#20C997`), `INSPECT` (`#F5B942`), and `ESCALATE` (`#F05268`).
- **CSS Utilities (`globals.css`):** `.cyber-grid`, `.neural-panel`, `.scanline-overlay` (automatically disabled under `prefers-reduced-motion: reduce`).
