import { useMemo } from 'react'
import { GeminiClient } from '../lib/geminiClient'

export const useGemini = (apiKey: string) => {
  const client = useMemo(() => {
    if (!apiKey) return null
    try {
      return new GeminiClient({ apiKey })
    } catch (error) {
      console.error(error)
      return null
    }
  }, [apiKey])

  return {
    geminiClient: client,
    status: apiKey ? 'ready' : 'missing_key',
  } as const
}


