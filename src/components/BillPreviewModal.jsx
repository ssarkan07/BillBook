import { useEffect } from 'react'

const fmtRupee = (paise) =>
  (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

function getGoogleDrivePreviewUrl(url) {
  if (!url || !url.includes('drive.google.com')) return null
  const fileMatch = url.match(/\/file\/d\/([-\w]{10,})/)
  if (fileMatch) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`
  }
  const idMatch = url.match(/[?&]id=([-\w]{10,})/)
  if (idMatch) {
    return `https://drive.google.com/file/d/${idMatch[1]}/preview`
  }
  return null
}

export default function BillPreviewModal({ entry, onClose }) {
  useEffect(() => {
    if (!entry) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [entry])

  if (!entry) return null

  const drivePreviewUrl = getGoogleDrivePreviewUrl(entry.attachmentUrl)
  const isPdf = entry.attachmentName?.toLowerCase().endsWith('.pdf')

  return (
    <div
      className="no-scrollbar fixed inset-0 z-50 bg-neutral-950/70 flex items-start justify-center overflow-y-auto p-4 sm:py-12"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bill-preview-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[640px] p-6 bg-white rounded-[20px] shadow-[0px_24px_64px_0px_rgba(0,0,0,0.25)] flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="bill-preview-title"
              className="text-[#17211D] text-[18px] font-bold"
            >
              Bill / Invoice
            </h2>
            <p className="text-[#6B746F] text-xs">
              {entry.partyName} · Bill No. {entry.billNo} · ₹
              {fmtRupee(entry.amountPaise)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-9 bg-[#F4F3EF] hover:bg-[#E8E6DF] rounded-[10px] flex items-center justify-center text-[#6B746F] text-sm font-semibold cursor-pointer"
            aria-label="Close bill preview"
          >
            ✕
          </button>
        </div>

        <div className="rounded-xl border border-[#E3E0D8] bg-[#FAF9F6] p-4">
          {drivePreviewUrl ? (
            <iframe
              src={drivePreviewUrl}
              title={`Bill ${entry.billNo}`}
              className="w-full h-[460px] rounded-lg bg-white"
            />
          ) : entry.attachmentUrl ? (
            isPdf ? (
              <iframe
                src={entry.attachmentUrl}
                title={`Bill ${entry.billNo}`}
                className="w-full h-[460px] rounded-lg bg-white"
              />
            ) : (
              <img
                src={entry.attachmentUrl}
                alt={`Bill ${entry.billNo} from ${entry.partyName}`}
                className="max-h-[460px] w-full object-contain rounded-lg bg-white"
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <div className="size-12 rounded-xl bg-[#E3F1EC] text-[#0F6B57] flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-[#17211D]">
                {entry.particulars}
              </p>
              <p className="text-xs text-[#6B746F] max-w-sm">
                No scanned bill or invoice image is attached to this entry yet.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          {entry.attachmentUrl && drivePreviewUrl && (
            <a
              href={entry.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-white hover:bg-[#F4F3EF] rounded-xl border border-[#D5D1C7] text-[#17211D] text-sm font-semibold transition-colors"
            >
              Open in Google Drive ↗
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#0F6B57] hover:bg-[#0c5948] rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
