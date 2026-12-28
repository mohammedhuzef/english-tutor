# VocaLoom — Voice-First English Communication Tutor

VocaLoom is a voice-first, English-only communication tutor built with **React, TypeScript, and Vite**. It uses the browser **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition` + `speechSynthesis`) so learners speak naturally and hear every tutor response aloud, backed by a **deterministic offline coaching engine** and an **optional server-side OpenAI-compatible adapter**.

## Key Features

- **Voice-First Studio**: Continuous English speech recognition with live interim captions, automatic mic suspension while the tutor speaks, clear microphone permission handling, voice/accent selection, adjustable playback speed (`0.75x`–`1.3x`), and tutor voice mute/unmute toggle.
- **Live Conversation Friend**: Adaptive conversation driven by category-filterable **Topic Cards** and interactive **Role-Play Scenarios**, complete with tutor follow-up questions, speaking hints, turn audio replay, gentle phrasing recasts, session timer, and Pause / Resume / End & Save controls.
- **Grammar Coach**: Analyzes spoken English for grammar issues, filler words, vocabulary collocation upgrades, fluency/pacing (WPM & lexical diversity), and targeted pronunciation practice—speaks corrections aloud, offers shadowing models, copy-corrected output, and supports a full **Retry Correction** loop.
- **CEFR Progress & Level Assessment**: Interactive 4-step voice-first CEFR placement check with progress bar, learner profile preferences, CEFR proficiency ladder (`A1`–`C2`), skill breakdown, streaks, editable goals, 7 achievement milestones, clickable vocabulary pronunciation, clipboard progress summary export, lesson recommendations, and persistent `localStorage` session summaries.
- **Deterministic Offline Engine + Optional Server AI Adapter**: Runs 100% offline with zero API keys. When configured on the server via environment variables, an optional Node adapter (`server/index.mjs`) connects to any OpenAI-compatible `/chat/completions` endpoint without exposing secrets to the browser.

## Getting Started

```bash
npm install
npm run dev
```

Open the local Vite URL in **Google Chrome** or **Microsoft Edge** (recommended for full Web Speech API support).

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite frontend dev server (uses deterministic offline engine unless AI server is running) |
| `npm run server` | Start optional server-side OpenAI-compatible API adapter on port `8787` |
| `npm run test` | Run Vitest unit tests once |
| `npm run lint` | Run `oxlint` across the codebase |
| `npm run build` | Type-check (`tsc -b`) and create production bundle in `dist/` |

## Optional Server-Side AI Provider Setup

By default, VocaLoom runs entirely offline and displays **Offline Coaching Engine** in the header. To enable the optional server-side OpenAI-compatible adapter:

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set `OPENAI_API_KEY` (and optionally `OPENAI_BASE_URL`, `OPENAI_MODEL`, `OPENAI_PROVIDER_LABEL`) in `.env`.
   - Never prefix secret keys with `VITE_`; secrets stay strictly on the server process.
3. Run both the server adapter and Vite dev server in separate terminals:
   ```bash
   npm run server
   npm run dev
   ```
4. The header badge automatically reflects **AI Active** only when `/api/status` confirms server configuration (and `/api/health` exposes basic server liveness). If the server is unreachable or unconfigured, VocaLoom transparently uses the deterministic offline engine.

## Browser Support & Microphone Notes

- **Best Experience (Chrome / Edge Desktop & Android)**: Full support for continuous `SpeechRecognition` (`webkitSpeechRecognition`) and multi-voice `speechSynthesis`.
- **Safari (macOS / iOS)**: Supports `speechSynthesis` and partial `webkitSpeechRecognition`; continuous restarts may prompt permissions cleanly.
- **Firefox / Headless / Blocked Mic**: Firefox does not enable Web Speech `SpeechRecognition` by default. VocaLoom detects this immediately, displays an honest **Browser Support Notice**, and offers a **Voice-Free Fallback** modal (not required when mic works) so every coaching and conversation flow remains accessible.
- **Keyboard Shortcuts**:
  - `Tab` / `Shift+Tab`: Navigate all controls with high-contrast focus rings.
  - `M` (outside text inputs): Toggle **Start / Stop Listening**.
  - `Escape`: Close the Voice-Free Fallback modal.
  - `Space` / `Enter` on the Acoustic Orb: Toggle voice capture or stop tutor playback.
