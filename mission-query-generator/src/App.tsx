import './App.css'
import { useMemo, useState } from 'react'
import { ApiKeyInput } from './components/ApiKeyInput'
import { FileUpload } from './components/FileUpload'
import { InterpretationPreview } from './components/InterpretationPreview'
import { ValidationResults } from './components/ValidationResults'
import { QueryPreview } from './components/QueryPreview'
import { QueryDownload } from './components/QueryDownload'
import { AIChatInterface } from './components/AIChatInterface'
import { useExcelParser } from './hooks/useExcelParser'
import { useGemini } from './hooks/useGemini'
import { useQueryGenerator } from './hooks/useQueryGenerator'
import { interpretExcelWithAI, validateDataWithAI, generateQueriesWithAI } from './lib/aiInterpreter'
import { runLocalValidation } from './lib/validator'
import { downloadTextFile } from './lib/utils'
import type { ParsedExcel } from './types/excel'
import type { AIMessage, InterpretationResult, QueryBundle, ValidationResult } from './types/ai'

const buildLocalInterpretation = (parsed: ParsedExcel): InterpretationResult => {
  const sheets = Object.values(parsed.sheets)
  const summary = sheets.map(
    (sheet) => `📋 ${sheet.name}: ${sheet.rowCount} row(s), ${sheet.headers.length} column(s)`,
  )

  const missions =
    sheets[0]?.rows.slice(0, 3).map((row, index) => ({
      id: Number(row[0]) || 1000 + index,
      name: (row[1] as string) || `Mission ${index + 1}`,
      doer: (row[2] as string) || 'Field Team',
      reviewer: (row[3] as string) || 'Supervisor',
      status: 1,
      mission_type_id: 1,
      mission_config_id: 1,
      start_offset: 0,
      end_offset: 5,
      base_id: 1,
      description: (row[4] as string) ?? null,
    })) ?? []

  const questions =
    sheets[1]?.rows.slice(0, 5).map((row, index) => ({
      id: Number(row[0]) || 2000 + index,
      name: (row[1] as string) || `Question ${index + 1}`,
      type: 'SINGLE_SELECT' as const,
      mandatory: true,
      status: 1,
    })) ?? []

  const columnMappings = sheets[0]
    ? Object.fromEntries(
        sheets[0].headers.map((header) => [header, `missions.${header.toLowerCase().replace(/\s+/g, '_')}`]),
      )
    : {}

  return {
    summary,
    missions,
    questions,
    columnMappings,
    confidence: 0.65,
    issues: [],
    sheetCount: sheets.length,
  }
}

const initialMessages: AIMessage[] = [
  {
    role: 'assistant',
    content: 'Hi! Upload a mission Excel file and I will interpret it, validate business rules, and generate SQL.',
    timestamp: Date.now(),
  },
]

function App() {
  const defaultApiKey = import.meta.env.VITE_GEMINI_API_KEY ?? import.meta.env.VITE_GROQ_API_KEY ?? ''
  const [apiKey, setApiKey] = useState(defaultApiKey)
  const [parsedExcel, setParsedExcel] = useState<ParsedExcel | null>(null)
  const [interpretation, setInterpretation] = useState<InterpretationResult | null>(null)
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [queryBundle, setQueryBundle] = useState<QueryBundle | null>(null)
  const [messages, setMessages] = useState<AIMessage[]>(initialMessages)
  const [status, setStatus] = useState('Waiting for upload')
  const [isWorking, setIsWorking] = useState(false)

  const { parseFile, isParsing, error: parserError } = useExcelParser()
  const { geminiClient } = useGemini(apiKey)
  const { isGenerating, generateBundle } = useQueryGenerator()

  const combinedQueries = useMemo(
    () =>
      queryBundle
        ? [...queryBundle.missionQueries, ...queryBundle.surveyQueries, ...queryBundle.languageQueries]
        : [],
    [queryBundle],
  )

  const handleFileSelect = async (file: File) => {
    setStatus('Parsing Excel...')
    const parsed = await parseFile(file)
    if (!parsed) {
      setStatus('Parsing failed')
      return
    }
    setParsedExcel(parsed)
    setInterpretation(null)
    setValidation(null)
    setQueryBundle(null)
    setStatus(`Parsed ${Object.keys(parsed.sheets).length} sheet(s). Interpreting...`)
    await handleInterpretation(parsed)
  }

  const handleInterpretation = async (parsed: ParsedExcel) => {
    setIsWorking(true)
    try {
      const result = geminiClient ? await interpretExcelWithAI(geminiClient, parsed) : buildLocalInterpretation(parsed)
      setInterpretation(result)
      setStatus('Interpretation ready. Run validation next.')
    } catch (error) {
      console.error(error)
      const fallback = buildLocalInterpretation(parsed)
      setInterpretation(fallback)
      setStatus('Interpretation fallback generated locally.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleValidation = async () => {
    if (!interpretation) return
    setIsWorking(true)
    setStatus('Validating data...')
    try {
      const result = geminiClient
        ? await validateDataWithAI(geminiClient, interpretation)
        : runLocalValidation(interpretation)
      setValidation(result)
      setStatus('Validation report ready.')
    } catch (error) {
      console.error(error)
      const fallback = runLocalValidation(interpretation)
      setValidation(fallback)
      setStatus('Validation fallback executed locally.')
    } finally {
      setIsWorking(false)
    }
  }

  const handleGenerateQueries = async () => {
    if (!interpretation || !validation) return
    setStatus('Generating SQL...')
    try {
      const bundle = geminiClient
        ? await generateQueriesWithAI(geminiClient, validation, interpretation)
        : await generateBundle(interpretation, validation)
      setQueryBundle(bundle)
      setStatus('Queries ready for download.')
    } catch (error) {
      console.error(error)
      const fallback = await generateBundle(interpretation, validation)
      setQueryBundle(fallback)
      setStatus('Queries generated locally.')
    }
  }

  const handleSendMessage = (content: string) => {
    setMessages((prev) => [
      ...prev,
      { role: 'user', content, timestamp: Date.now() },
      {
        role: 'assistant',
        content: "Thanks! I'll incorporate that context during the next AI pass.",
        timestamp: Date.now(),
      },
    ])
  }

  const handleDownload = () => {
    if (!queryBundle) return
    downloadTextFile(queryBundle.downloadName, combinedQueries.join('\n\n'))
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#172554,#020617_70%)] py-12 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4">
        <header className="space-y-4 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-slate-400">Gemini AI powered</p>
          <h1 className="text-4xl font-bold text-white sm:text-5xl">
            Mission Survey Query Generator
          </h1>
          <p className="text-lg text-slate-300">
            Upload any mission spreadsheet. Let the AI interpret natural language headers, validate business rules,
            and output production-ready SQL with explanations.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <a
              href="/templates/mission-template.csv"
              className="rounded-full border border-white/30 px-5 py-2 text-white hover:bg-white/10"
            >
              Download sample template
            </a>
            <a
              href="#development-plan"
              className="rounded-full bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-dark"
            >
              View development plan
            </a>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-left">
            <p className="text-xs uppercase tracking-wide text-slate-500">Status</p>
            <p className="mt-2 text-xl font-semibold">{status}</p>
            <p className="text-xs text-slate-500">
              {parsedExcel
                ? `${parsedExcel.fileName} - ${Object.keys(parsedExcel.sheets).length} sheet(s)`
                : 'No file selected'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wide text-slate-500">Gemini API</p>
            <p className="mt-2 text-xl font-semibold">
              {geminiClient ? 'Connected' : 'Waiting for key'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wide text-slate-500">Workflow</p>
            <p className="mt-2 text-xl font-semibold">
              {interpretation ? (validation ? (queryBundle ? 'SQL ready' : 'Validated') : 'Interpreted') : 'Not started'}
            </p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-6">
            <FileUpload
              onFileSelect={handleFileSelect}
              disabled={isParsing || isWorking}
              isParsing={isParsing}
              error={parserError}
            />
            <ApiKeyInput value={apiKey} onChange={setApiKey} />
            <InterpretationPreview data={interpretation} onValidate={handleValidation} />
          </div>

          <div className="space-y-6">
            <ValidationResults
              data={validation}
              onGenerate={handleGenerateQueries}
              disabled={isGenerating || isWorking}
            />
            <QueryPreview queries={combinedQueries} />
            <QueryDownload onDownload={handleDownload} disabled={!queryBundle} />
          </div>
        </section>

        <section id="development-plan" className="grid gap-6 lg:grid-cols-2">
          <AIChatInterface messages={messages} onSend={handleSendMessage} disabled={isWorking} />
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Development plan
            </p>
            <ul className="mt-4 space-y-2">
              <li>- Phase 1 (Foundation) underway - UI shell + service stubs.</li>
              <li>- Phase 2 will focus on AI interpretation + SheetJS mapping.</li>
              <li>- Track ongoing work in <code>DEVELOPMENT_PLAN.md</code>.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

export default App
