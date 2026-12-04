import { useEffect, useState } from 'react'

const BUDGET_HEAD_OPTIONS = [
  'Laboratory Consumable',
  'Laboratory Equipments',
  'Computer Lab Software',
  'Maintenance & Spares',
  'Student R&D',
  'Faculty R&D',
  'Staff Seminar & Workshop',
  'Student Seminar & Workshop',
  'Industrial Visit',
  'Miscellaneous Expenses',
  'SDG',
]

const HEAD_OPENING_BALANCES = {
  'Laboratory Consumable': 137618,
  'Laboratory Equipments': 583718,
  'Computer Lab Software': 74581,
  'Maintenance & Spares': 47650,
  'Student R&D': 70286,
  'Faculty R&D': 100000,
  'Staff Seminar & Workshop': 82040,
  'Student Seminar & Workshop': 55050,
  'Industrial Visit': 50000,
  'Miscellaneous Expenses': 129947,
  SDG: 18000,
}

const fmtBalance = (rupees) =>
  rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export default function UploadBillModal({
  isOpen,
  onClose,
  onSubmit,
  defaultBudgetHead = 'Laboratory Consumable',
  headBalances,
}) {
  const [budgetHead, setBudgetHead] = useState(defaultBudgetHead)
  const [entryDate, setEntryDate] = useState('01.12.2026')
  const [partyName, setPartyName] = useState('')
  const [particulars, setParticulars] = useState('')
  const [billNo, setBillNo] = useState('')
  const [billDate, setBillDate] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [rate, setRate] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [signOperator, setSignOperator] = useState('')
  const [signCoordinator, setSignCoordinator] = useState('')
  const [signHod, setSignHod] = useState('')
  const [signPrincipal, setSignPrincipal] = useState('')
  const [remark, setRemark] = useState('')
  const [attachmentName, setAttachmentName] = useState('')
  const [attachmentFile, setAttachmentFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setBudgetHead(
        BUDGET_HEAD_OPTIONS.includes(defaultBudgetHead)
          ? defaultBudgetHead
          : 'Laboratory Consumable',
      )
      setError('')
      const prevOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = prevOverflow
      }
    }
  }, [isOpen, defaultBudgetHead])

  if (!isOpen) return null

  const openingBalance =
    headBalances?.[budgetHead] ?? HEAD_OPENING_BALANCES[budgetHead] ?? 137618
  const parsedTotal = parseFloat(totalAmount) || 0
  const closingBalance = openingBalance - parsedTotal

  const handleQtyOrRateChange = (nextQty, nextRate) => {
    setQuantity(nextQty)
    setRate(nextRate)
    const q = parseFloat(nextQty)
    const r = parseFloat(nextRate)
    if (!Number.isNaN(q) && !Number.isNaN(r) && q > 0 && r > 0) {
      setTotalAmount((q * r).toFixed(2))
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setAttachmentName(file.name)
      setAttachmentFile(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      setAttachmentName(file.name)
      setAttachmentFile(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!partyName.trim() || !particulars.trim() || !billNo.trim()) {
      setError('Please fill in all required entry and bill fields.')
      return
    }
    if (parsedTotal <= 0) {
      setError('Total amount must be a positive number.')
      return
    }

    setError('')
    setIsSubmitting(true)

    const formattedBillNo = billDate.trim()
      ? `${billNo.trim()} / ${billDate.trim()}`
      : billNo.trim()
    const formattedQtyRate =
      quantity && rate ? `${quantity} / ${rate}` : quantity || ''
    const safeVendor = partyName.trim().replace(/[^a-zA-Z0-9_-]+/g, '_')
    const uploadFileName = attachmentFile
      ? `${entryDate.trim()}_${safeVendor}_${attachmentFile.name}`
      : undefined

    try {
      await onSubmit({
        budgetHead,
        entry: {
          'DATE OF ENTRY': entryDate.trim(),
          'PARTY NAME': partyName.trim(),
          PARTICULAR: particulars.trim(),
          'BILL NO./DATE': formattedBillNo,
          'QTY./RATE': formattedQtyRate,
          'OPENING BALANCE': Number(openingBalance.toFixed(2)),
          'TOTAL AMOUNT RS.': Number(parsedTotal.toFixed(2)),
          'SIGN. OF BILL OPERARTOR': signOperator.trim(),
          'SIGN OF DEPT. BUDGET CO-ORDI.': signCoordinator.trim(),
          'SIGN OF HOD': signHod.trim(),
          'SIGN OF PRINCIPAL': signPrincipal.trim(),
          'CLOSING BALANCE': Number(closingBalance.toFixed(2)),
          REMARK: remark.trim(),
        },
        file: attachmentFile,
        fileName: uploadFileName,
      })

      setPartyName('')
      setParticulars('')
      setBillNo('')
      setBillDate('')
      setQuantity('1')
      setRate('')
      setTotalAmount('')
      setSignOperator('')
      setSignCoordinator('')
      setSignHod('')
      setSignPrincipal('')
      setRemark('')
      setAttachmentName('')
      setAttachmentFile(null)
      setError('')
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save entry to Google Sheets.',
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
      aria-labelledby="upload-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[720px] p-7 bg-white rounded-[20px] shadow-[0px_24px_64px_0px_rgba(0,0,0,0.25)] flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="upload-modal-title"
              className="text-[#17211D] text-[20px] font-bold"
            >
              Upload bill entry
            </h2>
            <p className="text-[#6B746F] text-sm">
              Add a new entry to the department bill book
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
          Entry details
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Budget head *
            </span>
            <select
              value={budgetHead}
              onChange={(e) => setBudgetHead(e.target.value)}
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none focus:border-[#0F6B57]"
            >
              {BUDGET_HEAD_OPTIONS.map((head) => (
                <option key={head} value={head}>
                  {head}
                </option>
              ))}
            </select>
          </label>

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
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Party name / vendor *
          </span>
          <input
            type="text"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            placeholder="e.g. Ayush Enterprises or faculty / student name"
            className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Particulars / item description *
          </span>
          <textarea
            value={particulars}
            onChange={(e) => setParticulars(e.target.value)}
            placeholder="e.g. Virtual reality kit setup, 3 pin top multiplug"
            className="h-20 px-3.5 py-3 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm leading-5 outline-none resize-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
          />
        </label>

        <div className="text-[#0F6B57] text-xs font-semibold uppercase tracking-wide">
          Bill and amounts
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Bill no. *
            </span>
            <input
              type="text"
              value={billNo}
              onChange={(e) => setBillNo(e.target.value)}
              placeholder="e.g. 1332/4.4.26"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Bill date *
            </span>
            <input
              type="text"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              placeholder="dd.mm.yyyy"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Quantity *
            </span>
            <input
              type="number"
              min="1"
              step="any"
              value={quantity}
              onChange={(e) => handleQtyOrRateChange(e.target.value, rate)}
              placeholder="1"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Rate (₹) *
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={rate}
              onChange={(e) => handleQtyOrRateChange(quantity, e.target.value)}
              placeholder="0.00"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Opening balance (₹)
            </span>
            <div className="h-11 px-3.5 bg-[#F4F3EF] rounded-[10px] border border-[#D5D1C7] flex items-center justify-between">
              <span className="text-[#17211D] text-sm font-medium">
                {fmtBalance(openingBalance)}
              </span>
              <span className="text-[#6B746F] text-xs font-medium">Auto</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Closing balance (₹)
            </span>
            <div className="h-11 px-3.5 bg-[#F4F3EF] rounded-[10px] border border-[#D5D1C7] flex items-center justify-between">
              <span className="text-[#17211D] text-sm font-medium">
                {fmtBalance(closingBalance)}
              </span>
              <span className="text-[#6B746F] text-xs font-medium">Auto</span>
            </div>
          </div>
        </div>

        <p className="text-[#6B746F] text-xs leading-4">
          Total amount must be a positive number. Check that quantity × rate
          matches before submitting. Opening balance is the head&apos;s current
          balance, and closing balance = opening balance − total amount.
        </p>

        <div className="text-[#0F6B57] text-xs font-semibold uppercase tracking-wide">
          Signatures
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Sign of bill operator
            </span>
            <input
              type="text"
              value={signOperator}
              onChange={(e) => setSignOperator(e.target.value)}
              placeholder="Type name to sign"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Sign of dept. budget co-ordinator
            </span>
            <input
              type="text"
              value={signCoordinator}
              onChange={(e) => setSignCoordinator(e.target.value)}
              placeholder="Type name to sign"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[#17211D] text-xs font-semibold">
              Sign of HOD
            </span>
            <input
              type="text"
              value={signHod}
              onChange={(e) => setSignHod(e.target.value)}
              placeholder="Type name to sign"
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
              placeholder="Type name to sign"
              className="h-11 px-3.5 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm outline-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
            />
          </label>
        </div>

        <div className="text-[#0F6B57] text-xs font-semibold uppercase tracking-wide">
          Remark and attachment
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Remark (optional)
          </span>
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Add any remark for this entry"
            className="h-20 px-3.5 py-3 bg-white rounded-[10px] border border-[#D5D1C7] text-[#17211D] text-sm leading-5 outline-none resize-none placeholder:text-[#9AA29D] focus:border-[#0F6B57]"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-[#17211D] text-xs font-semibold">
            Attachment (optional)
          </span>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="h-24 bg-[#FAF9F6] hover:bg-[#F4F3EF] rounded-xl border border-[#D5D1C7] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="text-[#17211D] text-sm font-semibold">
              {attachmentName || 'Drop the bill or invoice scan here'}
            </span>
            <span className="text-[#6B746F] text-xs">
              {attachmentName
                ? 'Click to choose a different file'
                : 'or browse files · PDF or JPG'}
            </span>
          </label>
        </div>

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
