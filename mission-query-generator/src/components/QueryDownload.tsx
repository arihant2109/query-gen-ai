interface QueryDownloadProps {
  onDownload: () => void
  disabled?: boolean
}

export const QueryDownload = ({ onDownload, disabled }: QueryDownloadProps) => (
  <button
    type="button"
    onClick={onDownload}
    disabled={disabled}
    className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-40"
  >
    Download .sql file
  </button>
)

