# Kung Fu Counter Workflows

This directory contains agentic workflows for developing and maintaining the Kung Fu Counter app.

## Available Workflows

### 1. Develop Workflow (`develop-workflow.js`)

The main workflow for implementing features, bug fixes, and improvements.

**Usage:**
```bash
# Run the develop workflow
workflow develop --script develop-workflow.js --args '{"request": "add a new scoring type"}'

# Or with a specific request
workflow develop --script develop-workflow.js --args '{"request": "fix the timer bug"}'
```

**Workflow Phases:**

1. **Analyze** - Analyzes the request and identifies files to modify
2. **Plan** - Creates a detailed implementation plan
3. **Implement** - Executes the plan (simulated for now)
4. **Verify** - Reviews changes across multiple dimensions:
   - Correctness (bugs, logic errors)
   - Maintainability (code quality, organization)
   - UI/UX (usability, accessibility, responsiveness)
   - Performance (load times, efficiency)

**Key Principles Enforced:**
- Vanilla HTML/CSS/JS only (no frameworks)
- Preserve localStorage keys: `kungfuCounter`, `matchHistory`
- Maintain all keyboard shortcuts
- Preserve responsive design
- All UI text in Spanish
- Logo upload uses FileReader (base64)
- Timer uses setInterval (1000ms)
- Audio uses Web Audio API (no external files)

## Project Context

### File Structure
```
/Users/wilde/projects/artai-counter/
├── counter.html          # Single HTML page with all UI sections
├── counter.css           # All styling (responsive, no frameworks)
├── counter.js            # All application logic (vanilla JS)
├── AGENTS.md             # Project context for agents
├── .claude/workflows/    # Workflow definitions
│   ├── develop-workflow.js
│   └── README.md
├── images/
│   ├── counter.jpeg      # Screenshot/preview
│   └── logo_fed.png      # Federation logo
└── .git/                 # Git repo
```

### Core Features
- **Scoring System**: +1, +3, Warning (W) points; -1, -3, -Warning penalties
- **Timer**: Auto-switching between round/rest modes with beep
- **History**: Match history with CSV export
- **Responsive Design**: Works on 480px–2200px+
- **Keyboard Shortcuts**: All major actions accessible via keyboard
- **Data Persistence**: localStorage for state and history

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
| `F` | End match & save to history |

## How to Use the Workflow

### 1. Feature Development
```bash
workflow develop --script develop-workflow.js --args '{"request": "add a 2-point scoring option"}'
```

### 2. Bug Fixing
```bash
workflow develop --script develop-workflow.js --args '{"request": "fix the timer not switching modes"}'
```

### 3. Refactoring
```bash
workflow develop --script develop-workflow.js --args '{"request": "extract scoring logic into separate functions"}'
```

### 4. Documentation Updates
```bash
workflow develop --script develop-workflow.js --args '{"request": "update AGENTS.md with new features"}'
```

## Workflow Output

The workflow returns a structured result with:
- `status`: 'success' or 'failed'
- `analysis`: What files need to be modified
- `plan`: Step-by-step implementation plan
- `implementationResults`: What was implemented
- `reviewResults`: Findings from verification phase

## Customization

### Adding New Review Dimensions
To add a new review dimension, modify the `REVIEW_DIMENSIONS` array in the workflow:

```javascript
{
  key: 'security',
  prompt: `Review the changes for security issues. Check:
- XSS prevention in user input
- localStorage data validation
- File upload security
- Input sanitization

Report security issues with file path, line number, and severity.`
}
```

### Modifying Implementation Strategy
The current implementation is simulated. To make it real:

1. Replace the simulation with actual implementation agents
2. Use the `Edit` tool to make changes to files
3. Add proper error handling and validation

## Testing

The workflow includes verification steps that check:
- Correctness of scoring logic
- Timer functionality
- History management
- Responsive design
- Performance considerations

## Best Practices

1. **Always test with actual browser** after workflow completion
2. **Check localStorage persistence** - state should survive refresh
3. **Verify keyboard shortcuts** work as expected
4. **Test on multiple screen sizes** (mobile, tablet, desktop)
5. **Export CSV** to verify history functionality
6. **Test with edge cases** (empty history, max scores, etc.)

## Troubleshooting

### Common Issues
- **Workflow fails**: Check for important findings in the review phase
- **Changes not applied**: Ensure the implementation phase completed successfully
- **Keyboard shortcuts broken**: Verify no JavaScript errors in console
- **localStorage not working**: Check browser settings and permissions

### Debug Mode
Add `--debug` flag to see detailed logs:
```bash
workflow develop --script develop-workflow.js --args '{"request": "debug"}' --debug
```
