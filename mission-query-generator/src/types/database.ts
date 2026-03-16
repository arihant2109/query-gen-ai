export interface Mission {
  id: number
  name: string
  doer: string
  reviewer: string
  mission_type_id?: number | null
  mission_config_id?: number | null
  start_offset?: number | null
  end_offset?: number | null
  base_id?: number | null
  description?: string | null
  status?: number
  // Additional fields for V2 query generator
  program_id?: number | null
  subject?: string | null
  activity_type_id?: number | null
  activity_config_id?: string | null
  dashboard_name?: string | null
  property_type?: string | null
  reference_id?: number | null
  reference_type?: string | null
  language_code?: string | null
  language_code_2?: string | null
  language_code_3?: string | null
}

export interface Activity {
  id: number
  name: string
  activity_type_id?: number | null
  subject?: string | null
  doer?: string | null
  reviewer?: string | null
  start_offset?: number | null
  end_offset?: number | null
  display_name?: string | null
}

export interface MissionActivityLink {
  mission_id: number
  activity_id: number
  order_by?: number
  status?: number
}

export interface Survey {
  id: number
  name: string
  status?: number
}

export interface Section {
  id: number
  name: string
  order_no?: number
  status?: number
}

export type QuestionType =
  | 'SINGLE_SELECT'
  | 'MULTI_SELECT'
  | 'TEXT'
  | 'NUMBER'
  | 'DATE'
  | 'BOOLEAN'

export interface Question {
  id: number
  name: string
  type: QuestionType
  mandatory?: boolean
  status?: number
  section_id?: number
  // Additional fields for V2 query generator
  mission_id?: number | null
  options?: QuestionOption[]
  tags?: Array<{ name?: string | null; parent_id?: number | null }>
  language_code_2?: string | null
  language_code_3?: string | null
}

export interface QuestionOption {
  id: number
  question_id: number
  option_id: number
  label: string
  order_no?: number
  score?: number
}

export interface LanguageReference {
  language_code: string
  description: string
  reference_id: number
  reference_type: 'MISSION' | 'ACTIVITY' | 'SURVEY' | 'SECTION' | 'QUESTION' | 'OPTION'
}

export interface DatabaseSchema {
  missions: Mission[]
  activities: Activity[]
  mission_activity: MissionActivityLink[]
  surveys: Survey[]
  sections: Section[]
  questions: Question[]
  question_options: QuestionOption[]
  language_reference: LanguageReference[]
}

