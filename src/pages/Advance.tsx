import { useMemo, useState, type ReactNode } from 'react'

export interface AdvanceEntry {
  id: string
  entryDate: string
  partyName: string
  particular: string
  amountPaise: number
  hodApproved: boolean
  principalApproved: boolean
  settled: boolean
}

const inr = (paise: number) =>
  (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const fmtDate = (d: string) => d.split('-').reverse().join('.')

type Filter = 'all' | 'settled' | 'pending'

function Badge({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span
      className={`rounded-full px-2 py-1 text-[11px] font-semibold ${ok ? 'bg-[#DDF3E7] text-[#1E8E5A]' : 'bg-[#FBEBD7] text-[#C9731A]'
        }`}
    >
      {children}
    </span>
  )
}

export default function Advance({
  entries = [],
  isLoading = false,
  error = null,
  onRetry,
  onOpenUpload,
}: {
  entries?: AdvanceEntry[]
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onOpenUpload?: () => void
}) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [newestFirst, setNewestFirst] = useState(true)

  const settled = entries.filter((r) => r.settled)
  const pending = entries.filter((r) => !r.settled)
  const sum = (list: AdvanceEntry[]) =>
    list.reduce((a, r) => a + r.amountPaise, 0)

  const visible = useMemo(() => {
    const filtered = entries
      .filter((r) =>
        filter === 'all' ? true : filter === 'settled' ? r.settled : !r.settled,
      )
      .filter((r) => r.partyName.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) =>
        newestFirst
          ? b.entryDate.localeCompare(a.entryDate)
          : a.entryDate.localeCompare(b.entryDate),
      )
    return filtered
  }, [entries, q, filter, newestFirst])

  const chip = (key: Filter, label: string, n: number) => (
    <button
      key={key}
      type="button"
      onClick={() => setFilter(key)}
      className={`rounded-full px-3.5 py-[9px] text-[13px] font-semibold cursor-pointer ${filter === key
        ? 'bg-[#E3F1EC] text-[#0F6B57]'
        : 'border border-[#E3E0D8] text-[#6B746F]'
        }`}
    >
      {label} ({n})
    </button>
  )

  const stat = (label: string, value: string) => (
    <div className="flex min-w-0 flex-col gap-1 rounded-[14px] border border-[#E3E0D8] bg-white px-5 py-4">
      <span className="text-xs font-medium text-[#6B746F]">{label}</span>
      <span className="text-xl font-bold text-[#17211D]">{value}</span>
    </div>
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#17211D]">Advance</h1>
          <p className="text-sm text-[#6B746F]">
            Advances paid before the bill is received · tracked separately from
            budget heads
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-[#E3E0D8] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#17211D]">
            FY 2026-27
          </span>
          <button
            type="button"
            onClick={onOpenUpload}
            className="rounded-xl bg-[#0F6B57] hover:bg-[#0c5948] px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            ↑ &nbsp;Upload
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl bg-[#E3F1EC] px-4 py-3">
        <span className="size-2 shrink-0 rounded-full bg-[#0F6B57]" />
        <span className="flex-1 text-[13px] font-medium text-[#0F6B57]">
          Advances are tracked separately. They are not counted against any
          budget head or included in the dashboard totals.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stat('Total advanced', `₹${inr(sum(entries))}`)}
        {stat('Entries', String(entries.length))}
        {stat('Settled', `${settled.length} · ₹${inr(sum(settled))}`)}
        {stat('Pending', `${pending.length} · ₹${inr(sum(pending))}`)}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by party name…"
            className="h-11 w-full rounded-xl border border-[#D5D1C7] bg-white px-3.5 text-sm outline-none placeholder:text-[#9AA29D] sm:w-[340px]"
          />
          {chip('all', 'All', entries.length)}
          {chip('settled', 'Settled', settled.length)}
          {chip('pending', 'Pending', pending.length)}
        </div>
        <button
          type="button"
          onClick={() => setNewestFirst((v) => !v)}
          className="rounded-xl border border-[#D5D1C7] bg-white px-4 py-[11px] text-[13px] font-semibold text-[#17211D] cursor-pointer"
        >
          Sort: Date, {newestFirst ? 'newest' : 'oldest'} first &nbsp;▾
        </button>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F3D2AE] bg-[#FBEBD7] px-4 py-3 text-xs font-medium text-[#C9731A]">
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg bg-white px-3 py-1.5 font-semibold text-[#17211D] border border-[#E3E0D8] cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E3E0D8] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] table-fixed text-left">
            <colgroup>
              <col className="w-[56px]" />
              <col className="w-[112px]" />
              <col className="w-[200px]" />
              <col />
              <col className="w-[126px]" />
              <col className="w-[186px]" />
              <col className="w-[142px]" />
            </colgroup>
            <thead>
              <tr className="h-11 bg-[#F1F0EB] text-xs font-semibold text-[#6B746F]">
                <th className="pl-4 font-semibold">#</th>
                <th className="font-semibold">Date of entry</th>
                <th className="font-semibold">Party name</th>
                <th className="font-semibold">Particular</th>
                <th className="text-right font-semibold">Total amount (₹)</th>
                <th className="pl-4 font-semibold">Approvals</th>
                <th className="font-semibold">Remark</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r, i) => (
                <tr
                  key={r.id}
                  className="h-[60px] border-b border-[#EEEDE7] text-[13px] text-[#17211D]"
                >
                  <td className="pl-4 text-[#6B746F]">{i + 1}</td>
                  <td>{fmtDate(r.entryDate)}</td>
                  <td className="pr-2">{r.partyName}</td>
                  <td className="pr-4 leading-[18px]">{r.particular}</td>
                  <td className="text-right font-semibold">
                    {inr(r.amountPaise)}
                  </td>
                  <td className="pl-4">
                    <div className="flex gap-1.5">
                      <Badge ok={r.hodApproved}>
                        HOD {r.hodApproved ? '✓' : '…'}
                      </Badge>
                      <Badge ok={r.principalApproved}>
                        Principal {r.principalApproved ? '✓' : '…'}
                      </Badge>
                    </div>
                  </td>
                  <td>
                    <Badge ok={r.settled}>
                      {r.settled ? 'Settled ✓' : 'Pending …'}
                    </Badge>
                  </td>
                </tr>
              ))}
              {isLoading && entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="h-[60px] text-center text-sm text-[#6B746F]"
                  >
                    Loading Advance entries from Google Sheets…
                  </td>
                </tr>
              ) : (
                visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="h-[60px] text-center text-sm text-[#6B746F]"
                    >
                      No entries found
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
        <div className="flex h-[52px] items-center justify-between px-4">
          <span className="text-[13px] font-medium text-[#6B746F]">
            Showing {visible.length} of {entries.length} entries
          </span>
          <div className="flex items-center gap-2">

          </div>
        </div>
      </div>
    </>
  )
}
