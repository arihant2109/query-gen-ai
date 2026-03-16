# Query Generator V2 Implementation

This document describes the updated query generator implementation that matches the exact SQL structure and field constraints defined in `src/rules.md`.

## Overview

The V2 query generator (`src/lib/queryGeneratorV2.ts`) generates SQL INSERT statements that match the exact column structure and format specified in the requirements. It fills in names and descriptions from Excel data while maintaining all required columns and default values.

## SQL Structure

### Mission Service Queries

1. **INSERT INTO missions**
   - Emits the exact column list from `rules.md`
   - Enforces fixed values (`doer='UPCM'`, `reviewer='BPC'`, `start_offset=0`, `end_offset=5`, `created_by=1`, `status=1`, `base_id=2`)
   - `mission_type_id` defaults to `1`, `mission_config_id` defaults to `'CFG-DEFAULT'`
   - Description uses the Excel value or falls back to the mission name

2. **INSERT INTO activities**
   - Activity name equals the mission/survey name
   - Applies rule defaults: `activity_type_id=7`, `subject='Didi'`, `activity_config_id='ACT-DEFAULT'`, `doer='UPCM'`, `reviewer='BPC'`, `display_name=NULL`

3. **INSERT INTO mission_activity**
   - Links missions to activities
   - Default: status=1, order_by=1

4. **INSERT INTO program_mission**
   - Links each mission to `program_id` (defaults to 1 if not provided)
   - `order_by` increments per mission to preserve execution order

5. **INSERT INTO mission_properties**
   - Stores mission property metadata with `order_by=3`
   - `type` defaults to `'TEXT'` when not specified in Excel

6. **INSERT INTO language_reference (for missions)**
   - Always generates three language rows (defaults to `en`, `hi`, `bn` when Excel omits codes)

### Training Queries

- **INSERT INTO training**
  - Creates training records linked to missions
  - Uses mission name and ID

### Survey Engine Queries

1. **INSERT INTO surveys**
   - Creates survey records
   - Survey name = Mission name (business rule)

2. **INSERT INTO survey_reference**
   - Links surveys to reference entities
   - Default: reference_type='STATE', publish=true

3. **INSERT INTO sections**
   - Creates default "No Section" for each survey
   - Default section for questions

4. **INSERT INTO survey_section**
   - Links surveys to sections
   - Default: order_no=1

5. **INSERT INTO questions**
   - Creates question records
   - Fills in: id, name, type, status
   - Default: image_url='', status=1

6. **INSERT INTO section_question**
   - Links questions to sections
   - Default: conditional=false, mandatory=true, order_number based on index

7. **INSERT INTO question_options**
   - Creates options for SINGLE_SELECT and MULTI_SELECT questions
   - Default: 3 options with score=1 if not provided in Excel

8. **INSERT INTO tags** (optional)
   - Creates tag records if provided in Excel

9. **INSERT INTO tag_reference** (optional)
   - Links tags to section_question if tags provided

10. **INSERT INTO language_reference (for sections and questions)**
    - Creates language entries for sections and questions
    - Supports multiple language codes

## Key Features

1. **Exact Column Matching**: All queries match the exact column structure provided, including column order and naming.

2. **Default Values**: Mirrors every invariant listed in `rules.md`:
   - Missions: `mission_type_id=1`, `mission_config_id='CFG-DEFAULT'`, `start_offset=0`, `end_offset=5`, `base_id=2`, `status=1`, `created_by/modified_by=1`
   - Activities: `activity_type_id=7`, `subject='Didi'`, `activity_config_id='ACT-DEFAULT'`, `doer='UPCM'`, `reviewer='BPC'`
   - Program + mission links default to `program_id=1`, `order_by` increments automatically
   - Surveys: `reference_type='STATE'`, `subject='DIDI'`, `publish=true`
   - Language references: always three rows per entity, defaulting to `en/hi/bn` when needed

3. **Business Rules Enforced**:
   - Activity name = Survey name = Mission name
   - All required foreign key relationships maintained
   - Proper dependency ordering (missions → activities → links)

4. **Data Extraction**: Fills in only the flexible fields from Excel while keeping rule-mandated values constant:
   - Mission: name + description (doer/reviewer remain `UPCM/BPC`)
   - Question: name, type, options, tags
   - Language codes override defaults when present

5. **ID Management**: 
   - Mission IDs: Start from 1000 or use provided IDs
   - Activity IDs: Mission ID + 1000
   - Question IDs: Start from 2000 or use provided IDs
   - Other IDs: Derived systematically to avoid conflicts

## Usage

The V2 generator is automatically used by the `useQueryGenerator` hook:

```typescript
import { buildQueryBundleV2 } from '../lib/queryGeneratorV2'

const bundle = buildQueryBundleV2(interpretation, validation)
```

## File Location

- Implementation: `src/lib/queryGeneratorV2.ts`
- Types: Extended in `src/types/database.ts`
- Hook Integration: `src/hooks/useQueryGenerator.ts`

## Differences from V1

- V1: Simplified structure, fewer tables
- V2: Complete structure matching exact requirements:
  - Includes all mission service tables (activities, mission_activity, program_mission, mission_properties)
  - Includes training table
  - Includes complete survey engine structure (sections, survey_section, tags, tag_reference)
  - Proper language_reference entries for all entity types
  - Exact column matching and formatting

## Notes

- Empty string values are handled properly (converted to '' in SQL)
- NULL values are used where appropriate (description, image_url)
- SQL escaping is applied to all string values (single quotes escaped)
- All queries are properly formatted with line breaks for readability

