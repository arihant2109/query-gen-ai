import type { InterpretationResult, QueryBundle, ValidationResult } from '../types/ai'
import type { Mission, Question } from '../types/database'

const escape = (value: string) => value.replace(/'/g, "''")

const missionToInsert = (mission: Mission): string => `-- Mission: ${mission.name}
INSERT INTO missions (
  id, name, doer, reviewer, mission_type_id, mission_config_id,
  start_offset, end_offset, created_date, modified_date,
  created_by, modified_by, status, description, base_id
) VALUES (
  ${mission.id},
  '${escape(mission.name)}',
  '${escape(mission.doer)}',
  '${escape(mission.reviewer)}',
  ${mission.mission_type_id ?? 'NULL'},
  ${mission.mission_config_id ?? 'NULL'},
  ${mission.start_offset ?? 0},
  ${mission.end_offset ?? 0},
  now(), now(), 1, 1, ${mission.status ?? 1},
  ${mission.description ? `'${escape(mission.description)}'` : 'NULL'},
  ${mission.base_id ?? 'NULL'}
);`

const questionToInsert = (question: Question): string => `-- Question: ${question.name}
INSERT INTO questions (
  id, name, type, status, mandatory
) VALUES (
  ${question.id},
  '${escape(question.name)}',
  '${question.type}',
  ${question.status ?? 1},
  ${question.mandatory ? 'TRUE' : 'FALSE'}
);`

export const buildQueryBundle = (
  interpretation: InterpretationResult,
  validation: ValidationResult,
): QueryBundle => {
  const validationSummary = `-- Validation score: ${validation.score}/100 (${validation.warnings.length} warnings, ${validation.strengths.length} strengths)`
  const missionQueries = [validationSummary, ...interpretation.missions.map(missionToInsert)]
  const surveyQueries = interpretation.questions.map(questionToInsert)
  const languageQueries = interpretation.missions.map(
    (mission) => `INSERT INTO language_reference (
  language_code, description, paraphrase, reference_id, reference_type
) VALUES (
  'en',
  '${escape(mission.name)}',
  '${escape(mission.description ?? mission.name)}',
  ${mission.id},
  'MISSION'
);`,
  )

  return {
    missionQueries,
    surveyQueries,
    languageQueries,
    downloadName: `mission_queries_${new Date().toISOString()}.sql`,
  }
}

