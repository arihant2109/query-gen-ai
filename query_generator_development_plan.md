# Mission Survey Query Generator with Groq AI - Development Plan

## 🎯 Project Overview

An intelligent web application that uses **Groq AI** to interpret Excel files containing mission/survey data in natural language format and automatically generates complete SQL INSERT queries for a mission management system.

### Key Innovation
Instead of rigid Excel templates, users can write column headers in natural language (e.g., "What's the mission called?", "Who performs this?") and the AI will understand and map them to the correct database fields.

---

## 📋 Core Features

### 1. AI-Powered Excel Interpretation
- Accept Excel files with flexible, human-readable column names
- Use Groq AI to understand context and intent
- Map natural language headers to database fields
- Handle multiple sheets with different structures
- Auto-detect entity types (missions, questions, options)

### 2. Intelligent Validation
- Semantic validation using AI (not just syntax checking)
- Business rule enforcement (e.g., activity name = survey name)
- Suggest automatic fixes for common issues
- Interactive clarification for ambiguous data
- Confidence scoring for interpretations

### 3. SQL Query Generation
- Generate INSERT queries in correct dependency order
- Add explanatory comments to queries
- Format queries for readability
- Handle foreign key relationships automatically
- Support for multiple languages via language_reference table

### 4. Interactive Chat Interface
- Conversational AI assistance throughout the process
- Users can ask questions about their data
- Request modifications in natural language
- Get explanations for generated queries
- Real-time feedback and suggestions

---

## 🗄️ Database Schema Overview

### Mission Service Tables
```sql
missions (id, name, doer, reviewer, mission_type_id, mission_config_id, 
         start_offset, end_offset, base_id, description, status)
activities (id, name, activity_type_id, subject, activity_config_id, 
           start_offset, end_offset, doer, reviewer, display_name)
mission_activity (mission_id, activity_id, status, order_by)
program_mission (program_id, mission_id, status, order_by)
mission_properties (id, name, dashboard_name, order_by, type)
```

### Survey Engine Tables
```sql
surveys (id, name, status)
survey_reference (id, survey_id, reference_id, reference_type, doer, 
                 reviewer, subject, publish, validation_config_id)
sections (id, name, image_url, status)
survey_section (id, survey_reference_id, section_id, order_no)
questions (id, name, image_url, type, status)
section_question (id, section_id, question_id, order_number, 
                 conditional, mandatory)
question_options (id, question_id, option_id, order_no, score, conditional)
tags (id, name, parent_id, status)
tag_reference (tag_id, reference_id, reference_type)
language_reference (language_code, description, paraphrase, 
                   reference_id, reference_type)
```

### Training Service
```sql
training (id, name, status)
```

### Business Rules
1. **Activity name MUST equal Survey name** (same entity)
2. Default values: `created_by=1`, `modified_by=1`, `status=1`
3. Timestamps use `now()` function
4. Question types: SINGLE_SELECT, MULTI_SELECT, TEXT, NUMBER, DATE, BOOLEAN
5. Foreign keys must reference existing records
6. All IDs must be unique within entity type

---

## 🏗️ Technical Architecture

### Tech Stack
- **Frontend**: React 18+ with TypeScript
- **UI Framework**: Tailwind CSS + shadcn/ui
- **Excel Parser**: SheetJS (xlsx)
- **AI Engine**: Groq API (llama-3.1-70b-versatile)
- **State Management**: React useState/useReducer
- **Build Tool**: Vite

### Project Structure
```
mission-query-generator/
├── src/
│   ├── components/
│   │   ├── FileUpload.tsx              # Drag-drop Excel upload
│   │   ├── AIChatInterface.tsx         # Chat with AI
│   │   ├── InterpretationPreview.tsx   # Show AI's understanding
│   │   ├── ValidationResults.tsx       # Display validation issues
│   │   ├── QueryPreview.tsx            # SQL preview with highlighting
│   │   ├── QueryDownload.tsx           # Download .sql file
│   │   └── ApiKeyInput.tsx             # Groq API key input
│   ├── lib/
│   │   ├── groqClient.ts               # Groq API wrapper
│   │   ├── excelParser.ts              # Parse Excel files
│   │   ├── aiInterpreter.ts            # AI data interpretation
│   │   ├── validator.ts                # AI-enhanced validation
│   │   ├── queryGenerator.ts           # Generate SQL queries
│   │   ├── idManager.ts                # Handle ID sequences
│   │   └── utils.ts                    # Helper functions
│   ├── prompts/
│   │   ├── systemPrompts.ts            # AI system prompts
│   │   ├── interpretExcel.ts           # Excel interpretation
│   │   ├── validateData.ts             # Validation prompts
│   │   └── generateQueries.ts          # Query generation
│   ├── types/
│   │   ├── database.ts                 # Database schema types
│   │   ├── excel.ts                    # Excel data types
│   │   └── ai.ts                       # AI response types
│   ├── hooks/
│   │   ├── useGroq.ts                  # Groq API hook
│   │   ├── useExcelParser.ts           # Excel parsing hook
│   │   └── useQueryGenerator.ts        # Query generation hook
│   ├── App.tsx                         # Main application
│   └── main.tsx                        # Entry point
├── public/
│   └── templates/
│       ├── mission-template.xlsx       # Sample template
│       └── examples/                   # Example files
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 🔄 User Flow

### Step 1: Landing Page
```
┌─────────────────────────────────────────┐
│  Mission Query Generator with AI 🤖     │
├─────────────────────────────────────────┤
│                                          │
│  "Upload your Excel in any format -     │
│   I'll understand it!"                  │
│                                          │
│  [Download Sample Template]             │
│  [Upload Your Excel File]               │
│                                          │
│  ✨ Powered by Groq AI                  │
└─────────────────────────────────────────┘
```

### Step 2: AI Interpretation
```
User uploads Excel
      ↓
AI analyzes sheets
      ↓
Shows interpretation:
"I found 3 sheets in your file:
 
 📋 Sheet 1: 'Mission Data'
    - Contains 2 missions
    - Column 'Mission Name' → missions.name
    - Column 'Who does it?' → missions.doer
    - Confidence: 95%
 
 ❓ Sheet 2: 'Survey Questions'  
    - Contains 15 questions
    - Question types detected automatically
    - Confidence: 88%
    
 ⚠️ Sheet 3: 'Options'
    - Contains answer options
    - Need clarification on question linking
    
Should I proceed with this interpretation?"
      ↓
User confirms/clarifies
```

### Step 3: Validation
```
AI validates data
      ↓
Presents findings:
"✅ Data Quality: 92/100

 ✅ Strengths:
    - All required fields present
    - Valid foreign key references
    - Consistent naming
 
 ⚠️ Warnings:
    - Question 3 has conditional logic but 
      references non-boolean question
    - Suggested fix: Change Question 2 to YES/NO type
 
 💡 Suggestions:
    - Auto-generate IDs starting from 1001?
    - Add default section 'General'?
    
Would you like me to apply these fixes?"
      ↓
User accepts/modifies
```

### Step 4: Query Generation
```
AI generates SQL
      ↓
Shows queries with explanations:

"-- ============================================
 -- MISSION SERVICE
 -- ============================================
 
 /* Creating mission: Maternal Health Survey Q1
    Assigned to: UPCM, Reviewed by: BPC
    Duration: Day 0 to Day 5 */
    
 INSERT INTO missions (id, name, doer, ...)
 VALUES (101, 'Maternal Health Survey Q1', 'UPCM', ...);
 
 [Click any query for detailed explanation]
 [Download .sql file]"
```

### Step 5: Interactive Chat
```
Throughout the process, users can ask:

User: "Why did you map 'Who does this?' to doer?"
AI: "The 'doer' field represents the role responsible 
     for performing the mission. Your column header 
     'Who does this?' clearly asks about responsibility,
     so I mapped it to the doer field."

User: "Change all question IDs to start from 2000"
AI: "Done! I've updated all question IDs to start 
     from 2000. Would you like me to regenerate 
     the queries?"
```

---

## 🧠 AI Integration Details

### Groq Client Configuration
```typescript
// lib/groqClient.ts
interface GroqConfig {
  apiKey: string;
  model: string; // 'llama-3.1-70b-versatile'
  temperature: number; // 0.1 for consistent SQL
  maxTokens: number; // 8000
}

class GroqClient {
  async chat(messages: Message[]): Promise<string>
  async interpretExcel(data: RawExcel): Promise<Interpreted>
  async validateData(data: Interpreted): Promise<Validation>
  async generateQueries(data: Validated): Promise<string>
  async explainQuery(query: string): Promise<string>
}
```

### AI Prompts Structure

#### 1. Excel Interpretation Prompt
```typescript
const INTERPRET_SYSTEM_PROMPT = `
You are an expert at interpreting survey/mission Excel data.

CAPABILITIES:
- Understand natural language column headers
- Map human-readable names to database fields
- Infer missing data and suggest defaults
- Identify relationships between entities
- Detect data quality issues

OUTPUT FORMAT: JSON
{
  "missions": [...],
  "questions": [...],
  "columnMappings": {...},
  "confidence": 0.95,
  "issues": [...]
}
`;
```

#### 2. Validation Prompt
```typescript
const VALIDATE_SYSTEM_PROMPT = `
You are validating mission/survey data for SQL generation.

VALIDATION RULES:
- Check required fields
- Verify foreign key relationships
- Enforce business rules
- Validate data types

OUTPUT: Structured validation report with auto-fix suggestions
`;
```

#### 3. Query Generation Prompt
```typescript
const GENERATE_SYSTEM_PROMPT = `
You are an expert SQL generator for PostgreSQL.

REQUIREMENTS:
- Generate in dependency order
- Use now() for timestamps
- Escape single quotes properly
- Add explanatory comments
- Format for readability

OUTPUT: Complete SQL with comments
`;
```

### AI Workflow
```
┌──────────────┐
│ Upload Excel │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ AI: Parse Structure  │
│ - Detect sheets      │
│ - Identify columns   │
│ - Sample data        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────┐
│ AI: Interpret & Map      │
│ - Natural language → DB  │
│ - Confidence scoring     │
│ - Relationship detection │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────┐
│ AI: Validate         │
│ - Business rules     │
│ - Data quality       │
│ - Suggest fixes      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ User: Confirm/Modify │
│ - Chat with AI       │
│ - Apply fixes        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ AI: Generate SQL     │
│ - Correct order      │
│ - With comments      │
│ - Optimized          │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Download .sql File   │
└──────────────────────┘
```

---

## 📝 Sample Excel Formats (AI Accepts All)

### Format 1: Traditional
```
| mission_id | mission_name | doer | reviewer |
|------------|--------------|------|----------|
| 101        | Health Check | UPCM | BPC      |
```

### Format 2: Natural Language
```
| ID | What's the mission called? | Who does it? | Who reviews? |
|----|---------------------------|--------------|--------------|
| 101| Health Check              | UPCM         | BPC          |
```

### Format 3: Conversational
```
| Mission # | Mission Title | Assigned To | Supervisor |
|-----------|---------------|-------------|------------|
| 101       | Health Check  | UPCM        | BPC        |
```

**AI understands and accepts all formats!**

---

## 🛠️ Implementation Phases

### Phase 1: Foundation (Week 1)
**Goal:** Set up project structure and basic AI integration

**Tasks:**
- [ ] Initialize Vite + React + TypeScript project
- [ ] Install dependencies (xlsx, tailwindcss, shadcn/ui)
- [ ] Set up Groq API client with error handling
- [ ] Create TypeScript interfaces for all entities
- [ ] Build basic UI layout with dark mode
- [ ] Implement API key input component
- [ ] Test Groq API connectivity

**Deliverables:**
- Working dev environment
- Connected to Groq API
- Basic UI shell

---

### Phase 2: Excel Parser + AI Interpreter (Week 1-2)
**Goal:** Parse Excel and interpret with AI

**Tasks:**
- [ ] Implement Excel file upload with drag-drop
- [ ] Parse Excel sheets using SheetJS
- [ ] Build AI interpretation system:
  - [ ] Create interpretation prompts
  - [ ] Implement column mapping logic
  - [ ] Add confidence scoring
  - [ ] Handle multiple sheets
- [ ] Create interpretation preview UI
- [ ] Add clarification dialog for low confidence
- [ ] Test with various Excel formats

**Deliverables:**
- Excel parser working
- AI correctly interprets natural language headers
- Preview shows parsed data

---

### Phase 3: AI Validation System (Week 2)
**Goal:** Validate data using AI with business rules

**Tasks:**
- [ ] Build database schema context for AI
- [ ] Create validation prompt system
- [ ] Implement business rule checking:
  - [ ] Activity name = Survey name
  - [ ] Required fields present
  - [ ] Foreign key validation
  - [ ] Data type validation
- [ ] Build auto-fix suggestion system
- [ ] Create validation results UI
- [ ] Implement "Apply Fixes" workflow
- [ ] Test edge cases

**Deliverables:**
- AI validates data semantically
- Suggests fixes automatically
- Users can accept/reject fixes

---

### Phase 4: SQL Query Generator (Week 2-3)
**Goal:** Generate complete SQL queries with AI

**Tasks:**
- [ ] Build query generation prompts
- [ ] Implement dependency order logic:
  - [ ] Missions → Activities → mission_activity
  - [ ] Surveys → Sections → Questions → Options
  - [ ] language_reference for all entities
- [ ] Add query formatting and comments
- [ ] Create syntax-highlighted preview
- [ ] Implement query explanation system
- [ ] Add download .sql functionality
- [ ] Test with complex scenarios

**Deliverables:**
- Complete, executable SQL queries
- Proper dependency ordering
- Explanatory comments

---

### Phase 5: Chat Interface (Week 3)
**Goal:** Interactive AI assistance

**Tasks:**
- [ ] Build chat UI component
- [ ] Implement conversation history
- [ ] Add streaming responses
- [ ] Create suggestion chips:
  - [ ] "Explain this mapping"
  - [ ] "Change IDs to start from X"
  - [ ] "Add more questions"
  - [ ] "Fix all warnings"
- [ ] Implement natural language modifications
- [ ] Add "Explain like I'm 5" mode
- [ ] Test conversational flows

**Deliverables:**
- Working chat interface
- Users can modify data via chat
- AI responds contextually

---

### Phase 6: Polish & Testing (Week 3-4)
**Goal:** Production-ready application

**Tasks:**
- [ ] Comprehensive error handling
- [ ] Loading states and progress indicators
- [ ] Responsive design (mobile-friendly)
- [ ] Accessibility (ARIA labels, keyboard navigation)
- [ ] Sample Excel templates
- [ ] User guide and tooltips
- [ ] Performance optimization:
  - [ ] Lazy loading
  - [ ] Debounced API calls
  - [ ] Caching
- [ ] Integration testing
- [ ] User testing with non-technical users

**Deliverables:**
- Polished, production-ready app
- Comprehensive documentation
- Sample files

---

### Phase 7: Deployment (Week 4)
**Goal:** Deploy and monitor

**Tasks:**
- [ ] Set up Vercel/Netlify deployment
- [ ] Environment variable management
- [ ] Add analytics (PostHog/Mixpanel)
- [ ] Set up error monitoring (Sentry)
- [ ] Create user feedback system
- [ ] Write deployment documentation
- [ ] Set up CI/CD pipeline

**Deliverables:**
- Live application
- Monitoring dashboard
- Deployment docs

---

## 🔧 Key Implementation Details

### 1. Groq API Integration

```typescript
// lib/groqClient.ts
export class GroqService {
  private apiKey: string;
  private baseURL = 'https://api.groq.com/openai/v1';

  async interpretExcel(
    sheets: Record<string, any[][]>,
    context: DatabaseSchema
  ): Promise<InterpretedData> {
    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-70b-versatile',
        messages: [
          { 
            role: 'system', 
            content: INTERPRETATION_SYSTEM_PROMPT 
          },
          { 
            role: 'user', 
            content: this.buildInterpretationPrompt(sheets, context)
          }
        ],
        temperature: 0.1,
        max_tokens: 8000,
        response_format: { type: 'json_object' }
      })
    });

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  }
}
```

### 2. Excel Parser

```typescript
// lib/excelParser.ts
export const parseExcel = async (file: File): Promise<ParsedExcel> => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  
  const sheets: Record<string, SheetData> = {};
  
  workbook.SheetNames.forEach(name => {
    const worksheet = workbook.Sheets[name];
    const data = XLSX.utils.sheet_to_json(worksheet, { 
      header: 1,
      raw: false,
      defval: null
    });
    
    sheets[name] = {
      name,
      headers: data[0] as string[],
      rows: data.slice(1),
      rowCount: data.length - 1
    };
  });
  
  return { sheets, fileName: file.name };
};
```

### 3. Query Generator

```typescript
// lib/queryGenerator.ts
export class QueryGenerator {
  generateMissionQueries(mission: Mission): string[] {
    return [
      this.generateMissionInsert(mission),
      this.generateActivityInsert(mission),
      this.generateMissionActivityLink(mission),
      this.generateProgramMissionLink(mission),
      this.generateLanguageReferences(mission, 'MISSION')
    ];
  }

  private generateMissionInsert(mission: Mission): string {
    return `-- Mission: ${mission.name}
INSERT INTO missions (
  id, name, doer, reviewer, mission_type_id, mission_config_id,
  start_offset, end_offset, created_date, modified_date,
  created_by, modified_by, status, description, base_id
) VALUES (
  ${mission.id},
  '${this.escape(mission.name)}',
  '${mission.doer}',
  '${mission.reviewer}',
  ${mission.mission_type_id},
  ${mission.mission_config_id},
  ${mission.start_offset},
  ${mission.end_offset},
  now(), now(), 1, 1, 1, NULL, ${mission.base_id}
);`;
  }

  private escape(str: string): string {
    return str.replace(/'/g, "''");
  }
}
```

### 4. ID Management

```typescript
// lib/idManager.ts
export class IDManager {
  private counters: Map<string, number> = new Map();

  initialize(entityType: string, startId: number): void {
    this.counters.set(entityType, startId);
  }

  getNext(entityType: string): number {
    const current = this.counters.get(entityType) || 1000;
    this.counters.set(entityType, current + 1);
    return current;
  }

  setCustom(entityType: string, id: number): void {
    this.counters.set(entityType, Math.max(id, this.counters.get(entityType) || 0));
  }
}
```

---

## 🎨 UI Components

### FileUpload Component
```typescript
// components/FileUpload.tsx
export const FileUpload = ({ onFileSelect }: Props) => {
  const [dragActive, setDragActive] = useState(false);

  return (
    <div className={`
      border-2 border-dashed rounded-lg p-12 text-center
      transition-colors cursor-pointer
      ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
    `}>
      <Upload className="w-16 h-16 mx-auto mb-4 text-gray-400" />
      <p className="text-lg mb-2">Drop your Excel file here</p>
      <p className="text-sm text-gray-500">
        Any format works - I'll understand it!
      </p>
      <input type="file" accept=".xlsx,.xls" className="hidden" />
    </div>
  );
};
```

### Chat Interface
```typescript
// components/AIChatInterface.tsx
export const AIChatInterface = ({ messages, onSend }: Props) => {
  return (
    <div className="flex flex-col h-96 border rounded-lg">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-3/4 rounded-lg p-3 ${
              msg.role === 'user' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 text-gray-900'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t p-4">
        <input 
          type="text"
          placeholder="Ask me anything..."
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>
    </div>
  );
};
```

---

## 📚 Sample Templates

### Mission Template
```
Mission Configuration Sheet:
| Mission ID | Mission Name | Assigned Role | Reviewer Role | Type | Config ID | Start Day | End Day | Program ID | Base ID |

Questions Sheet:
| Question ID | Question Text | Type | Is Required? | Section | Display Order |

Options Sheet:
| Question ID | Option Text | Order | Score |
```

---

## 🚀 Getting Started (For Development)

### Prerequisites
```bash
Node.js 18+
npm or yarn
Groq API key (get from console.groq.com)
```

### Installation
```bash
# Clone repository
git clone <repo-url>
cd mission-query-generator

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Add your GROQ_API_KEY to .env

# Start development server
npm run dev
```

### Environment Variables
```env
VITE_GROQ_API_KEY=your_groq_api_key_here
```

---

## 🧪 Testing Strategy

### Unit Tests
- Excel parser with various formats
- ID manager edge cases
- Query generator escaping
- Validation logic

### Integration Tests
- Full workflow: Upload → Interpret → Validate → Generate
- AI responses parsing
- Error handling

### E2E Tests
- User uploads file
- Interacts with AI
- Downloads SQL

### Test Files
Provide various Excel formats:
- Perfect format (all fields)
- Minimal format (required only)
- Natural language headers
- Multiple sheets
- Edge cases (empty cells, special characters)

---

## 📊 Success Metrics

### Technical Metrics
- AI interpretation accuracy: >90%
- Query generation success rate: >95%
- Average processing time: <30 seconds
- API error rate: <1%

### User Experience Metrics
- User satisfaction: >4.5/5
- Task completion rate: >90%
- Time saved vs manual: >80%
- Support tickets: <5% of users

---

## 🔐 Security Considerations

1. **API Key Management**
   - Store in environment variables
   - Never expose in client code
   - Implement rate limiting

2. **Input Validation**
   - Sanitize Excel data
   - Validate file size (<10MB)
   - Check file types

3. **SQL Injection Prevention**
   - Escape all user inputs
   - Use parameterized queries where possible
   - Validate generated SQL syntax

4. **Data Privacy**
   - Don't log sensitive data
   - Clear uploaded files after processing
   - Implement data retention policy

---

## 🎓 Learning Resources

### Groq API
- Documentation: https://console.groq.com/docs
- Models: llama-3.1-70b-versatile (recommended)
- Rate Limits: Check current limits in console

### SheetJS
- Documentation: https://docs.sheetjs.com/
- Examples: https://github.com/SheetJS/sheetjs

### React + TypeScript
- React Docs: https://react.dev
- TypeScript: https://www.typescriptlang.org/docs

---

## 📝 Development Tips

### For AI Prompt Engineering
1. Be specific about output format (JSON, SQL, etc.)
2. Include examples in prompts
3. Use low temperature (0.1) for consistent results
4. Test prompts iteratively

### For Excel Parsing
1. Handle various date formats
2. Trim whitespace from headers
3. Handle empty cells gracefully
4. Support both .xlsx and .xls

### For Query Generation
1. Maintain dependency order
2. Add comments for clarity
3. Test with actual database
4. Handle special characters properly

---

## 🐛 Common Issues & Solutions

### Issue: AI misinterprets columns
**Solution:** Add more context in system prompt, show sample data, ask for clarification

### Issue: Foreign key errors in SQL
**Solution:** Ensure dependency order is correct, validate IDs exist

### Issue: Large files timeout
**Solution:** Implement chunked processing, show progress indicators

### Issue: API rate limits
**Solution:** Implement exponential backoff, cache responses, batch requests

---

## 🔄 Future Enhancements

### Phase 2 Features
- [ ] Multi-language support in UI
- [ ] Batch processing multiple files
- [ ] Template library with pre-built configurations
- [ ] Export to different SQL dialects
- [ ] Version control for generated queries
- [ ] Collaborative editing
- [ ] Integration with database (direct execution)
- [ ] Visual query builder
- [ ] AI-generated sample data
- [ ] Automated testing of generated queries

---

## 📞 Support & Contribution

### Getting Help
- Check documentation first
- Search existing issues
- Ask in discussions
- Contact: [your-email]

### Contributing
1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request
5. Follow code style guide

---

## 📄 License

MIT License - Feel free to use and modify

---

## 🎯 Quick Start Checklist

Before starting development:
- [ ] Read this entire document
- [ ] Get Groq API key
- [ ] Set up development environment
- [ ] Review database schema
- [ ] Study sample Excel formats
- [ ] Test Groq API with sample prompts
- [ ] Plan your first sprint

---

**Built with ❤️ using Groq AI**

*Let the AI do the heavy lifting, you focus on building great features!*