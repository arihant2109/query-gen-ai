import type { InterpretationResult } from '../types/ai'
import { formatConfidence } from '../lib/utils'

interface InterpretationPreviewProps {
  data: InterpretationResult | null
  onValidate?: () => void
}

export const InterpretationPreview = ({ data, onValidate }: InterpretationPreviewProps) => {
  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
        Upload an Excel file to see AI interpretation results here.
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">AI interpretation</p>
          <p className="text-2xl font-semibold text-white">{data.sheetCount} sheet(s) detected</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Confidence</p>
          <p className="text-xl font-bold text-brand">{formatConfidence(data.confidence)}</p>
        </div>
      </div>

      <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-200">
        {data.summary.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {!!data.issues.length && (
        <div className="mt-5 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-200">
          <p className="font-semibold">Issues to review:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {data.issues.map((issue) => (
              <li key={issue.id}>
                <span className="font-semibold">{issue.severity.toUpperCase()}:</span> {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {onValidate && (
        <button
          type="button"
          onClick={onValidate}
          className="mt-6 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Run validation
        </button>
      )}
    </div>
  )
}

