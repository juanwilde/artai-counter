export const meta = {
  name: 'example',
  description: 'Example of using the develop workflow',
  phases: [
    { title: 'Example' }
  ]
}

/**
 * EXAMPLE WORKFLOW USAGE
 * =======================
 * This shows how to use the develop workflow for common tasks.
 */

/**
 * Example 1: Add a 2-point scoring option
 */
export function addTwoPointScoring() {
  return {
    name: 'Add 2-point scoring',
    description: 'Add a 2-point scoring option for both players',
    workflow: 'develop',
    script: 'develop-workflow.js',
    args: {
      request: 'Add a 2-point scoring option to both players. Include UI buttons, keyboard shortcut (T for blue, Y for red), and update the scoring logic. Ensure it works with the warning system and is included in history tracking.'
    },
    expectedOutput: {
      status: 'success',
      filesModified: ['counter.html', 'counter.js'],
      newFeatures: [
        '2-point buttons in player sections',
        'Keyboard shortcuts T (blue) and Y (red)',
        'Updated scoring logic to handle 2 points',
        'History tracking for 2-point events'
      ]
    }
  }
}

/**
 * Example 2: Fix timer switching bug
 */
export function fixTimerSwitching() {
  return {
    name: 'Fix timer switching',
    description: 'Fix the timer not switching between round and rest modes',
    workflow: 'develop',
    script: 'develop-workflow.js',
    args: {
      request: 'Fix the timer auto-switching bug. When the timer reaches 0:00, it should beep and switch between COMBATE and DESCANSO modes. Currently it gets stuck. Check the autoSwitchMode function and ensure it properly updates the mode display and timer background color.'
    },
    expectedOutput: {
      status: 'success',
      filesModified: ['counter.js'],
      bugFix: 'Timer now properly switches between round and rest modes with visual feedback'
    }
  }
}

/**
 * Example 3: Improve mobile responsiveness
 */
export function improveMobileResponsiveness() {
  return {
    name: 'Improve mobile responsiveness',
    description: 'Enhance the app for mobile devices',
    workflow: 'develop',
    script: 'develop-workflow.js',
    args: {
      request: 'Improve mobile responsiveness for the Kung Fu Counter app. Currently works on 480px+ but needs better mobile experience. Focus on: larger touch targets, better layout for small screens, improved modal visibility, and ensure all controls are easily accessible on touch devices. Test on 320px-480px screens.'
    },
    expectedOutput: {
      status: 'success',
      filesModified: ['counter.css', 'counter.html'],
      improvements: [
        'Larger button sizes for touch',
        'Improved layout for small screens',
        'Better modal positioning',
        'Optimized font sizes'
      ]
    }
  }
}

/**
 * Example 4: Add match statistics
 */
export function addMatchStatistics() {
  return {
    name: 'Add match statistics',
    description: 'Add statistics display for current match',
    workflow: 'develop',
    script: 'develop-workflow.js',
    args: {
      request: 'Add match statistics display to the center section. Show: total points scored by each player, number of warnings, time elapsed in current round, and round number. Make it visually distinct but not distracting. Update when scores change or timer updates.'
    },
    expectedOutput: {
      status: 'success',
      filesModified: ['counter.html', 'counter.css', 'counter.js'],
      newFeatures: [
        'Statistics display in center section',
        'Real-time updates during match',
        'Clean, non-distracting design'
      ]
    }
  }
}

/**
 * Example 5: Export history to JSON
 */
export function addJsonExport() {
  return {
    name: 'Add JSON export',
    description: 'Add JSON export option for match history',
    workflow: 'develop',
    script: 'develop-workflow.js',
    args: {
      request: 'Add JSON export functionality to the history modal. Add a "Exportar JSON" button that downloads the match history as a JSON file. Include all match data including score events, timestamps, and match details. The JSON should be properly formatted and include UTF-8 BOM for proper character handling.'
    },
    expectedOutput: {
      status: 'success',
      filesModified: ['counter.html', 'counter.js'],
      newFeatures: [
        'JSON export button in history modal',
        'Downloadable JSON file',
        'Complete match data export'
      ]
    }
  }
}

/**
 * Example usage with common tasks workflow
 */
export function useCommonTasks() {
  return {
    name: 'Common tasks example',
    description: 'Using the common tasks workflow',
    workflow: 'common-tasks',
    script: 'common-tasks.js',
    args: {
      task: 'add-scoring-type'
    },
    expectedOutput: {
      status: 'success',
      analysis: 'Detailed analysis of adding new scoring type',
      nextSteps: [
        'Update counter.html with new scoring buttons',
        'Modify counter.js scoring functions',
        'Add keyboard shortcut',
        'Update CSV export if needed',
        'Test on all screen sizes'
      ]
    }
  }
}

/**
 * Run multiple examples in parallel
 */
export function runMultipleExamples() {
  return [
    addTwoPointScoring(),
    fixTimerSwitching(),
    improveMobileResponsiveness()
  ]
}

/**
 * Example of custom workflow configuration
 */
export const customWorkflowConfig = {
  name: 'kung-fu-counter-development',
  description: 'Custom workflow for Kung Fu Counter development',
  phases: [
    { title: 'Setup' },
    { title: 'Development' },
    { title: 'Testing' },
    { title: 'Deployment' }
  ],
  tasks: [
    {
      name: 'Code Review',
      type: 'review',
      files: ['counter.html', 'counter.css', 'counter.js'],
      checks: ['correctness', 'performance', 'security']
    },
    {
      name: 'Responsive Test',
      type: 'test',
      screens: ['320px', '480px', '768px', '1200px', '1800px']
    },
    {
      name: 'Keyboard Shortcut Test',
      type: 'test',
      shortcuts: Object.keys({
        'Q': 'Blue +1',
        'W': 'Blue +3',
        'E': 'Blue Warning',
        'A': 'Blue -1',
        'S': 'Blue -3',
        'D': 'Blue -Warning',
        'U': 'Red +1',
        'I': 'Red +3',
        'O': 'Red Warning',
        'J': 'Red -1',
        'K': 'Red -3',
        'L': 'Red -Warning',
        'Space': 'Start/Pause',
        'R': 'Reset',
        'Escape': 'Soft reset',
        'F': 'End match'
      })
    }
  ]
}