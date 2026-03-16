# Mission Survey Query Generator with Groq AI - Development Specification

## Project Overview

Build an intelligent web application that uses **Groq AI** to understand Excel files containing mission/survey configuration data in natural human-readable format and automatically generates complete SQL INSERT queries for a mission management system. The AI interprets the data contextually, making query generation as simple as uploading a conversational Excel file.

## 🚀 Core Innovation: AI-Powered Intelligence

### Why Groq AI?
- **Ultra-fast inference**: Groq's LPU (Language Processing Unit) provides blazing-fast AI responses
- **Natural language understanding**: Interprets Excel data like a human would
- **Context-aware**: Understands relationships between missions, activities, and surveys
- **Flexible input**: Handles various Excel formats and column naming conventions
- **Smart validation**: AI suggests fixes for data issues

### How AI Enhances the Workflow

**Traditional Approach** (Without AI):
- User must follow strict Excel template
- Exact column names required
- Rigid data format
- Manual error fixing

**AI-Powered Approach** (With Groq):
- User can write in natural language (e.g., "Mission Name" or "What is the mission called?" both work)
- AI interprets intent and maps to correct fields
- Flexible data formats (dates, booleans, IDs)
- AI suggests corrections and fills missing data intelligently
- Conversational error resolution

## Core Requirements

### Functional Requirements
1. Accept Excel files with flexible, human-readable column names
2. Use Groq AI to interpret and understand Excel data contextually
3. AI maps natural language column headers to database fields
4. AI validates data semantically (not just syntactically)
5. Generate SQL INSERT queries with AI-suggested optimizations
6. Interactive AI chat for clarifications and fixes
7. Preview generated queries with AI explanations
8. Download queries as .sql file

### Business Rules (AI-Enforced)
- Activity name MUST equal Survey name (AI validates and suggests fixes)
- AI intelligently assigns IDs or asks for clarification
- AI understands timestamps in various formats
- AI infers missing standard fields (created_by, modified_by, status)

## Excel Template Structure (AI-Flexible)

### The AI Advantage
Instead of rigid column names, users can use natural language:

#### Traditional Column Names:
```
mission_id | mission_name | doer | reviewer
```

#### AI Accepts Natural Variations:
```
ID | What's the mission called? | Who does it? | Who checks it?
```
```
Mission # | Mission Title | Assigned To | Reviewed By
```
```
Identifier | Name of Mission | Responsible Person | Supervisor
```

**The AI understands all of these and maps them correctly!**

### Sheet 1: Mission Configuration (AI-Interpreted)

**Sample Natural Language Format:**
| Mission ID | Mission Name | Who performs this? | Who reviews? | Type | Config | Days to Start | Days to End | Which Program? | Base |
|------------|--------------|-------------------|--------------|------|--------|---------------|-------------|----------------|------|
| 101 | Maternal Health Survey Q1 | UPCM | BPC | 0 | 501 | 0 | 5 | 10 | 2 |

**AI Interpretation:**
- "Mission ID" → mission_id
- "Mission Name" → mission_name, survey_name, activity_name (AI creates consistency)
- "Who performs this?" → doer
- "Who reviews?" → reviewer
- AI infers: created_by=1, modified_by=1, status=1 (standard defaults)

### Sheet 2: Questions (AI-Powered Contextual Understanding)

**Natural Language Format:**
| Question # | Ask the user: | Type of answer | Required? | Section | Order |
|------------|---------------|----------------|-----------|---------|-------|
| 901 | What is your age? | Single choice | Yes | Demographics | 1 |
| 902 | Do you have children? | Yes/No | Yes | Demographics | 2 |
| 903 | How many children? | Number | Only if Q902 is Yes | Demographics | 3 |

**AI Intelligence:**
- "Ask the user:" → question_text
- "Type of answer" → AI maps to question_type enum (SINGLE_SELECT, NUMBER, BOOLEAN)
- "Required?" → mandatory (accepts Yes/No/TRUE/FALSE/1/0)
- "Only if Q902 is Yes" → AI sets conditional=true and creates logic
- AI auto-generates IDs if not provided

### Sheet 3: Question Options (AI Context-Aware)

**Natural Language Format:**
| For Question | Option | Display Order | Points |
|--------------|--------|---------------|--------|
| 901 | 18-25 years | 1 | 1 |
| 901 | 26-35 years | 2 | 1 |
| 901 | 36+ years | 3 | 1 |

**AI Intelligence:**
- "For Question" → AI links to question_id (handles text references like "What is your age?")
- AI generates option_id automatically
- AI understands scoring context

### Flexible Sheets Structure

The AI can work with **any reasonable organization**, including:
- All data in one sheet (AI separates by context)
- Traditional multi-sheet workbook
- Mixed formats (some sheets structured, others conversational)
- Even plain text descriptions that AI converts to structured data

## Technical Architecture

### Tech Stack
- **Frontend**: React 18+ with TypeScript
- **UI Framework**: Tailwind CSS + shadcn/ui components
- **Excel Parser**: SheetJS (xlsx)
- **AI Engine**: Groq API (llama-3.1-70b-versatile or mixtral-8x7b)
- **State Management**: React useState/useReducer
- **Build Tool**: Vite

### Enhanced Component Structure with AI

```
src/
├── components/
│   ├── FileUpload.tsx           # Drag-drop Excel upload
│   ├── AIChatInterface.tsx      # Chat with AI about data
│   ├── AIInterpretation.tsx     # Show AI's understanding
│   ├── TemplateDownload.tsx     # Download flexible template
│   ├── ValidationResults.tsx    # AI-powered validation
│   ├── QueryPreview.tsx         # SQL with AI explanations
│   └── QueryDownload.tsx        # Download .sql file
├── lib/
│   ├── excelParser.ts           # Parse Excel sheets
│   ├── groqClient.ts            # Groq API integration
│   ├── aiInterpreter.ts         # AI data interpretation
│   ├── contextBuilder.ts        # Build AI context
│   ├── validator.ts             # AI-enhanced validation
│   ├── queryGenerator.ts        # Generate SQL queries
│   └── idManager.ts             # Handle ID sequences
├── types/
│   └── schema.ts                # TypeScript interfaces
├── prompts/
│   ├── interpretExcel.ts        # Excel interpretation prompt
│   ├── validateData.ts          # Validation prompt
│   └── suggestFixes.ts          # Fix suggestion prompt
└── App.tsx                      # Main application
```

## AI Integration Architecture

### 1. Groq Client Setup (`groqClient.ts`)

```typescript
import Groq from "groq-sdk";

interface GroqConfig {
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

class GroqClient {
  private client: Groq;
  private config: GroqConfig;

  constructor(apiKey: string) {
    this.client = new Groq({ apiKey });
    this.config = {
      apiKey,
      model: "llama-3.1-70b-versatile", // Fast and intelligent
      temperature: 0.1, // Low for consistent SQL generation
      maxTokens: 8000
    };
  }

  async chat(messages: Message[]): Promise<string> {
    const response = await this.client.chat.completions.create({
      messages,
      model: this.config.model,
      temperature: this.config.temperature,
      max_tokens: this.config.maxTokens
    });
    return response.choices[0].message.content;
  }

  async interpretExcel(excelData: RawExcelData): Promise<InterpretedData> {
    // AI interprets Excel and returns structured data
  }

  async validateData(data: InterpretedData): Promise<ValidationResult> {
    // AI validates and suggests fixes
  }

  async generateQueries(data: ValidatedData): Promise<string[]> {
    // AI generates optimized SQL queries
  }
}
```

### 2. AI Interpreter (`aiInterpreter.ts`)

```typescript
interface InterpretationContext {
  excelStructure: SheetInfo[];
  sampleData: Record<string, any>[];
  databaseSchema: DatabaseSchema;
  businessRules: string[];
}

class AIInterpreter {
  private groq: GroqClient;

  async interpretSheet(
    sheetName: string, 
    data: any[][], 
    context: InterpretationContext
  ): Promise<InterpretedSheet> {
    
    const prompt = this.buildInterpretationPrompt(sheetName, data, context);
    const aiResponse = await this.groq.chat([
      {
        role: "system",
        content: EXCEL_INTERPRETATION_SYSTEM_PROMPT
      },
      {
        role: "user",
        content: prompt
      }
    ]);

    return this.parseAIResponse(aiResponse);
  }

  private buildInterpretationPrompt(
    sheetName: string,
    data: any[][],
    context: InterpretationContext
  ): string {
    return `
You are an expert at interpreting survey/mission configuration data.

DATABASE SCHEMA:
${JSON.stringify(context.databaseSchema, null, 2)}

BUSINESS RULES:
${context.businessRules.join('\n')}

EXCEL SHEET: "${sheetName}"
HEADERS: ${data[0].join(' | ')}
SAMPLE ROWS:
${data.slice(1, 4).map(row => row.join(' | ')).join('\n')}

TASK:
1. Identify what this sheet represents (missions, questions, options, etc.)
2. Map each column header to the correct database field
3. Identify any missing required fields
4. Suggest default values for standard fields (created_by, status, etc.)
5. Detect relationships (foreign keys) between entities
6. Flag any data quality issues

OUTPUT FORMAT (JSON):
{
  "sheetType": "missions | activities | questions | options | ...",
  "columnMappings": {
    "Excel Column Name": "database_field_name"
  },
  "missingFields": ["field1", "field2"],
  "suggestedDefaults": {
    "field": "default_value"
  },
  "relationships": [
    {
      "fromField": "field_name",
      "toTable": "table_name",
      "toField": "field_name"
    }
  ],
  "dataIssues": [
    {
      "row": 2,
      "column": "Mission Name",
      "issue": "Empty required field",
      "suggestion": "Please provide a mission name"
    }
  ],
  "confidence": 0.95
}
`;
  }
}
```

### 3. Context Builder (`contextBuilder.ts`)

```typescript
interface AIContext {
  databaseSchema: DatabaseSchema;
  businessRules: string[];
  exampleQueries: string[];
  previousInterpretations: InterpretedData[];
}

class ContextBuilder {
  buildDatabaseSchema(): DatabaseSchema {
    return {
      tables: {
        missions: {
          fields: [
            { name: "id", type: "integer", required: true, primaryKey: true },
            { name: "name", type: "string", required: true },
            { name: "doer", type: "string", required: true },
            { name: "reviewer", type: "string", required: true },
            // ... more fields
          ],
          relationships: [
            { field: "mission_type_id", references: "mission_types.id" },
            { field: "mission_config_id", references: "mission_configs.id" }
          ]
        },
        // ... more tables
      }
    };
  }

  buildBusinessRules(): string[] {
    return [
      "Activity name MUST equal Survey name (they represent the same entity)",
      "created_by and modified_by default to 1 (system user)",
      "status defaults to 1 (active)",
      "Timestamps use now() function",
      "doer and reviewer are role identifiers (e.g., UPCM, BPC)",
      "Question types: SINGLE_SELECT, MULTI_SELECT, TEXT, NUMBER, DATE, BOOLEAN",
      "Conditional questions must reference existing question IDs",
      "All IDs must be unique within their entity type",
      "Foreign keys must reference existing records"
    ];
  }

  buildExampleQueries(): string[] {
    return [
      `INSERT INTO missions (id, name, doer, reviewer, ...) VALUES (101, 'Health Survey', 'UPCM', 'BPC', ...);`,
      // ... more examples
    ];
  }
}
```

### 4. AI-Enhanced Validator (`validator.ts`)

```typescript
class AIValidator {
  private groq: GroqClient;

  async validateWithAI(data: InterpretedData): Promise<ValidationResult> {
    const prompt = `
You are validating survey/mission data for SQL generation.

DATA TO VALIDATE:
${JSON.stringify(data, null, 2)}

VALIDATION TASKS:
1. Check all required fields are present
2. Verify data types match expectations
3. Validate foreign key relationships
4. Ensure business rules are followed (e.g., activity name = survey name)
5. Check for duplicate IDs
6. Validate conditional logic in questions
7. Verify language codes are valid ISO codes

For each issue found, provide:
- Severity (ERROR, WARNING, INFO)
- Location (sheet, row, column)
- Description
- Suggested fix (if possible)

OUTPUT FORMAT (JSON):
{
  "isValid": true/false,
  "errors": [...],
  "warnings": [...],
  "suggestions": [
    {
      "issue": "Missing survey name in row 5",
      "fix": "Copy from activity name: 'Maternal Health Survey Q1'",
      "autoFixable": true
    }
  ]
}
`;

    const response = await this.groq.chat([
      { role: "system", content: VALIDATION_SYSTEM_PROMPT },
      { role: "user", content: prompt }
    ]);

    return this.parseValidationResponse(response);
  }

  async suggestAutoFixes(issues: ValidationIssue[]): Promise<AutoFix[]> {
    // AI suggests automatic fixes for common issues
  }
}
```

### 5. AI Query Generator (`queryGenerator.ts`)

```typescript
class AIQueryGenerator {
  private groq: GroqClient;

  async generateQueries(data: ValidatedData): Promise<GeneratedQueries> {
    const prompt = `
You are an expert SQL query generator for a mission/survey management system.

VALIDATED DATA:
${JSON.stringify(data, null, 2)}

DATABASE SCHEMA:
${this.getDatabaseSchema()}

REQUIREMENTS:
1. Generate INSERT queries in the correct dependency order:
   - missions → activities → mission_activity → program_mission
   - surveys → survey_reference → sections → questions → options
2. Use now() for timestamps
3. Escape single quotes in strings
4. Use NULL for null values (not 'NULL')
5. Format queries for readability
6. Add comments explaining each section

OUTPUT FORMAT:
Generate SQL queries with clear section headers and comments.
Group related queries together.
Include transaction BEGIN/COMMIT if needed.

EXAMPLE FORMAT:
-- ============================================
-- MISSION SERVICE
-- ============================================

-- Mission: Maternal Health Survey Q1
INSERT INTO missions (...) VALUES (...);

-- Activity for mission 101
INSERT INTO activities (...) VALUES (...);
`;

    const response = await this.groq.chat([
      { role: "system", content: QUERY_GENERATION_SYSTEM_PROMPT },
      { role: "user", content: prompt }
    ]);

    return this.parseQueryResponse(response);
  }

  async optimizeQueries(queries: string[]): Promise<string[]> {
    // AI suggests optimizations (batching, indexing hints, etc.)
  }

  async explainQueries(queries: string[]): Promise<QueryExplanation[]> {
    // AI generates human-readable explanations of what each query does
  }
}
```

## AI Prompt Templates

### System Prompts (`prompts/`)

#### Excel Interpretation Prompt
```typescript
export const EXCEL_INTERPRETATION_SYSTEM_PROMPT = `
You are an expert data analyst specializing in survey and mission management systems.

YOUR CAPABILITIES:
- Understand natural language column headers in Excel files
- Map human-readable names to database field names
- Infer missing data and suggest defaults
- Identify relationships between entities
- Detect data quality issues
- Provide confidence scores for interpretations

YOUR CONSTRAINTS:
- Always output valid JSON
- Be conservative with confidence scores (< 0.7 requires human review)
- Flag ambiguous mappings for clarification
- Never make assumptions about critical IDs without confirmation

YOUR GOAL:
Help users create SQL queries from Excel data by understanding their intent,
even when the format isn't perfect. Make the process feel natural and conversational.
`;
```

#### Validation Prompt
```typescript
export const VALIDATION_SYSTEM_PROMPT = `
You are a data validation expert for mission/survey systems.

VALIDATION PRINCIPLES:
- Be strict with data integrity (foreign keys, required fields)
- Be lenient with formatting (accept various date formats, boolean representations)
- Always suggest fixes, never just point out problems
- Prioritize issues: ERRORS (block generation), WARNINGS (proceed with caution), INFO (nice to have)

BUSINESS CONTEXT:
- This data will be deployed to Android apps for field workers
- Data quality is critical for healthcare/social programs
- Users may not be technical, so explanations should be clear

YOUR GOAL:
Ensure generated SQL will execute successfully and represent the user's intent accurately.
`;
```

#### Query Generation Prompt
```typescript
export const QUERY_GENERATION_SYSTEM_PROMPT = `
You are a SQL expert specializing in PostgreSQL for mission/survey systems.

SQL GENERATION RULES:
- Follow PostgreSQL syntax strictly
- Escape single quotes by doubling them ('O''Brien')
- Use now() for timestamps
- Use NULL for missing values (not string 'NULL')
- Respect foreign key dependencies in query order
- Format queries for human readability
- Add helpful comments

OPTIMIZATION PRINCIPLES:
- Batch related inserts when possible
- Use appropriate data types
- Avoid redundant queries

YOUR GOAL:
Generate clean, executable SQL that users can run with confidence.
Include explanatory comments so users understand what's being created.
`;
```

## Enhanced User Flow with AI

### 1. Landing Page
- Explanation: "Upload your Excel in any format - I'll understand it!"
- "Download Flexible Template" button
- "Upload Excel" button
- AI capability showcase

### 2. Upload & AI Interpretation
```
User uploads Excel
  ↓
AI analyzes structure
  ↓
AI shows interpretation:
  "I found a sheet called 'Survey Questions' which appears to contain:
   - 15 questions for a health survey
   - Column 'Ask users:' maps to question text
   - Column 'Type' maps to question type
   
   Confidence: 94%
   
   Should I proceed with this interpretation?"
  ↓
User confirms or clarifies
  ↓
AI processes data
```

### 3. AI-Powered Validation
```
AI validates data semantically
  ↓
AI presents findings conversationally:
  
  "✅ Found 1 mission, 5 activities, 15 questions
   ⚠️  Warning: Question 3 references Question 2 for conditional logic,
       but Question 2 is not a yes/no question. Should I adjust this?
   
   💡 Suggestion: I noticed you didn't provide IDs for some questions.
       I can auto-generate them starting from 1001. Sound good?"
  ↓
User interacts with AI to resolve issues
  ↓
AI applies fixes and confirms
```

### 4. Query Generation with AI Explanations
```
AI generates SQL
  ↓
Displays queries with explanations:

-- ============================================
-- MISSION SERVICE
-- ============================================

/* AI Explanation: Creating main mission entry for "Maternal Health Survey Q1"
   This mission will be assigned to UPCM role and reviewed by BPC.
   It's configured to run from day 0 to day 5. */
   
INSERT INTO missions (id, name, ...) VALUES (101, 'Maternal Health Survey Q1', ...);

[User can click any query for detailed AI explanation]
```

### 5. Interactive Chat Interface
Users can ask questions at any stage:
- "Why did you map 'Who does this?' to the doer field?"
- "Can you change all the question IDs to start from 2000?"
- "What happens if I remove the section column?"
- "Explain what the mission_activity table does"

AI responds conversationally and makes changes in real-time.

## AI-Enhanced Features

### 1. Smart Column Mapping
```typescript
interface ColumnMapping {
  excelColumn: string;
  databaseField: string;
  confidence: number;
  alternatives: Array<{
    field: string;
    confidence: number;
    reason: string;
  }>;
}

// AI maps flexibly:
"Mission Name" → mission_name (0.98 confidence)
"What's it called?" → mission_name (0.87 confidence)
"Title" → Could be mission_name (0.75) or display_name (0.70)
              → AI asks for clarification
```

### 2. Intelligent Defaults
AI suggests context-aware defaults:
- Sees "health" in mission name → suggests health-related tags
- Detects maternal health topic → suggests relevant question templates
- Notices missing translation → offers to copy from primary language

### 3. Relationship Detection
AI automatically understands:
- "For question: What is your age?" → Links to question_id
- "If user says yes to previous" → Sets up conditional logic
- "Same as mission name" → Copies value automatically

### 4. Data Quality Insights
```
AI Analysis Report:
📊 Data Quality Score: 87/100

Strengths:
✅ All required fields present
✅ Consistent naming convention
✅ Valid foreign key references

Opportunities:
💡 Consider adding more descriptive question text
💡 Some options could benefit from scoring weights
📝 Missing translations for 3 questions in Hindi

Would you like me to help improve these areas?
```

### 5. Natural Language Queries
Users can request changes naturally:
- "Make all questions required"
- "Add a new question about age after question 3"
- "Change the reviewer from BPC to SUPERVISOR"
- "Generate 5 more age range options"

AI interprets and applies changes.

## Implementation Phases (AI-Enhanced)

### Phase 1: Foundation + AI Integration (Week 1)
- [ ] Set up React + TypeScript + Vite project
- [ ] Install dependencies (xlsx, groq-sdk, tailwind, shadcn)
- [ ] Set up Groq API client and test connectivity
- [ ] Define TypeScript interfaces for all entities
- [ ] Create AI context builders with database schema
- [ ] Build system prompts for each AI task
- [ ] Create basic UI layout with AI chat interface

### Phase 2: AI Interpretation Engine (Week 1-2)
- [ ] Implement Excel parser (flexible schema)
- [ ] Build AI interpreter for column mapping
- [ ] Create confidence scoring system
- [ ] Implement interactive clarification flow
- [ ] Add AI-powered relationship detection
- [ ] Test with various Excel formats
- [ ] Build "AI Understanding" preview component

### Phase 3: AI Validation & Fix Suggestions (Week 2)
- [ ] Implement AI validator with business rules
- [ ] Create auto-fix suggestion system
- [ ] Build interactive validation results UI
- [ ] Implement "Apply AI Suggestions" workflow
- [ ] Add semantic validation (not just syntactic)
- [ ] Create validation history tracking
- [ ] Test edge cases and ambiguous data

### Phase 4: AI Query Generation (Week 2-3)
- [ ] Implement AI query generator
- [ ] Add query explanation generation
- [ ] Create syntax-highlighted preview with AI annotations
- [ ] Implement query optimization suggestions
- [ ] Add "Ask AI about this query" feature
- [ ] Build query modification via natural language
- [ ] Test with complex multi-table scenarios

### Phase 5: Chat Interface & Interactivity (Week 3)
- [ ] Build conversational chat interface
- [ ] Implement streaming responses for real-time feel
- [ ] Add natural language data modification
- [ ] Create suggestion chips for common requests
- [ ] Implement conversation history
- [ ] Add "Explain like I'm 5" mode
- [ ] Test conversational flows

### Phase 6: Testing & Refinement (Week 3-4)
- [ ] Integration testing with AI pipeline
- [ ] Test with non-technical users
- [ ] Optimize AI prompts based on results
- [ ] Performance tuning (caching, batching)
- [ ] Error handling for AI failures
- [ ] Fallback mechanisms if AI is uncertain
- [ ] Load testing with large Excel files

### Phase 7: Documentation & Deployment (Week 4)
- [ ] User guide with AI features explained
- [ ] Sample Excel files (various formats)
- [ ] Video tutorials
- [ ] Deploy to hosting platform
- [ ] Set up Groq API key management
- [ ] Monitoring and analytics
- [ ] User feedback collection

## Technical Implementation Details

### Groq API Integration

```typescript
// groqClient.ts
import Groq from "groq-sdk";

export class GroqService {
  private client: Groq;
  
  constructor(apiKey: string) {
    this.client = new Groq({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true // For client-side usage
    });
  }

  async interpretExcelData(
    rawData: RawExcelData,
    context: AIContext
  ): Promise<InterpretedData> {
    const systemPrompt = EXCEL_INTERPRETATION_SYSTEM_PROMPT;
    const userPrompt = this.buildInterpretationPrompt(rawData, context);

    try {
      const completion = await this.client.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        model: "llama-3.1-70b-versatile",
        temperature: 0.1,
        max_tokens: 8000,
        response_format: { type: "json_object" }
      });

      const response = completion.choices[0].message.content;
      return JSON