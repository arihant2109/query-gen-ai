import type { InterpretationResult, ValidationResult } from '../types/ai'

const REQUIRED_MISSION_FIELDS: Array<keyof InterpretationResult['missions'][number]> = [
  'id',
  'name',
  'doer',
  'reviewer',
]

export const runLocalValidation = (interpretation: InterpretationResult): ValidationResult => {
  const strengths: string[] = []
  const warnings: string[] = []

  if (interpretation.missions.length) {
    strengths.push(`Detected ${interpretation.missions.length} mission entries.`)
  } else {
    warnings.push('No missions detected. Provide at least one mission row.')
  }

  interpretation.missions.forEach((mission, idx) => {
    REQUIRED_MISSION_FIELDS.forEach((field) => {
      if (mission[field] === undefined || mission[field] === null || mission[field] === '') {
        warnings.push(`Mission ${idx + 1} is missing ${field}.`)
      }
    })

    if (mission.name !== interpretation.questions[0]?.name && interpretation.questions.length) {
      warnings.push('Mission name does not match first question. Verify business rule alignment.')
    }
  })

  return {
    score: Math.max(0, 100 - warnings.length * 5),
    strengths,
    warnings,
    suggestions: warnings.length
      ? ['Use the chat assistant to resolve the warnings automatically.']
      : ['Great job! You can move to SQL generation.'],
    autoFixes: warnings.map((warning, index) => ({
      id: `fix-${index}`,
      description: warning,
      applied: false,
    })),
  }
}

