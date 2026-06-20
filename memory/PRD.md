# Mission Control AI Factory — PRD

## Original Problem Statement
> Créez un tableau de bord en mode sombre avec des accents vert néon, comportant une disposition centrale en pixel art de usines en réseau. Les usines comprennent l'Usine Prospection (tanks et cheminées bleus), Analyse Site (radar et écran vert), Scoring (jauges et barres jaunes), Mail (enveloppe et antenne violettes), Poste Validation (forteresse), Follow-up (parabole avec signal), Code (moniteur et serveurs), Debug (bug rouge et console clignotante 'ERROR'), et Mémoire (cerveau et nœuds de données). En haut, le QG Agent Manager avec son toit et ses fenêtres animées, ainsi que les connexions lumineuses animées entre les usines.

## User Choices
- Fullstack functional dashboard (backend + frontend, MongoDB)
- Hybrid pixel art: AI-generated images via Gemini Nano Banana + CSS/SVG neon frames
- Complete animations (dashed line flow, flickering windows, ERROR blink, radar spin, signal rings)
- Clickable factories that open a detail Inspector panel
- Functional Démarrer/Pause/Reprendre/Stop/Maj Mémoire/Exporter Logs buttons
- Dynamic real-time simulated data (counters evolving every 2.5s)
- French UI

## Architecture
- **Backend** (FastAPI + MongoDB, port 8001):
  - `factories_data.py` — static metadata for 10 factories (HQ + 9 usines).
  - `image_generator.py` — Gemini Nano Banana (`gemini-3.1-flash-image-preview`) via `emergentintegrations`. Per-factory prompt produces 1024×1024 isometric pixel art.
  - `server.py` — REST API:
    - `GET /api/factories`, `GET /api/factories/{id}`
    - `GET /api/state` (KPIs, system, business, user, factory_status)
    - `GET /api/logs`, `/api/activity`, `/api/objectives`
    - `POST /api/simulation/action` (start, pause, resume, stop, memory, export)
    - `GET /api/factories/{id}/image-status`
    - `POST /api/factories/{id}/generate-image` (cached on disk)
    - `GET /api/factories/{id}/image` (auto-detects JPEG vs PNG)
  - Background async simulation loop ticks every 2.5s — mutates KPIs, system metrics, charge, occasional Debug status flip, logs, activity.
  - In-memory state (`SimulationState`) + MongoDB persistence of actions.

- **Frontend** (React 19 + Tailwind, port 3000):
  - `SimulationContext` polls `/api/state`, `/api/logs`, `/api/activity`, `/api/objectives` every 2s; manages selected factory id + image readiness map; triggers actions and toasts.
  - `Dashboard` page composition:
    - `TopBar` — logo, mode indicator, 6 action buttons, battery + clock
    - `LeftSidebar` — 10 nav items, system health bars, Tom Kim profile with XP bar
    - `KPIBar` — 4 tiles with animated sparklines (rolling history)
    - `FactoryNetwork` — absolute-positioned cards + SVG layer with 16 animated dashed connections; corner decorations
    - `FactoryCard` — pixel-art image (or fallback Lucide icon), animated status pill, per-factory overlays (HQ flickering windows, Analyse radar, Follow-up signal rings, Debug ERROR blink)
    - `RightSidebar` — Inspector panel (selected factory details, charge bar), recent logs, business level progression
    - `BottomPanel` — live activity feed, performance bars (CPU/Mémoire/Disque/Réseau with animated bars), daily objectives with progress
  - Cyberpunk theme: Chakra Petch (display), JetBrains Mono (body), VT323 (pixel). Pure black background, neon accents per factory.

## What's Been Implemented (2026-02 / iteration 1)
- ✅ 10 factories with AI-generated pixel art (cached on disk)
- ✅ Animated SVG neon connection network
- ✅ Real-time KPI/log/activity simulation
- ✅ Click-to-inspect factory detail panel
- ✅ Functional action buttons with toasts
- ✅ Complete sidebar + bottom panel + top bar
- ✅ Cyberpunk neon dark theme with scanlines, grid background, animated effects
- ✅ 100% backend test coverage (29/29) + frontend visual validation (37/37)

## Persona
"Tom Kim" — Mission Control operator monitoring an AI agent factory network that runs B2B prospection campaigns (LinkedIn → analyse → scoring → mails → validation → follow-up).

## Test Credentials
N/A (no auth in current version).

## Prioritized Backlog
### P0 (foundational)
- All above is complete.

### P1 (next phase)
- Real factory drill-down pages (Prospects list, Emails inbox, Logs viewer, Mémoire explorer) reachable via left nav.
- Persist KPIs across backend restarts (MongoDB time-series).
- Multi-campaign support (currently single global state).

### P2 (polish)
- User authentication (Emergent Google Auth) + per-user dashboards.
- Configurable factory modules (swap LLM model per factory).
- Real LLM-powered email generation for the Mail factory.
- Webhook integration to send validated emails through SendGrid / Resend.
- Mobile-responsive layout (currently desktop-first).
- Pre-generate factory images during backend startup so first paint never shows placeholders.
- Convert Gemini JPEG → PNG via Pillow for clean format consistency.

## Run
- Backend: `sudo supervisorctl restart backend` (auto via supervisor)
- Frontend: `sudo supervisorctl restart frontend`
- Backend logs: `/var/log/supervisor/backend.*.log`
- Frontend logs: `/var/log/supervisor/frontend.*.log`
