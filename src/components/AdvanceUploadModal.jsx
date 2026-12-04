import { useEffect, useState } from 'react'

export default function AdvanceUploadModal({ isOpen, onClose, onSubmit }) {
  const [entryDate, setEntryDate] = useState('04.12.2026')
  const [partyName, setPartyName] = useState('')
  const [particular, setParticular] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [signHod, setSignHod] = useState('')
  const [signPrincipal, setSignPrincipal] = useState('')
  const [settled, setSettled] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setError('')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  const parsedTotal = parseFloat(totalAmount) || 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!partyName.trim() || !particular.trim()) {
      setError('Please fill in party name and particular.')
      return
    }
    if (parsedTotal <= 0) {
      setError('Total amount must be a positive number.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await onSubmit({
        'DATE OF ENTRY': entryDate.trim(),
        'PARTY NAME': partyName.trim(),
        PARTICULAR: particular.trim(),
        'TOTAL AMOUNT RS.': Number(parsedTotal.toFixed(2)),
        'SIGN OF HOD': signHod.trim(),
        'SIGN OF PRINCIPAL': signPrincipal.trim(),
        REMARK: settled ? 'DONE' : 'Pending',
      })

      setPartyName('')
      setParticular('')
      setTotalAmount('')
      setSignHod('')
      setSignPrincipal('')
      setSettled(false)
      setError('')
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save advance entry to Google Sheets.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="no-scrollbar fixed inset-0 z-50 bg-neutral-950/70 flex items-start justify-center overflow-y-auto p-4 sm:py-12"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="advance-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[640px] p-7 bg-white rounded-[20px] shadow-[0px_24px_64px_0px_rgba(0,0,0,0.25)] flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="advance-modal-title"
              className="text-[#17211D] text-[20px] font-bold"
            >
              Upload advance entry
            </h2>
            <p className="text-[#6B746F] text-sm">
              Record an advance paid before the bill is received
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-9 bg-[#F4F3EF] hover:bg-[#E8E6DF] rounded-[10px] flex items-center justify-center text-[#6B746F] text-sm font-semibold cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-[10px] bg-[#FBEBD7] text-[#C9731A] text-xs font-semibold">
            {error}
          </div>
        )}

        <div className="text-[#0F6B57] text-xs font-semibold uppercase tracking-wide">
          Advance details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Date of entry *
            </span>
            <input
              type="text"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              placeholder="dd.mm.yyyy"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Total amount (₹) *
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Party name / faculty *
          </span>
          <input
            type="text"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            placeholder="e.g. Mrs.Sanap S.S or vendor name"
            className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Particular *
          </span>
          <textarea
            value={particular}
            onChange={(e) => setParticular(e.target.value)}
            placeholder="e.g. Advance for Industrial Visit travel & accommodation"
            className="h-20 px-3.5 py-3 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm leading-5 outline-none resize-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
          />
        </label>

        <div className="text-[#0F6B57] text-xs font-semibold uppercase tracking-wide">
          Approvals &amp; status
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Sign of HOD
            </span>
            <input
              type="text"
              value={signHod}
              onChange={(e) => setSignHod(e.target.value)}
              placeholder="Type name to approve"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Sign of principal
            </span>
            <input
              type="text"
              value={signPrincipal}
              onChange={(e) => setSignPrincipal(e.target.value)}
              placeholder="Type name to approve"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Settlement status
          </span>
          <select
            value={settled ? 'settled' : 'pending'}
            onChange={(e) => setSettled(e.target.value === 'settled')}
            className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none focus:border-[#0F6B57]"
          >
            <option value="pending">Pending …</option>
            <option value="settled">Settled ✓</option>
          </select>
        </label>

        <div className="flex justify-end items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-5 py-3 bg-white hover:bg-[#F4F3EF] rounded-xl border border-[#D5D1C7] text-[#17211D] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-3 bg-[#0F6B57] hover:bg-[#0c5948] rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting…' : 'Submit entry'}
          </button>
        </div>
      </form>
    </div>
  )
}
