import type { InterpretationResult, QueryBundle, ValidationResult } from '../types/ai'

const DOER = 'UPCM'
const REVIEWER = 'BPC'
const ACTIVITY_SUBJECT = 'Didi'
const SURVEY_SUBJECT = 'DIDI'
const FALLBACK_LANGS = ['en', 'hi', 'bn'] as const

const escape = (value: string): string => value.replace(/'/g, "''")
const quote = (value: string): string => `'${escape(value)}'`

const ensureLanguages = (codes: Array<string | null | undefined>): string[] => {
  const langs: string[] = []
  codes.forEach((code) => {
    if (code && !langs.includes(code)) {
      langs.push(code)
    }
  })

  for (const fallback of FALLBACK_LANGS) {
    if (langs.length >= 3) break
    if (!langs.includes(fallback)) {
      langs.push(fallback)
    }
  }

  while (langs.length < 3) {
    langs.push('en')
  }

  return langs.slice(0, 3)
}

const normalizeQuestionType = (type?: string): string => {
  if (!type) return 'TEXT'
  return type.toUpperCase()
}

const needsOptionSet = (type: string): boolean =>
  ['SINGLE_SELECT', 'MULTI_SELECT', 'RADIO', 'SELECT'].includes(type)

const buildOptionStatement = (
  questionId: number,
  questionType: string,
  options: InterpretationResult['questions'][number]['options'],
): string => {
  const source =
    options && options.length
      ? options
      : needsOptionSet(questionType)
        ? new Array(3).fill(null)
        : null

  if (!source) return ''

  const rows = source.map((opt, index) => {
    const rowId = questionId * 10 + index + 1
    const optionId = opt?.option_id ?? index + 1
    const order = opt?.order_no ?? index + 1
    const score = opt?.score ?? 1
    return `(${rowId}, ${questionId}, ${optionId}, ${order}, ${score}, FALSE, 1, now(), 1, now(), 1)`
  })

  return `INSERT INTO question_options (id, question_id, option_id, order_no, score, conditional, created_by, created_date, modified_by, modified_date, status)
VALUES
${rows.join(',\n')};`
}

const pickQuestionsForMission = (
  interpretation: InterpretationResult,
  missionId: number | undefined,
  missionIndex: number,
) => {
  const directMatches = interpretation.questions.filter((question) => question.mission_id === missionId)
  if (directMatches.length) {
    return directMatches
  }
  // If no explicit mapping, attach all questions to the first mission
  if (missionIndex === 0) {
    return interpretation.questions
  }
  return []
}

export const buildQueryBundleV2 = (
  interpretation: InterpretationResult,
  _validation: ValidationResult,
): QueryBundle => {
  const missionQueries: string[] = ['-----MISSION SERVICE ------']
  const surveyQueries: string[] = ['---------------------------------------SURVEY ENGINE------------------------------']
  const languageQueries: string[] = []

  interpretation.missions.forEach((mission, missionIndex) => {
    const missionId = mission.id ?? 1000 + missionIndex
    const missionName = mission.name ?? `Mission ${missionIndex + 1}`
    const missionTypeId = mission.mission_type_id ?? 1
    const missionConfigId = String(mission.mission_config_id ?? 'CFG-DEFAULT')
    const missionDescription = mission.description ?? missionName
    const activityId = missionId + 1000
    const activityTypeId = mission.activity_type_id ?? 7
    const activityConfigId = String(mission.activity_config_id ?? 'ACT-DEFAULT')
    const programId = mission.program_id ?? 1
    const missionPropertyId = missionId + 2000
    const missionPropertyType = mission.property_type ?? 'TEXT'
    const dashboardName = mission.dashboard_name ?? missionName
    const missionLanguages = ensureLanguages([mission.language_code, mission.language_code_2, mission.language_code_3])

    // Missions
    missionQueries.push(`INSERT INTO missions
(id, "name", doer, reviewer, mission_type_id, mission_config_id, start_offset, end_offset,
 created_date, modified_date, created_by, modified_by, status, description, base_id)
VALUES
(${missionId}, ${quote(missionName)}, '${DOER}', '${REVIEWER}', ${missionTypeId}, ${quote(missionConfigId)},
 0, 5, now(), now(), 1, 1, 1, ${quote(missionDescription)}, 2);`)

    // Activities
    missionQueries.push(`INSERT INTO activities
(id, "name", activity_type_id, subject, activity_config_id, start_offset, end_offset,
 created_date, modified_date, created_by, modified_by, status, doer, reviewer, display_name)
VALUES
(${activityId}, ${quote(missionName)}, ${activityTypeId}, '${ACTIVITY_SUBJECT}', ${quote(activityConfigId)},
 0, 5, now(), now(), 1, 1, 1, '${DOER}', '${REVIEWER}', NULL);`)

    // Mission ↔ Activity
    missionQueries.push(`INSERT INTO public.mission_activity
(mission_id, activity_id, status, order_by)
VALUES (${missionId}, ${activityId}, 1, 1);`)

    // Program ↔ Mission
    missionQueries.push(`INSERT INTO public.program_mission (program_id, mission_id, status, order_by)
VALUES (${programId}, ${missionId}, 1, ${missionIndex + 1});`)

    // Mission properties
    missionQueries.push(`INSERT INTO mission_properties
(id, "name", dashboard_name, order_by, created_date, modified_date, created_by, modified_by, status, "type")
VALUES
(${missionPropertyId}, ${quote(missionName)}, ${quote(dashboardName)}, 3, now(), now(), 1, 1, 1, ${quote(missionPropertyType)});`)

    // Training
    missionQueries.push(`INSERT INTO public.training
(id, name, created_by, created_date, modified_by, modified_date, status)
VALUES (${missionId}, ${quote(missionName)}, 1, now(), 1, now(), 1);`)

    // Mission language references
    missionLanguages.forEach((languageCode) => {
      languageQueries.push(`INSERT INTO public.language_reference
(reference_id, reference_type, language_code, description)
VALUES (${missionId}, 'MISSION', ${quote(languageCode)}, ${quote(missionName)});`)
    })

    // Survey + Sections
    const surveyId = missionId + 3000
    const surveyReferenceId = missionId + 4000
    const sectionId = missionId + 5000
    const surveySectionId = missionId + 6000

    surveyQueries.push(`INSERT INTO surveys
(id, name, created_by, created_date, modified_by, modified_date, status)
VALUES (${surveyId}, ${quote(missionName)}, 1, NOW(), 1, NOW(), 1);`)

    surveyQueries.push(`INSERT INTO survey_reference
(id, survey_id, reference_id, reference_type, doer, reviewer, subject,
 start_date, end_date, publish, created_by, created_date, modified_by, modified_date, status, validation_config_id)
VALUES
(${surveyReferenceId}, ${surveyId}, ${mission.reference_id ?? missionId}, 'STATE', '${DOER}', '${REVIEWER}', '${SURVEY_SUBJECT}',
 NOW(), NOW(), true, 1, NOW(), 1, NOW(), 1, NULL);`)

    surveyQueries.push(`INSERT INTO sections
(id, name, image_url, created_by, created_date, modified_by, modified_date, status)
VALUES (${sectionId}, 'No Section', '', 1, now(), 1, now(), 1);`)

    surveyQueries.push(`INSERT INTO survey_section
(id, survey_reference_id, section_id, order_no, created_by, created_date, modified_by, modified_date, status)
VALUES (${surveySectionId}, ${surveyReferenceId}, ${sectionId}, 1, 1, NOW(), 1, NOW(), 1);`)

    const questionsForMission = pickQuestionsForMission(interpretation, mission.id, missionIndex)

    questionsForMission.forEach((question, questionIndex) => {
      const questionId = question.id ?? missionId * 100 + questionIndex + 1
      const questionName = question.name ?? `Question ${questionIndex + 1}`
      const questionType = normalizeQuestionType(question.type)
      const sectionQuestionId = questionId + 8000

      surveyQueries.push(`INSERT INTO questions
(id, name, image_url, type, created_by, created_date, modified_by, modified_date, status)
VALUES (${questionId}, ${quote(questionName)}, '', '${questionType}', 1, NOW(), 1, NOW(), 1);`)

      surveyQueries.push(`INSERT INTO section_question
(id, section_id, question_id, order_number, conditional, mandatory, created_by, created_date, modified_by, modified_date, status)
VALUES (${sectionQuestionId}, ${sectionId}, ${questionId}, ${questionIndex + 1}, false, true, 1, now(), 1, now(), 1);`)

      const optionsStatement = buildOptionStatement(questionId, questionType, question.options)
      if (optionsStatement) {
        surveyQueries.push(optionsStatement)
      }

      if (question.tags && question.tags.length) {
        const tagRows = question.tags.map((tag, tagIndex) => {
          const tagId = questionId + 10000 + tagIndex
          const tagName = tag.name ? quote(tag.name) : quote(' ')
          const parent = tag.parent_id ?? 'NULL'
          return `(${tagId}, ${tagName}, ${parent}, 1, 1, now(), 1, now())`
        })

        surveyQueries.push(`INSERT INTO tags (id, name, parent_id, status, created_by, created_date, modified_by, modified_date)
VALUES
${tagRows.join(',\n')};`)

        question.tags.forEach((_tag, tagIndex) => {
          const tagId = questionId + 10000 + tagIndex
          surveyQueries.push(`INSERT INTO tag_reference
(tag_id, reference_id, reference_type, created_by, created_date, modified_by, modified_date, status)
VALUES (${tagId}, ${sectionQuestionId}, 'SECTION_QUESTION', 1, now(), 1, now(), 1);`)
        })
      }

      const questionLanguages = ensureLanguages(['en', question.language_code_2, question.language_code_3])
      questionLanguages.forEach((languageCode) => {
        languageQueries.push(`INSERT INTO language_reference
(language_code, description, paraphrase, reference_id, reference_type, created_by, created_date, modified_by, modified_date, status)
VALUES (${quote(languageCode)}, ${quote(questionName)}, '', ${questionId}, 'QUESTION', 1, now(), 1, now(), 1);`)
      })
    })

    missionLanguages.forEach((languageCode) => {
      languageQueries.push(`INSERT INTO language_reference
(language_code, description, paraphrase, reference_id, reference_type, created_by, created_date, modified_by, modified_date, status)
VALUES (${quote(languageCode)}, 'No Section', '', ${sectionId}, 'SECTION', 1, now(), 1, now(), 1);`)
    })
  })

  return {
    missionQueries,
    surveyQueries,
    languageQueries,
    downloadName: `mission_queries_${new Date().toISOString().split('T')[0]}.sql`,
  }
}


