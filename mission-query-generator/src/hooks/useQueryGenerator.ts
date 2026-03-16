import { useCallback, useState } from 'react'
import type { InterpretationResult, ValidationResult } from '../types/ai'
import { buildQueryBundleV2 } from '../lib/queryGeneratorV2'
import type { QueryBundle } from '../types/ai'

export const useQueryGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false)

  const generateBundle = useCallback(
    async (interpretation: InterpretationResult, validation: ValidationResult): Promise<QueryBundle> => {
      setIsGenerating(true)
      try {
        // Use V2 generator that matches the exact SQL structure provided
        return buildQueryBundleV2(interpretation, validation)
      } finally {
        setIsGenerating(false)
      }
    },
    [],
  )

  return {
    isGenerating,
    generateBundle,
  }
}

