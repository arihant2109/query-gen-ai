import { useCallback, useState } from 'react'
import { parseExcel } from '../lib/excelParser'
import type { ParsedExcel } from '../types/excel'

export const useExcelParser = () => {
  const [isParsing, setIsParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parseFile = useCallback(async (file: File): Promise<ParsedExcel | null> => {
    setIsParsing(true)
    setError(null)
    try {
      const parsed = await parseExcel(file)
      return parsed
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse Excel file')
      return null
    } finally {
      setIsParsing(false)
    }
  }, [])

  return {
    parseFile,
    isParsing,
    error,
  }
}

