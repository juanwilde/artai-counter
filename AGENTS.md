# AGENTS.md — Context for Future Sessions

## Project Overview

**Name:** Artai Shuai Jiao (`artai-shuaijiao`; formerly "Contador Kung Fu" / `artai-counter`)
**Purpose:** Digital scoreboard and timer for martial arts combat competitions
**Discipline:** Shuai Jiao (Chinese wrestling) only. Sanda was removed; old history entries may still have `combatMode: 'sanda'` and keep their label
**Organization:** Federación Galega de Kung Fu (Galician Kung Fu Federation)
**Language:** Spanish (Galicia, Spain)
**Type:** Static single-page client-side webapp — no backend, no build tools, no frameworks

---

## File Structure

```
/Users/juangonzalez/other/artai-shuaijiao/
├── counter.html          # Single HTML page with all UI sections
├── counter.css           # All styling (responsive, no frameworks)
├── counter.js            # All application logic (vanilla JS)
├── AGENTS.md             # Project context for agents
├── .agents/
│   └── SKILLS/
│       └── html-css-js.md  # Skill guidelines for this stack
├── images/
│   ├── counter.jpeg      # Screenshot/preview
│   └── logo_fed.png      # Federation logo
└── .git/                 # Git repo
```

**No package.json, no node_modules, no bundlers, no CSS/JS frameworks.**

---

## Technologies

- **HTML5** — semantic markup, `contenteditable` for inline editing
- **CSS3** — Flexbox, CSS Grid, media queries (480px–2200px+), CSS transitions, `rem` units
- **Vanilla JavaScript (ES6+)** — no frameworks
- **Browser APIs:** `localStorage`, `FileReader`, `AudioContext`, `Blob`, `URL.createObjectURL`

---

## UI Sections (all in `counter.html`)

1. **Timer Settings Modal** (`#timerModal`) — Configure round and rest durations
2. **Header** — Federation logo (click to upload custom image) + federation name (`contenteditable`)
3. **Blue Player Section** (`#bluePlayerName`, `#blueScore`, `#bluePenalties`) — Left side
4. **Center Section** — Digital timer (`#timerDisplay`), mode indicator (`COMBATE`/`DESCANSO`), timer controls (Play/Pause/Reset), weight class & category (both `contenteditable`)
5. **Red Player Section** (`#redPlayerName`, `#redScore`, `#redPenalties`) — Right side
6. **History Button** — Floating button (`#historyBtn`) to open match history
7. **History Modal** (`#historyModal`) — Past matches list + Excel (.xlsx) download + clear history

---

## Core Functionality

### Scoring System
- Two competitors: **Blue** (`AZUL`) and **Red** (`ROJO`)
- Points: +1, +3, Warning (W)
- Penalties: -1, -3, -Warning (-W)
- **Warning rule:** Each warning adds 1 point to the **opponent** automatically
- Score display: Large high-contrast numbers on colored backgrounds (blue/red)
- Penalty display: Small white boxes with warning count per player

### Timer
- Default round: 3 minutes
- Default rest: 1 minute
- Auto-switching: At 0:00, beeps and switches between round (`Asalto X/Y`) and `DESCANSO`
- **Match end** (`isLastRound()` / `finishMatch()`): no rest after the last round; timer stops at 0:00, `matchFinished = true`, Play/Pause (`#startBtn`, `#pauseBtn`) are `disabled` (grey) and Space does nothing until reset. `updateModeDisplay()` toggles them
  - Always ends after round 2 (`MAX_ROUNDS`), with no rest after it
  - Rest label is `DESCANSO · Asalto X/Y`
  - If tied when it ends, label shows `EMPATE · DECISIÓN DEL JUEZ`; once the judge adds the deciding point it changes to `FIN DEL COMBATE`
- Visual feedback: Orange background during rest, black during combat
- Round tracking: Tracks rounds completed

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `Q` | Blue +1 |
| `W` | Blue +3 |
| `E` | Blue Warning |
| `A` | Blue -1 |
| `S` | Blue -3 |
| `D` | Blue -Warning |
| `U` | Red +1 |
| `I` | Red +3 |
| `O` | Red Warning |
| `J` | Red -1 |
| `K` | Red -3 |
| `L` | Red -Warning |
| `Space` | Start/Pause timer |
| `Escape` | Open the reset modal (save match to history + reset counter). While any modal is open, Escape closes it and all other shortcuts are disabled |

### Timer Controls (Center Section)
All timer buttons are circular, evenly sized, and use inline SVG icons for consistent cross-platform rendering:
- **▶ Play** (white, gray hover) — `title="Iniciar (Espacio)"`
- **⏸ Pause** (white, gray hover) — `title="Pausar (Espacio)"`
- **🔄 Reset** (green `#4CAF50`, `.reset-all-btn`) — the ONLY reset. Opens `#saveAndResetModal`; confirming saves the match to history and zeroes the counter (scores, penalties, names, timer, round). Weight/category/logo/timer settings are kept.

The button row has a subtle dark rounded pill background (`rgba(0,0,0,0.25)`) for visual grouping.

### Editable Fields
- Competitor names
- Weight class (e.g., `-65kg`)
- Category (e.g., `mas`)
- Federation/logo text
- Logo image (click to upload via `FileReader`)

### Data Persistence (`localStorage`)
- **Auto-save:** Every 2 seconds
- **Key `kungfuCounter`:** Current match state (scores, penalties, names, weight/category, logo, timer settings)
- **Key `matchHistory`:** Array of past matches with full details + CSV export
- **Survives page refresh**

### Match History
- **Saved on Reset** (`confirmSaveAndReset()` → `saveCombatData()`) — the reset button / Escape stores the current match
- Empty matches (timer never started, no points/warnings) are NOT saved
- Duplicate prevention via `currentMatchId` — same match cannot be saved twice
- History modal shows date, combat mode, names, scores, penalties, weight, rounds
- **Excel Export:** `downloadHistoryXLSX()` → `historial_combates_YYYY-MM-DD.xlsx`. Generated in-browser with no library (`buildXlsx()` + store-only `createZip()`), so it works offline. Header row bold + frozen + autofilter; scores are numeric cells.
- Clear history option

---

## Data Models (localStorage JSON)

### Current State (`kungfuCounter`)
```javascript
{
  blueScore: number,
  redScore: number,
  bluePenalties: number,
  redPenalties: number,
  bluePlayerName: string,
  redPlayerName: string,
  weightClass: string,
  category: string,
  logoText: string,
  logoImage: string,       // base64 data URL
  roundTime: number,       // seconds
  restTime: number,        // seconds
  isRestMode: boolean,
  timeRemaining: number,   // seconds left in current round/rest
  roundsCompleted: number,
  currentRound: number,
  matchFinished: boolean,  // last round ended; timer blocked until reset
  currentMatchId: string,  // unique ID to prevent duplicate history entries
  scoreEvents: Array,      // timeline of scoring events for current match
  matchStartTime: number,  // timestamp when match timer first started (ms)
  matchEndTime: number     // timestamp when match ended (ms)
}
```

### Match History (`matchHistory`) — Array of:
```javascript
{
  matchId: string,         // unique ID to prevent duplicate saves
  date: string,            // ISO 8601
  combatMode: string,      // always 'shuaijiao' (COMBAT_MODE); older entries may be 'sanda' or missing
  bluePlayerName: string,
  redPlayerName: string,
  blueScore: number,
  redScore: number,
  bluePenalties: number,
  redPenalties: number,
  weightClass: string,
  category: string,
  roundTime: number,
  restTime: number,
  roundsCompleted: number,
  matchDuration: string,   // "M:SS" total combat duration (null if never started)
  blueScoreEvents: Array,  // timeline of blue scoring events
  redScoreEvents: Array    // timeline of red scoring events
}
```

---

## Key Functions in `counter.js`

| Function | Purpose |
|----------|---------|
| `init()` | Initialize displays and setup listeners |
| `addPoints(player, points)` | Add points to a player + record score event |
| `removePoints(player, points)` | Remove points (min 0) + record score event |
| `addWarning(player)` | Add warning + 1 point to opponent + record score event |
| `removeWarning(player)` | Remove warning - 1 point from opponent + record score event |
| `recordScoreEvent(player, pointsChange)` | Append a timestamped scoring event to `scoreEvents` |
| `startTimer()` | Start countdown interval + record `matchStartTime` on first start |
| `pauseTimer()` | Stop interval |
| `resetTimer()` | Reset to round time |
| `autoSwitchMode()` | Toggle combat/rest at 0:00 |
| `playBeep()` | Web Audio API beep |
| `openTimerModal()` / `closeTimerModal()` / `saveTimerSettings()` | Timer config UI |
| `saveState()` / `loadState()` | localStorage persistence |
| `showSaveAndResetModal()` / `confirmSaveAndReset()` | The single reset: save match to history + reset counter, preserving settings |
| `saveCombatData()` | Push current match to history (skips empty matches, prevents duplicates via `currentMatchId`, includes duration, combat mode & score events) |
| `openHistoryModal()` / `closeHistoryModal()` | History UI |
| `downloadHistoryXLSX()` | Export history as .xlsx (adds `Modalidad` and `Ganador`; includes `Cronología Puntos Azul/Rojo` and `Duración Combate`) |
| `buildXlsx()` / `createZip()` / `crc32()` | Dependency-free .xlsx writer |
| `formatScoreEvents(events)` | Format event array into human-readable timeline string |
| `clearHistory()` | Delete all history |
| `setupLogoUpload()` | File input + FileReader for logo |
| `setupPlayerNameEditing()` | contenteditable blur save |
| `setupHistoryButton()` | History button click listener |

---

## CSS Architecture (`counter.css`)

- **Reset:** Universal `* { margin: 0; padding: 0; box-sizing: border-box }`
- **Root font-size:** Scales with viewport via media queries (10px at 480px, up to 24px at 2200px+)
- **Layout:** Flexbox for main content, CSS Grid for history item details
- **Responsive breakpoints:** 480px, 768px, 1200px, 1400px, 1800px, 2200px
- **Colors:** Blue `#0000CC`, Red `#CC0000`, Rest orange `#FF8800`, Dark background gradient
- **No CSS frameworks** — all custom styling

---

## Martial Arts Context

- **Shuai Jiao (摔跤):** Chinese wrestling style
- **Scoring alignment:** 1-point techniques, 3-point techniques, warnings per standard Shuai Jiao rules
- **Usage:** Referees/timekeepers at live competitions projected on large screens

---

## Typical Match Workflow

### Single Match
1. **Setup:** Open in browser, edit names/weight/category/logo if needed
2. **Timer Config:** Click timer display to set round/rest durations
3. **During Match:** Space to start timer, keyboard shortcuts for scoring
4. **End of Round:** Auto-beep + switch to rest mode
5. **End of Match:** Click the green reset button or press `Escape`, then confirm — match saved to history, scores/names/timer reset, settings preserved
6. **Post-Event:** Open history, download Excel (.xlsx) with all results

### Tournament Workflow
1. **Setup once:** Set weight class, category, logo, and timer settings for the tournament
2. **Per Match:** Enter competitor names, run the match, press the reset button or `Escape` to save and reset
3. **Repeat:** Names and scores reset; weight/category/logo/timer settings stay the same
4. **Post-Event:** Open history, download Excel (.xlsx) with all tournament results

---

## Git History (Recent)

| Commit | Description |
|--------|-------------|
| `0cca66e` | Add results list |
| `a2be443` | Allow edit logo |
| `afa5c50` | Make category and logo text editable |
| `002f50e` | Update penalty boxes position |
| `e232a74` | Make it responsive |

---

## Distribution & Updates

See `PUBLICAR.md`. Users get a `.zip`; the app checks for a newer version on start-up.
- `APP_VERSION` (top of `counter.js`) is the single source of the version. **Do not bump by hand** — the release Action does it, together with the `?v=` query strings in `counter.html`
- The repo `juanwilde/artai-shuaijiao` (renamed from `artai-counter`) is **public**; it hosts both `version.json` (on `main`) and the Releases with the zip
- **Rename compatibility:** installs ≤ 1.4.x poll `raw.githubusercontent.com/juanwilde/artai-counter/...` and download `.../artai-counter/releases/latest/download/artai-counter.zip`; GitHub redirects the old repo, and `build.sh` + `release.yml` also attach a copy named `artai-counter.zip` to every Release. Keep that copy while 1.4.x installs exist, and never create a new repo named `artai-counter`
- `checkForUpdates()` fetches `version.json` via raw.githubusercontent (CORS `*`, works from `file://`). Newer → `#updateBanner` (bottom-left) linking to `releases/latest/download/artai-shuaijiao.zip`. Errors/offline are ignored silently
- Banner dismissal is not persisted (only `kungfuCounter`/`matchHistory` localStorage keys are allowed)
- Version shown in the history modal (`#appVersion`)
- Release: GitHub Action `.github/workflows/release.yml` (manual, on `main`, input `version` + `notes`) → `.github/release/build.sh` (bump + zip into `dist/`, git-ignored) → writes `version.json` → commit + tag on `main` → `gh release create` with the zip. Uses `github.token`, no secrets
- Git identity for this repo is the personal account (`juanwilde`, personal email, SSH host alias `github-personal`) — never the work account
- Zip (`artai-shuaijiao.zip`, folder `artai-shuaijiao/`) contents: `counter.html`, `counter.css`, `counter.js`, `manual.html`, `crear-acceso-directo.bat`, `images/logo_fed.png`, `images/logo_artai.ico`, `images/manual/`, `LEEME.txt` (from `.github/release/LEEME.txt`)
- `crear-acceso-directo.bat` (Windows, CRLF via `.gitattributes`) creates the Desktop shortcut "Artai Shuai Jiao" → `counter.html` with icon `images/logo_artai.ico` (PowerShell + `WScript.Shell`, same approach as `artai-competicion`). `images/logo_artai.jpg`/`.ico` are copies of `artai-competicion/img/` (regenerate the .ico with `sips -s format ico --resampleWidth 256 images/logo_artai.jpg --out images/logo_artai.ico`)
- Moving from the old `artai-counter/` folder keeps the history: Chrome/Edge share one localStorage origin for all `file://` pages
- `manual.html` is the end-user manual (Spanish) with screenshots in `images/manual/`. **Keep it in sync** when behaviour or UI changes; screenshots are 1600×900 captures (full screens as .jpg, details as .png); regenerate them with `.github/manual/capture.js` (instructions in its header)
- Users may be on Windows: anything user-facing must work by double-clicking `counter.html` in Chrome/Edge, no installs

## Notes for Agents

- **Do NOT introduce build tools or frameworks** — keep it vanilla HTML/CSS/JS
- **Preserve `localStorage` keys:** `kungfuCounter` and `matchHistory`
- **Preserve keyboard shortcuts** — they are critical for live match operation
- **Maintain responsive design** — used on projectors and various screen sizes
- **Spanish UI language** — all user-facing text is in Spanish
- **Logo upload uses `FileReader.readAsDataURL()`** — stored as base64 in localStorage
- **Timer uses `setInterval` every 1000ms** — not a high-precision timer but sufficient for this use case
- **Audio uses Web Audio API** (`AudioContext` + oscillator) — no external audio files
- **No server-side code** — everything runs in the browser
- **`timeRemaining` and `roundsCompleted` are persisted** — timer state survives page refresh
- **`currentMatchId` prevents duplicate history entries** — same match cannot be saved twice
- **Single reset only:** there is one reset (save + reset counter). Do not reintroduce timer-only or hard-reset buttons unless asked
- **Export is .xlsx, not CSV** — keep it dependency-free (no SheetJS/CDN); the app must work offline
