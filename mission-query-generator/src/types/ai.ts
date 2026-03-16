import type { Mission, Question } from './database'

export type AIRole = 'system' | 'user' | 'assistant'

export interface AIMessage {
  role: AIRole
  content: string
  timestamp: number
}

export interface ColumnMapping {
  [columnName: string]: string
}

export interface InterpretationIssue {
  id: string
  message: string
  severity: 'info' | 'warning' | 'error'
}

export interface InterpretationResult {
  summary: string[]
  missions: Mission[]
  questions: Question[]
  columnMappings: ColumnMapping
  confidence: number
  issues: InterpretationIssue[]
  sheetCount: number
}

export interface AutoFixSuggestion {
  id: string
  description: string
  applied: boolean
}

export interface ValidationResult {
  score: number
  strengths: string[]
  warnings: string[]
  suggestions: string[]
  autoFixes: AutoFixSuggestion[]
}

export interface QueryBundle {
  missionQueries: string[]
  surveyQueries: string[]
  languageQueries: string[]
  downloadName: string
}

