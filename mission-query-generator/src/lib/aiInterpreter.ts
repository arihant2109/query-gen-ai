import type { ParsedExcel } from '../types/excel'
import type { InterpretationResult, ValidationResult, QueryBundle } from '../types/ai'
import type { GeminiClient } from './geminiClient'
import { buildAssistantMessage, buildSystemMessage, buildUserMessage } from './geminiClient'
import { INTERPRET_PROMPT } from '../prompts/interpretExcel'
import { VALIDATE_PROMPT } from '../prompts/validateData'
import { GENERATE_QUERIES_PROMPT } from '../prompts/generateQueries'

const buildSheetPreview = (parsed: ParsedExcel): string => {
  return Object.values(parsed.sheets)
    .map((sheet) => {
      const headers = sheet.headers.join(' | ')
      const sample = sheet.rows[0]?.join(' | ') ?? 'no sample rows'
      return `Sheet: ${sheet.name}\nHeaders: ${headers}\nSample: ${sample}`
    })
    .join('\n\n')
}

export const interpretExcelWithAI = async (
  client: GeminiClient,
  parsed: ParsedExcel,
): Promise<InterpretationResult> => {
  const messages = [
    buildSystemMessage(INTERPRET_PROMPT),
    buildUserMessage(
      `You are given the following Excel context:\n${buildSheetPreview(parsed)}\nProvide structured JSON interpretation.`,
    ),
  ]

  return client.interpretExcel(messages)
}

export const validateDataWithAI = async (
  client: GeminiClient,
  interpretation: InterpretationResult,
): Promise<ValidationResult> => {
  const messages = [
    buildSystemMessage(VALIDATE_PROMPT),
    buildUserMessage(
      `Please validate the following interpreted data and return a structured report:\n${JSON.stringify(
        interpretation,
        null,
        2,
      )}`,
    ),
  ]
  return client.validateData(messages)
}

export const generateQueriesWithAI = async (
  client: GeminiClient,
  validation: ValidationResult,
  interpretation: InterpretationResult,
): Promise<QueryBundle> => {
  const messages = [
    buildSystemMessage(GENERATE_QUERIES_PROMPT),
    buildAssistantMessage('Use dependency order and escape single quotes.'),
    buildUserMessage(
      `Generate SQL for the following validated payload.\nVALIDATION: ${JSON.stringify(
        validation,
        null,
        2,
      )}\nINTERPRETATION: ${JSON.stringify(interpretation, null, 2)}`,
    ),
  ]

  return client.generateQueries(messages)
}

