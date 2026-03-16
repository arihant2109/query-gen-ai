export const GENERATE_QUERIES_PROMPT = `
You are an expert SQL generator for PostgreSQL.

Requirements:
- Produce statements in dependency order
- Use now() for timestamps
- Escape single quotes properly
- Add concise explanatory comments
- Include language_reference inserts for multilingual support

Respond with JSON containing arrays: missionQueries[], surveyQueries[], languageQueries[], downloadName.
`

