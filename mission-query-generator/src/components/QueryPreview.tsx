interface QueryPreviewProps {
  queries: string[]
  title?: string
}

export const QueryPreview = ({ queries, title = 'Generated SQL' }: QueryPreviewProps) => {
  if (!queries.length) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
        SQL preview will appear once generation completes.
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">{title}</p>
        <p className="text-xs text-slate-500">{queries.length} statements</p>
      </div>
      <pre className="mt-4 max-h-[400px] overflow-y-auto rounded-xl bg-slate-900/80 p-4 text-xs text-emerald-200">
{queries.join('\n\n')}
      </pre>
    </div>
  )
}

