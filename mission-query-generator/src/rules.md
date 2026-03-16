Rules File for SQL Insert Generation
Covers Missions, Activities, Mission–Activity Linking, Program Mapping, Mission Properties, Language References, Training, Survey Engine, Questions, Options, Tags, and Section Linking
1. Mission Rules
Query Template
INSERT INTO missions
(id, "name", doer, reviewer, mission_type_id, mission_config_id, start_offset, end_offset,
 created_date, modified_date, created_by, modified_by, status, description, base_id)
VALUES
(<ID>, '<MISSION_NAME>', 'UPCM', 'BPC', <MISSION_TYPE_ID>, '<MISSION_CONFIG_ID>',
 0, 5, now(), now(), 1, 1, 1, <DESCRIPTION>, 2);

Rules

<ID> is mandatory, must be numeric and unique.

"name" must be meaningful and unique for each mission.

doer = 'UPCM', reviewer = 'BPC' are mandatory (never change).

mission_type_id must be a valid mission type ID in your DB.

mission_config_id is required (string or numeric depending on schema).

start_offset = 0, end_offset = 5 MUST remain unchanged.

created_by, modified_by must always be 1.

status must always be 1.

base_id must always be 2.

2. Activities Rules
Query Template
INSERT INTO activities
(id, "name", activity_type_id, subject, activity_config_id, start_offset, end_offset,
 created_date, modified_date, created_by, modified_by, status, doer, reviewer, display_name)
VALUES
(<ID>, '<ACTIVITY_NAME>', <ACTIVITY_TYPE_ID>, 'Didi', '<ACTIVITY_CONFIG_ID>',
 0, 5, now(), now(), 1, 1, 1, 'UPCM', 'BPC', NULL);

Rules

<ID> is mandatory and unique.

"name" must match what is given (e.g., Conduct ‘…’ Training etc.)

subject = 'Didi' is mandatory.

doer = 'UPCM', reviewer = 'BPC' are mandatory.

display_name = NULL always.

activity_type_id = 7 unless specified otherwise.

start_offset = 0, end_offset = 5 must remain constant.

3. Mission–Activity Mapping Rules
Query:
INSERT INTO public.mission_activity
(mission_id, activity_id, status, order_by)
VALUES (<MISSION_ID>, <ACTIVITY_ID>, 1, 1);

Rules:

<MISSION_ID> must exist in missions table.

<ACTIVITY_ID> must exist in activities table.

status = 1 always.

order_by starts from 1 and increments when multiple activities used.

4. Program–Mission Mapping
Query:
INSERT INTO public.program_mission (program_id, mission_id, status, order_by)
VALUES (<PROGRAM_ID>, <MISSION_ID>, 1, <ORDER>);

Rules:

Both IDs must be valid references.

status = 1 is mandatory.

<ORDER> must start at 1 for each program.

5. Mission Properties Rules
Query:
INSERT INTO mission_properties
(id, "name", dashboard_name, order_by, created_date, modified_date, created_by, modified_by, status, "type")
VALUES
(<ID>, '<NAME>', '<DASHBOARD_NAME>', 3, now(), now(), 1, 1, 1, '<TYPE>');

Rules:

<ID> is mandatory.

order_by = 3 fixed.

"type" must be defined (string).

6. Language Reference Rules (Mission)
Query:
INSERT INTO public.language_reference
(reference_id, reference_type, language_code, description)
VALUES 
(<MISSION_ID>, 'MISSION', '<LANG>', '<DESCRIPTION>');

Rules:

reference_type = 'MISSION' must not change.

Three languages ALWAYS expected (EN + 2 regionals).

Description must match mission name meaningfully.

TRAINING MODULE RULES
7. Training Insert
Query:
INSERT INTO public.training
(id, name, created_by, created_date, modified_by, modified_date, status)
VALUES (<ID>, '<NAME>', 1, now(), 1, now(), 1);

Rules:

<ID> required.

Name must exactly match training name.

status = 1 always.

SURVEY ENGINE RULES
8. Survey Insert
Query:
INSERT INTO surveys
(id, name, created_by, created_date, modified_by, modified_date, status)
VALUES (<ID>, '<NAME>', 1, NOW(), 1, NOW(), 1);

Rules:

<ID> is required.

Must follow consistent naming.

9. Survey Reference
INSERT INTO survey_reference
(id, survey_id, reference_id, reference_type, doer, reviewer, subject,
 start_date, end_date, publish, created_by, created_date, modified_by, modified_date, status, validation_config_id) 
VALUES
(<ID>, <SURVEY_ID>, <REF_ID>, 'STATE', 'UPCM', 'BPC', 'DIDI',
 NOW(), NOW(), true, 1, NOW(), 1, NOW(), 1, NULL);

Rules:

reference_type = 'STATE' is mandatory.

doer = 'UPCM', reviewer = 'BPC'.

subject = 'DIDI'.

publish = true.

10. Sections Rules
INSERT INTO sections(id, name, image_url, created_by, created_date, modified_by, modified_date, status)
VALUES (<ID>, 'No Section', '', 1, now(), 1, now(), 1);


Rules:

Section ID required.

"No Section" is fixed for default section.

11. Survey Section Mapping
INSERT INTO survey_section 
(id, survey_reference_id, section_id, order_no, created_by, created_date, modified_by, modified_date, status) 
VALUES (<ID>, <SURVEY_REF_ID>, <SECTION_ID>, 1, 1, NOW(), 1, NOW(), 1);


Rules:

Must have valid foreign keys.

order_no = 1 limit per section.

12. Questions Rules
INSERT INTO questions
(id, name, image_url, type, created_by, created_date, modified_by, modified_date, status)
VALUES (<ID>, '<QUESTION>', '<IMAGE>', '<TYPE>', 1, NOW(), 1, NOW(), 1);


Rules:

Question ID required.

Type: Toggle / Text / Radio / etc.

13. Section–Question Mapping
INSERT INTO section_question
(id, section_id, question_id, order_number, conditional, mandatory,
 created_by, created_date, modified_by, modified_date, status)
VALUES (<ID>, <SECTION_ID>, <QUESTION_ID>, 1, false, true, 1, now(), 1, now(), 1);


Rules:

mandatory = true ALWAYS.

conditional = false unless a specific logic is required.

14. Question Options Rules
INSERT INTO question_options
(id, question_id, option_id, order_no, score, conditional,
 created_by, created_date, modified_by, modified_date, status)
VALUES
(<ID>, <QUESTION_ID>, <OPTION_ID>, <ORDER>, 1, FALSE, 1, now(), 1, now(), 1);


Rules:

Minimum 3 options expected for radio/select.

score = 1

conditional = false.

15. Tags Rules
INSERT INTO tags (id, name, parent_id, status, created_by, created_date, modified_by, modified_date)
VALUES (<ID>, '<NAME>', <PARENT>, 1, 1, now(), 1, now());


Rules:

Parent can be NULL.

Name must be meaningful.

16. Tag Reference
INSERT INTO tag_reference
(tag_id, reference_id, reference_type, created_by, created_date, modified_by, modified_date, status) 
VALUES (<TAG_ID>, <REF_ID>, 'SECTION_QUESTION', 1, now(), 1, now(), 1);


Rules:

reference_type = 'SECTION_QUESTION' always.

17. Language Reference for Questions & Sections
INSERT INTO language_reference(
language_code, description, paraphrase, reference_id, reference_type,
created_by, created_date, modified_by, modified_date, status)
VALUES 
('<LANG>', '<DESCRIPTION>', '<PARAPHRASE>', <REF_ID>, '<REF_TYPE>', 1, now(), 1, now(), 1);


Rules:

Must include all languages configured for platform.

reference_type must match: QUESTION or SECTION.

✅ This Rules File Ensures:

✔ Every future SQL generation is consistent
✔ No missing fields
✔ All foreign keys stay valid
✔ All required fixed values (UPCM, BPC, offsets, status, etc.) are always present
✔ Ideal for automated generation or internal developer handover