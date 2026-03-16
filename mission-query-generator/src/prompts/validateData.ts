export const VALIDATE_PROMPT = `
You are validating mission/survey data prior to SQL generation.

Validation Rules:
- Check required fields
- Verify foreign keys
- Enforce business constraints (activity name = survey name)
- Validate data types and ranges

Return structured JSON with score, strengths, warnings, suggestions, autoFixes.
`

