import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  disabled?: boolean
  isParsing?: boolean
  error?: string | null
}

export const FileUpload = ({ onFileSelect, disabled, isParsing, error }: FileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return
    onFileSelect(files[0])
  }

  return (
    <div
      className={`rounded-2xl border-2 border-dashed p-8 transition-all ${
        dragActive ? 'border-brand bg-brand-light/10' : 'border-slate-700'
      } ${disabled ? 'opacity-60' : 'cursor-pointer hover:border-brand'}`}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragActive(true)
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragActive(false)
        if (disabled) return
        handleFiles(event.dataTransfer.files)
      }}
      onClick={() => inputRef.current?.click()}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <Upload className="h-12 w-12 text-brand" />
        <div>
          <p className="text-xl font-semibold">Drop your Excel file here</p>
          <p className="text-sm text-slate-400">Any format works - the AI will understand it.</p>
        </div>
        <button
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
          disabled={disabled}
        >
          {isParsing ? 'Parsing...' : 'Select file'}
        </button>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
        disabled={disabled}
      />
    </div>
  )
}

