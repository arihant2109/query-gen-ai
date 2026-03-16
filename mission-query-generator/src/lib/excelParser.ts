import * as XLSX from 'xlsx'
import type { ParsedExcel, SheetData } from '../types/excel'

export const parseExcel = async (file: File): Promise<ParsedExcel> => {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })

  const sheets: Record<string, SheetData> = {}

  workbook.SheetNames.forEach((name) => {
    const worksheet = workbook.Sheets[name]
    const data = XLSX.utils.sheet_to_json<(string | number | null)[]>(worksheet, {
      header: 1,
      defval: null,
      blankrows: false,
      raw: false,
      dateNF: 'yyyy-mm-dd',
    })

    const headers = (data[0] as string[] | undefined) ?? []
    const rows = data.length > 1 ? (data.slice(1) as (string | number | boolean | null)[][]) : []
    console.log('rows', rows);
    sheets[name] = {
      name,
      headers: headers.map((header) => header?.toString().trim()),
      rows,
      rowCount: rows.length,
    }
  })

  return {
    sheets,
    fileName: file.name,
    uploadedAt: Date.now(),
  }
}

