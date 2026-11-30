# AGENTS.md — Context for Future Sessions

## Project Overview

**Name:** Contador Kung Fu (Kung Fu Counter)
**Purpose:** Digital scoreboard and timer for martial arts combat competitions
**Disciplines:** SanDa (Chinese kickboxing) and Shuai Jiao (Chinese wrestling)
**Organization:** Federación Galega de Kung Fu (Galician Kung Fu Federation)
**Language:** Spanish (Galicia, Spain)
**Type:** Static single-page client-side webapp — no backend, no build tools, no frameworks

---

## File Structure

```
/Users/wilde/projects/artai/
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
4. **Center Section** — Digital timer (`#timerDisplay`), mode indicator (`COMBATE`/`DESCANSO`), timer controls (Play/Pause/Reset/Hard Reset), weight class & category (both `contenteditable`)
5. **Red Player Section** (`#redPlayerName`, `#redScore`, `#redPenalties`) — Right side
6. **History Button** — Floating button (`#historyBtn`) to open match history
7. **History Modal** (`#historyModal`) — Past matches list + CSV download + clear history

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
- Auto-switching: At 0:00, beeps and switches between `COMBATE` and `DESCANSO`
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
| `R` | Reset timer |
| `Escape` | Soft reset match |
| `F` | End match & save to history (preserves settings) |

### Timer Controls (Center Section)
All timer buttons are circular, evenly sized, and use inline SVG icons for consistent cross-platform rendering:
- **▶ Play** (white, gray hover) — `title="Iniciar (Espacio)"`
- **⏸ Pause** (white, gray hover) — `title="Pausar (Espacio)"`
- **↻ Reset Timer** (white, gray hover) — `title="Reiniciar timer (R)"`
- **🔄 Hard Reset** (red `#ff4444`, darker red hover) — `title="Reiniciar todo"`
- **🏁 End Match** (green `#4CAF50`, darker green hover) — `title="Finalizar combate (F)"`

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
- **Auto-saved on End Match** (`endMatch()` / 🏁 button / `F` key) — always saves the current match
- **Auto-saved on Hard Reset** — also saves the current match before clearing all data
- Duplicate prevention via `currentMatchId` — same match cannot be saved twice
- History modal shows date, names, scores, penalties, weight, rounds
- **CSV Export:** Downloadable as `historial_combates_YYYY-MM-DD.csv`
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
| `resetMatch()` | Soft reset (Escape) — clears scores/timer/events, does NOT save |
| `hardReset()` | Full reset + save to history + reset ALL settings |
| `endMatch()` | End match + save to history, preserves settings for next match |
| `saveMatchToHistory()` | Push current match to history array (prevents duplicates via `currentMatchId`, includes duration & score events) |
| `openHistoryModal()` / `closeHistoryModal()` | History UI |
| `downloadHistoryCSV()` | Export history as CSV (includes `Cronología Puntos Azul/Rojo` and `Duración Combate` columns) |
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

- **SanDa (散打):** Chinese combat sport — full-contact kickboxing with punches, kicks, throws
- **Shuai Jiao (摔跤):** Chinese wrestling style
- **Scoring alignment:** 1-point techniques, 3-point techniques, warnings per standard SanDa/Shuai Jiao rules
- **Usage:** Referees/timekeepers at live competitions projected on large screens

---

## Typical Match Workflow

### Single Match
1. **Setup:** Open in browser, edit names/weight/category/logo if needed
2. **Timer Config:** Click timer display to set round/rest durations
3. **During Match:** Space to start timer, keyboard shortcuts for scoring
4. **End of Round:** Auto-beep + switch to rest mode
5. **End of Match:** Click 🏁 (End Match) or press `F` — match saved to history, scores/names/timer reset, settings preserved
6. **Post-Event:** Open history, download CSV with all results

### Tournament Workflow
1. **Setup once:** Set weight class, category, logo, and timer settings for the tournament
2. **Per Match:** Enter competitor names, run the match, press 🏁 or `F` to end and save
3. **Repeat:** Names and scores reset; weight/category/logo/timer settings stay the same
4. **Hard Reset (🔄):** Only when you want to reset ALL settings back to defaults
5. **Post-Event:** Open history, download CSV with all tournament results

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
- **Tournament workflow:** use `endMatch()` (🏁 button or `F` key) between matches to save results while keeping weight/category/logo/timer settings
