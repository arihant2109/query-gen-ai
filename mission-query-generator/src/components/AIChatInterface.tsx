import { useState } from 'react'
import type { AIMessage } from '../types/ai'

interface AIChatInterfaceProps {
  messages: AIMessage[]
  onSend: (content: string) => void
  disabled?: boolean
}

export const AIChatInterface = ({ messages, onSend, disabled }: AIChatInterfaceProps) => {
  const [draft, setDraft] = useState('')

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!draft.trim()) return
    onSend(draft.trim())
    setDraft('')
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/60">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div
            key={`${message.timestamp}-${index}`}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                message.role === 'user'
                  ? 'bg-brand text-white shadow-brand/40'
                  : 'bg-slate-800 text-slate-100'
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
      </div>
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-800 p-3"
      >
        <div className="flex gap-3">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about mappings, fixes, or query tweaks..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-2 text-sm text-slate-100 focus:border-brand focus:outline-none"
            disabled={disabled}
          />
          <button
            type="submit"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            disabled={disabled}
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}

