# Kung Fu Counter Workflow Quick Reference

## Quick Start

```bash
# Run develop workflow
workflow develop --script develop-workflow.js --args '{"request": "your request here"}'

# Run common task
workflow develop --script common-tasks.js --args '{"task": "add-scoring-type"}'
```

## Common Tasks

### 1. Add New Scoring Type
```bash
workflow develop --script common-tasks.js --args '{"task": "add-scoring-type"}'
```

### 2. Fix Bug
```bash
workflow develop --script common-tasks.js --args '{"task": "fix-bug"}'
```

### 3. Refactor Code
```bash
workflow develop --script common-tasks.js --args '{"task": "refactor"}'
```

### 4. Update Documentation
```bash
workflow develop --script common-tasks.js --args '{"task": "update-docs"}'
```

## Example Requests

### Feature Requests
- "Add a 2-point scoring option"
- "Add match statistics display"
- "Add JSON export for history"
- "Add sound effects for scoring"

### Bug Fixes
- "Fix timer not switching modes"
- "Fix warning points not adding to opponent"
- "Fix history not saving matches"
- "Fix keyboard shortcuts not working"

### Improvements
- "Improve mobile responsiveness"
- "Improve accessibility"
- "Optimize performance"
- "Add more keyboard shortcuts"

## Key Principles

✅ **DO**
- Keep vanilla HTML/CSS/JS
- Preserve localStorage keys
- Maintain keyboard shortcuts
- Keep responsive design
- All UI text in Spanish

❌ **DON'T**
- Use frameworks or build tools
- Break existing functionality
- Change localStorage keys
- Remove keyboard shortcuts
- Change UI language

## File Structure

```
.claude/workflows/
├── develop-workflow.js    # Main workflow
├── common-tasks.js       # Common tasks
├── example.js            # Examples
├── README.md             # Full documentation
└── QUICK-REFERENCE.md    # This file
```

## Testing Checklist

After running workflow:

- [ ] Test in browser
- [ ] Check localStorage persistence
- [ ] Verify keyboard shortcuts
- [ ] Test responsive design
- [ ] Export CSV history
- [ ] Test on mobile device
- [ ] Check for console errors

## Troubleshooting

### Workflow Fails
- Check for important findings in review phase
- Fix bugs before continuing

### Changes Not Applied
- Ensure implementation phase completed
- Check file permissions

### Keyboard Shortcuts Broken
- Verify no JavaScript errors
- Check event listener setup

### localStorage Not Working
- Check browser settings
- Verify localStorage keys are correct

## Next Steps

1. Try running a simple task:
   ```bash
   workflow develop --script common-tasks.js --args '{"task": "add-scoring-type"}'
   ```

2. Check the workflow output for detailed analysis

3. Implement the suggested changes manually

4. Test thoroughly in browser