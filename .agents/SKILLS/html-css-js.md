# Skill: HTML + CSS + JavaScript (Vanilla)

## Description
Guidelines for working with this project's vanilla HTML/CSS/JS stack. No frameworks, no build tools, no bundlers. Pure browser-native code only.

---

## Rules

### HTML
- Use semantic HTML5 elements where appropriate (`header`, `main`, `section`, `article`, `footer`, etc.)
- All user-facing text must be in **Spanish**
- Use `contenteditable="true"` for inline-editable fields (names, weight, category, logo text)
- Keep all UI in a single HTML file (`counter.html`) unless a new page is explicitly requested
- Use `id` attributes for JavaScript targeting; use `class` for styling
- Include proper `lang="es"` and `meta charset="UTF-8"`
- Link CSS with `<link rel="stylesheet" href="counter.css">`
- Link JS with `<script src="counter.js"></script>` at the end of `<body>`
- Modal overlays use `.modal-overlay` with `.active` class to toggle visibility

### CSS
- **No CSS frameworks** (no Bootstrap, Tailwind, etc.) — all custom styling
- Use `rem` units for scalability (base `html { font-size: 16px }`)
- Maintain responsive breakpoints: 480px, 768px, 1200px, 1400px, 1800px, 2200px
- Use Flexbox for layouts, CSS Grid for tabular/history layouts
- Use CSS transitions (`transition: all 0.2s`) for hover/active button feedback
- Color palette:
  - Blue player: `#0000CC` (background), `#000080` (border)
  - Red player: `#CC0000` (background), `#8B0000` (border)
  - Rest mode: `#FF8800`
  - Background: `linear-gradient(135deg, #0a1929 0%, #1a3a52 50%, #0a1929 100%)`
  - White cards/panels on dark background
- Use `box-sizing: border-box` universally
- Avoid `!important` unless overriding existing styles
- Modal overlays: `display: none` default, `display: flex` when `.active`

### JavaScript
- **No JS frameworks** (no React, Vue, Angular, jQuery) — vanilla ES6+ only
- Use `const` and `let`; avoid `var`
- Use arrow functions where appropriate
- Use template literals (backticks) for string interpolation
- All game state lives in module-level variables at the top of `counter.js`
- **Do NOT use `localStorage` keys other than `kungfuCounter` and `matchHistory`**
- Auto-save state every 2 seconds via `setInterval(saveState, 2000)`
- Keyboard event listeners on `document` for global shortcuts
- Stop event propagation (`e.stopPropagation()`) on editable fields to prevent shortcut conflicts
- Timer uses `setInterval(() => {}, 1000)` — acceptable precision for this use case
- Audio uses Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`) — no external audio files
- File upload uses `FileReader.readAsDataURL()` to store images as base64
- CSV export uses `Blob` + `URL.createObjectURL()` + temporary `<a>` element
- Modals close on outside click via `e.target === this` check
- Use `Math.max(0, ...)` to prevent negative scores/penalties
- Confirm dialogs (`confirm()`) for destructive actions (reset, clear history)

### Browser APIs Commonly Used
- `localStorage` (getItem, setItem, removeItem)
- `FileReader` (readAsDataURL)
- `AudioContext` / `webkitAudioContext`
- `Blob`
- `URL.createObjectURL`

### File Organization
- `counter.html` — All markup
- `counter.css` — All styles
- `counter.js` — All logic
- `images/` — Static assets (logos, screenshots)
- Keep the flat structure; do not introduce `src/`, `dist/`, `assets/` directories unless explicitly requested

### Testing
- Open `counter.html` directly in a browser (no server required)
- Test keyboard shortcuts thoroughly — they are critical for live match operation
- Test responsive layout at multiple viewport widths
- Test `localStorage` persistence by refreshing the page
- Test logo upload with different image formats
- Test timer auto-switch between combat and rest modes
- Test CSV export by checking downloaded file contents

### Performance
- This is a lightweight app; avoid premature optimization
- Do NOT add build tools, bundlers, transpilers, or package managers
- Do NOT add external CDN dependencies unless absolutely necessary
- Keep the single-file-per-concern architecture

### Accessibility
- Buttons should have clear visual feedback (hover, active states)
- Editable fields should have `outline: none` but ensure focus is visible via other means
- Consider adding `aria-label` attributes if adding new interactive elements

---

## Common Patterns

### Adding a New Player Action
```javascript
function newAction(player) {
    if (player === 'blue') {
        // modify blue state
    } else {
        // modify red state
    }
    updateScoreDisplay();
    updatePenaltyDisplay();
}
```

### Adding a New Keyboard Shortcut
```javascript
document.addEventListener('keydown', function(event) {
    // Add after existing checks
    if (event.key === 'x') newAction('blue');
    if (event.key === 'm') newAction('red');
});
```

### Adding a New Modal
```html
<div class="modal-overlay" id="newModal">
    <div class="modal-content">
        <!-- content -->
        <div class="modal-buttons">
            <button class="modal-btn cancel-btn" onclick="closeNewModal()">Cancelar</button>
            <button class="modal-btn save-btn" onclick="saveNewModal()">Guardar</button>
        </div>
    </div>
</div>
```

```javascript
function openNewModal() {
    document.getElementById('newModal').classList.add('active');
}
function closeNewModal() {
    document.getElementById('newModal').classList.remove('active');
}
// Close on outside click
document.getElementById('newModal').addEventListener('click', function(e) {
    if (e.target === this) closeNewModal();
});
```

### Adding New State to localStorage
```javascript
// In saveState()
const state = {
    // ...existing fields
    newField: newVariable
};

// In loadState()
if (state.newField !== undefined) {
    newVariable = state.newField;
}
```
