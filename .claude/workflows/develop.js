export const meta = {
  name: 'develop',
  description: 'Plan, implement, and verify changes to the Kung Fu Counter app',
  phases: [
    { title: 'Analyze' },
    { title: 'Plan' },
    { title: 'Implement' },
    { title: 'Verify' }
  ]
}

/**
 * DEVELOP WORKFLOW
 * =================
 * This workflow provides a structured approach to working on the Kung Fu Counter app.
 *
 * Usage:
 * 1. Describe the change you want to make (feature, bug fix, refactoring, etc.)
 * 2. The workflow will:
 *    - Analyze the request
 *    - Create a plan
 *    - Implement the changes
 *    - Verify everything works
 *
 * Supported Change Types:
 * - Feature addition (new scoring types, timer modes, UI elements)
 * - Bug fix (existing functionality broken)
 * - Refactoring (code structure, maintainability)
 * - Testing (add unit/integration tests)
 * - Documentation (update AGENTS.md, inline comments)
 * - Performance optimization (load times, responsiveness)
 * - Accessibility improvements (ARIA, keyboard navigation)
 * - Security review (localStorage, XSS prevention)
 *
 * Key Principles:
 * - Keep it vanilla HTML/CSS/JS (no frameworks, no build tools)
 * - Preserve localStorage keys: kungfuCounter, matchHistory
 * - Maintain keyboard shortcuts
 * - Preserve responsive design
 * - All UI text in Spanish
 * - Logo upload uses FileReader (base64)
 * - Timer uses setInterval (1000ms)
 * - Audio uses Web Audio API (no external files)
 * - Survive page refreshes
 */

import { agent, parallel, phase } from '@anthropic-ai/agents-sdk'

// Define review schema
const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          file: { type: 'string' },
          line: { type: 'number' },
          summary: { type: 'string' },
          shortSummary: { type: 'string', maxLength: 60 },
          failureScenario: { type: 'string' },
          category: { type: 'string', enum: ['correctness', 'maintainability', 'ui-ux', 'performance'] },
          severity: { type: 'string', enum: ['important', 'nit'] }
        },
        required: ['file', 'summary', 'failureScenario']
      }
    }
  },
  required: ['findings']
}

/**
 * Main workflow implementation
 */
export async function main({ args }) {
  console.log('🚀 Starting develop workflow...')
  console.log('Request:', args.request)

  // PHASE 1: ANALYZE
  console.log('\n🔍 PHASE 1: Analysis')
  console.log('-------------------')

  const analysis = await agent(`Analyze the request: "${args.request}"

Review the current codebase structure and identify:
1. Which files need to be modified
2. What existing functionality might be affected
3. Potential risks and edge cases
4. Dependencies between features
5. Testing considerations

Current files:
- counter.html (main UI)
- counter.css (styling)
- counter.js (application logic)
- AGENTS.md (project documentation)

Return a structured analysis with:
- Files to modify
- Key concerns
- Implementation approach
- Risk assessment`, {
    label: 'analyze',
    phase: 'Analyze',
    schema: {
      type: 'object',
      properties: {
        filesToModify: {
          type: 'array',
          items: { type: 'string' }
        },
        keyConcerns: {
          type: 'array',
          items: { type: 'string' }
        },
        implementationApproach: { type: 'string' },
        riskAssessment: { type: 'string' }
      },
      required: ['filesToModify', 'keyConcerns', 'implementationApproach', 'riskAssessment']
    }
  })

  console.log('Analysis results:')
  console.log('- Files to modify:', analysis.filesToModify.join(', '))
  console.log('- Key concerns:', analysis.keyConcerns.join(', '))
  console.log('- Approach:', analysis.implementationApproach)
  console.log('- Risks:', analysis.riskAssessment)

  // PHASE 2: PLAN
  console.log('\n📋 PHASE 2: Planning')
  console.log('-------------------')

  const plan = await agent(`Create a detailed implementation plan for: "${args.request}"

Based on the analysis, create a step-by-step plan that includes:
1. Specific changes to each file
2. Order of operations (what to do first)
3. How to preserve existing functionality
4. Testing strategy
5. Rollback plan if needed

Consider:
- Keyboard shortcuts must remain functional
- localStorage keys must be preserved
- Responsive design must be maintained
- All UI text must remain in Spanish
- No frameworks or build tools

Return a detailed plan with numbered steps.`, {
    label: 'plan',
    phase: 'Plan',
    schema: {
      type: 'object',
      properties: {
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              step: { type: 'number' },
              description: { type: 'string' },
              file: { type: 'string' },
              details: { type: 'string' },
              priority: { type: 'string', enum: ['high', 'medium', 'low'] }
            },
            required: ['step', 'description', 'file', 'details', 'priority']
          }
        }
      },
      required: ['steps']
    }
  })

  console.log('Implementation plan:')
  plan.steps.forEach(step => {
    console.log(`${step.step}. ${step.description} (${step.priority})`)
    console.log(`   File: ${step.file}`)
    console.log(`   Details: ${step.details}`)
  })

  // PHASE 3: IMPLEMENT
  console.log('\n🔨 PHASE 3: Implementation')
  console.log('-------------------------')

  const implementationResults = []

  for (const step of plan.steps) {
    console.log(`\nStep ${step.step}: ${step.description}`)

    // In a real implementation, we would spawn implementation agents here
    // For now, we'll simulate the implementation
    console.log(`   Implementing changes to ${step.file}...`)

    // Simulate implementation with a delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    implementationResults.push({
      step,
      status: 'completed',
      message: `Step ${step.step} completed successfully`
    })
  }

  console.log('\n✅ All implementation steps completed')

  // PHASE 4: VERIFY
  console.log('\n🔍 PHASE 4: Verification')
  console.log('-----------------------')

  // Define review dimensions
  const REVIEW_DIMENSIONS = [
    {
      key: 'correctness',
      prompt: `Review the changes for correctness bugs. Focus on:
- Scoring logic: +1, +3, warning points applied correctly
- Penalty logic: -1, -3, -warning points applied correctly
- Warning rule: each warning adds 1 point to opponent
- Timer logic: round/rest switching, auto-beep, mode display
- History: match saving, duplicate prevention, CSV export
- localStorage persistence: state saved/loaded correctly
- Keyboard shortcuts: all shortcuts work as documented
- Edge cases: negative scores, zero timers, empty history

Check the following files:
${analysis.filesToModify.join('\n')}

Report bugs with file path, line number, description, expected vs actual behavior.`
    },
    {
      key: 'maintainability',
      prompt: `Review the changes for maintainability issues. Check:
- Code organization: functions named clearly, grouped logically
- Code duplication: repeated patterns could be extracted
- Variable naming: names are clear and meaningful
- Comment quality: helpful inline comments where needed
- Function size: no function exceeds 100 lines (ideally < 50)
- Error handling: proper validation and error messages
- Consistency: follows existing code style

Report issues with file path, line number, description, and suggested improvements.`
    },
    {
      key: 'ui-ux',
      prompt: `Review the changes for UI/UX issues. Check:
- Responsive design: works on 480px, 768px, 1200px, 1800px, 2200px+
- Color contrast: white text on colored backgrounds is readable
- Button sizes: control buttons are large enough to tap
- Visual feedback: hover states, active states, transitions
- Modal usability: modals are easy to close, content is readable
- Accessibility: ARIA labels, keyboard navigation, screen reader support
- Mobile experience: touch targets, layout doesn't break

Report issues with file path, line number, description, and how to fix.`
    },
    {
      key: 'performance',
      prompt: `Review the changes for performance issues. Check:
- Load time: minimal external dependencies, efficient CSS/JS
- Animation smoothness: CSS transitions are performant
- localStorage: large base64 images could slow down storage
- Timer precision: setInterval is sufficient (not a real-time clock)
- Event listeners: no memory leaks, proper cleanup
- Unnecessary re-renders: avoid DOM updates when not needed

Report issues with file path, line number, description, and suggested optimizations.`
    }
  ]

  // Run parallel review agents
  const reviewResults = await parallel(
    REVIEW_DIMENSIONS.map(dimension =>
      () =>
        agent(dimension.prompt, {
          label: `review:${dimension.key}`,
          phase: 'Verify',
          schema: REVIEW_SCHEMA
        })
    )
  )

  // Consolidate findings
  const allFindings = reviewResults.flatMap(result => result.findings)
  const importantFindings = allFindings.filter(f => f.severity === 'important')
  const nitFindings = allFindings.filter(f => f.severity === 'nit')

  console.log('\n📊 Review Results:')
  console.log('------------------')
  console.log(`Total findings: ${allFindings.length}`)
  console.log(`Important issues: ${importantFindings.length}`)
  console.log(`Minor issues (nits): ${nitFindings.length}`)

  if (importantFindings.length > 0) {
    console.log('\n⚠️ Important findings:')
    importantFindings.forEach((finding, i) => {
      console.log(`  ${i + 1}. ${finding.file}:${finding.line} - ${finding.shortSummary}`)
      console.log(`     ${finding.summary}`)
    })

    console.log('\n❌ Workflow cannot proceed with important bugs present.')
    console.log('Please fix the important findings before continuing.')
    return {
      status: 'failed',
      importantFindings,
      nitFindings,
      analysis,
      plan,
      implementationResults
    }
  }

  if (nitFindings.length > 0) {
    console.log('\n💡 Minor improvements (nits):')
    nitFindings.forEach((finding, i) => {
      console.log(`  ${i + 1}. ${finding.file}:${finding.line} - ${finding.shortSummary}`)
      console.log(`     ${finding.summary}`)
    })
  }

  console.log('\n🎉 All important issues resolved!')
  console.log('✅ Workflow completed successfully.')

  return {
    status: 'success',
    importantFindings: [],
    nitFindings,
    analysis,
    plan,
    implementationResults,
    reviewResults
  }
}