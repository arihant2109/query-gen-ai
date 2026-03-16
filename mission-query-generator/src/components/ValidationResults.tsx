import type { ValidationResult } from '../types/ai'

interface ValidationResultsProps {
  data: ValidationResult | null
  onGenerate?: () => void
  disabled?: boolean
}

export const ValidationResults = ({ data, onGenerate, disabled }: ValidationResultsProps) => {
  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
        Validation results will appear after interpretation runs.
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Data quality</p>
          <p className="text-3xl font-semibold text-white">{data.score}/100</p>
        </div>
        <div className="text-right text-sm text-slate-400">
          <p>{data.strengths.length} strengths</p>
          <p>{data.warnings.length} warnings</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Strengths</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-200">
            {data.strengths.map((item) => (
              <li key={item}>✅ {item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-400">Warnings</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-200">
            {data.warnings.map((item) => (
              <li key={item}>⚠️ {item}</li>
            ))}
          </ul>
        </div>
      </div>

      {onGenerate && (
        <button
          type="button"
          onClick={onGenerate}
          disabled={disabled}
          className="mt-6 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-40"
        >
          Generate SQL
        </button>
      )}
    </div>
  )
}

