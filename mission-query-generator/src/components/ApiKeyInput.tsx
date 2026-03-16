interface ApiKeyInputProps {
  value: string
  onChange: (value: string) => void
}

export const ApiKeyInput = ({ value, onChange }: ApiKeyInputProps) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
    <div className="flex flex-col gap-2">
      <label htmlFor="gemini-api-key" className="text-sm font-semibold text-slate-300">
        Gemini API Key
      </label>
      <input
        id="gemini-api-key"
        type="password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="AIzaSy***************"
        className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm focus:border-brand focus:outline-none"
      />
      <p className="text-xs text-slate-500">
        Keys are stored only in memory while the app is running.
      </p>
    </div>
  </div>
)

