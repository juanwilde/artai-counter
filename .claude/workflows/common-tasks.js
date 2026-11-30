export const meta = {
  name: 'common-tasks',
  description: 'Common development tasks for the Kung Fu Counter app',
  phases: [
    { title: 'Task' }
  ]
}

/**
 * COMMON TASKS WORKFLOW
 * ======================
 * This workflow provides quick access to common development tasks.
 *
 * Usage:
 * - Add a new scoring type
 * - Fix a bug
 * - Refactor code
 * - Update documentation
 * - Add tests
 * - Optimize performance
 * - Improve accessibility
 */

import { agent } from '@anthropic-ai/agents-sdk'

/**
 * Main workflow implementation
 */
export async function main({ args }) {
  const task = args.task || 'improvement'

  console.log('🔧 Performing common task:', task)

  switch (task) {
    case 'add-scoring-type':
      return await addScoringType()
    case 'fix-bug':
      return await fixBug()
    case 'refactor':
      return await refactorCode()
    case 'update-docs':
      return await updateDocumentation()
    case 'add-tests':
      return await addTests()
    case 'optimize-performance':
      return await optimizePerformance()
    case 'improve-accessibility':
      return await improveAccessibility()
    default:
      return await generalImprovement(task)
  }
}

async function addScoringType() {
  console.log('🎯 Adding new scoring type...')

  const analysis = await agent(`Analyze what's needed to add a new scoring type to the Kung Fu Counter app.

Current scoring types:
- +1 point
- +3 points
- Warning (W) - adds 1 point to opponent
- -1 point
- -3 points
- -Warning (-W) - removes 1 point from opponent

Consider:
- Where to add the UI (player sections)
- How to modify the scoring logic
- Keyboard shortcut assignment
- History tracking
- CSV export format

Return a plan for adding a new scoring type with:
1. UI changes needed
2. Code changes needed
3. Keyboard shortcut suggestion
4. Testing strategy`, {
    label: 'scoring-analysis'
  })

  return {
    task: 'add-scoring-type',
    analysis,
    nextSteps: [
      'Update counter.html with new scoring buttons',
      'Modify counter.js scoring functions',
      'Add keyboard shortcut',
      'Update CSV export if needed',
      'Test on all screen sizes'
    ]
  }
}

async function fixBug() {
  console.log('🐛 Fixing bug...')

  const bugReport = await agent(`Analyze and fix a bug in the Kung Fu Counter app.

Common bugs to check for:
1. Timer not switching modes correctly
2. Warning points not adding to opponent
3. History not saving matches
4. Keyboard shortcuts not working
5. Responsive design breaking
6. localStorage not persisting
7. CSV export malformed
8. Audio not playing

Return:
1. Bug identification
2. Root cause analysis
3. Fix implementation
4. Testing steps`, {
    label: 'bug-fix'
  })

  return {
    task: 'fix-bug',
    bugReport,
    nextSteps: [
      'Identify the specific bug',
      'Locate the root cause',
      'Implement the fix',
      'Test the fix thoroughly',
      'Verify no regressions'
    ]
  }
}

async function refactorCode() {
  console.log('🔄 Refactoring code...')

  const refactoringPlan = await agent(`Analyze the Kung Fu Counter codebase for refactoring opportunities.

Areas to consider:
1. Scoring functions - could be more DRY
2. Timer functions - could be simplified
3. History management - could be more efficient
4. Event handlers - could be consolidated
5. CSS - could be more maintainable
6. JavaScript - could be more modular

Return a refactoring plan with:
1. Specific refactoring opportunities
2. Priority for each change
3. Implementation approach
4. Testing strategy`, {
    label: 'refactoring-plan'
  })

  return {
    task: 'refactor',
    refactoringPlan,
    nextSteps: [
      'Extract common scoring logic',
      'Simplify timer functions',
      'Improve error handling',
      'Add comments for clarity',
      'Test refactored code'
    ]
  }
}

async function updateDocumentation() {
  console.log('📚 Updating documentation...')

  const docUpdate = await agent(`Review and update the Kung Fu Counter documentation.

Current documentation:
- AGENTS.md has project context
- No inline code documentation
- No user guide
- No API documentation

Areas to update:
1. AGENTS.md - keep current
2. Inline comments in code
3. User guide for features
4. Keyboard shortcuts reference
5. Troubleshooting guide

Return a documentation update plan.`, {
    label: 'documentation'
  })

  return {
    task: 'update-docs',
    docUpdate,
    nextSteps: [
      'Add inline comments to complex functions',
      'Create user guide',
      'Update AGENTS.md with new features',
      'Add keyboard shortcuts cheat sheet',
      'Document the build process'
    ]
  }
}

async function addTests() {
  console.log('🧪 Adding tests...')

  const testPlan = await agent(`Plan tests for the Kung Fu Counter app.

Current testing: None
Areas to test:
1. Scoring logic (all types)
2. Timer functionality
3. History management
4. Keyboard shortcuts
5. Responsive design
6. localStorage persistence
7. CSV export
8. Modal interactions

Return a comprehensive test plan.`, {
    label: 'test-plan'
  })

  return {
    task: 'add-tests',
    testPlan,
    nextSteps: [
      'Create test suite structure',
      'Write unit tests for scoring',
      'Write integration tests for timer',
      'Test responsive design',
      'Add visual regression tests'
    ]
  }
}

async function optimizePerformance() {
  console.log('⚡ Optimizing performance...')

  const perfAnalysis = await agent(`Analyze performance of the Kung Fu Counter app.

Performance areas to check:
1. CSS efficiency
2. JavaScript execution
3. DOM manipulation
4. localStorage usage
5. Image loading
6. Timer precision
7. Event listeners

Return performance optimization recommendations.`, {
    label: 'performance-analysis'
  })

  return {
    task: 'optimize-performance',
    perfAnalysis,
    nextSteps: [
      'Optimize CSS selectors',
      'Reduce DOM updates',
      'Optimize localStorage usage',
      'Improve timer efficiency',
      'Add performance monitoring'
    ]
  }
}

async function improveAccessibility() {
  console.log('♿ Improving accessibility...')

  const a11yAnalysis = await agent(`Analyze accessibility of the Kung Fu Counter app.

Accessibility areas to check:
1. Keyboard navigation
2. Screen reader support
3. Color contrast
4. Focus management
5. ARIA labels
6. Semantic HTML
7. Responsive touch targets

Return accessibility improvement plan.`, {
    label: 'accessibility-analysis'
  })

  return {
    task: 'improve-accessibility',
    a11yAnalysis,
    nextSteps: [
      'Add ARIA labels to all controls',
      'Improve keyboard navigation',
      'Check color contrast ratios',
      'Add focus indicators',
      'Test with screen readers'
    ]
  }
}

async function generalImprovement(task) {
  console.log('💡 General improvement:', task)

  const improvement = await agent(`Plan and implement a general improvement for the Kung Fu Counter app.

Task: ${task}

Return a structured improvement plan with:
1. Analysis of current state
2. Proposed improvements
3. Implementation steps
4. Testing strategy`, {
    label: 'general-improvement'
  })

  return {
    task: 'general-improvement',
    improvement,
    nextSteps: improvement?.steps || ['Implement the improvement', 'Test thoroughly']
  }
}