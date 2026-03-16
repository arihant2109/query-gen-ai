export interface SheetData {
  name: string
  headers: string[]
  rows: (string | number | boolean | null)[][]
  rowCount: number
}

export interface ParsedExcel {
  sheets: Record<string, SheetData>
  fileName: string
  uploadedAt: number
}

