import { useEffect, useMemo, useState } from 'react'
import { useLedgerEntries, type LedgerEntry } from '../hooks/useLedgerEntries'

const fmt = (paise: number, decimals = true) =>
  (paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: 2,
  })

const fmtDate = (d: string) => d.split('-').reverse().join('.')

type Filter = 'all' | 'signed' | 'pending'

export interface LedgerPageProps {
  title: string
  coordinator?: string
  budgetPaise: number
  entries?: LedgerEntry[]
  onOpenUpload?: () => void
}

export default function LedgerPage({
  title,
  coordinator = 'Prof. Sandhya Aghav',
  budgetPaise,
  entries: propEntries,
  onOpenUpload,
}: LedgerPageProps) {
  const { data } = useLedgerEntries(title)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [newestFirst, setNewestFirst] = useState(true)

  useEffect(() => {
    setQ('')
    setFilter('all')
    setNewestFirst(true)
  }, [title])

  const entries: LedgerEntry[] = propEntries ?? data ?? []
  const signed = (e: LedgerEntry) => e.hodSigned && e.principalSigned
  const spent = entries.reduce((s, e) => s + e.amountPaise, 0)
  const signedCount = entries.filter(signed).length

  const rows = useMemo(() => {
    return entries
      .filter((e) => e.partyName.toLowerCase().includes(q.toLowerCase()))
      .filter((e) =>
        filter === 'all' ? true : filter === 'signed' ? signed(e) : !signed(e),
      )
      .sort((a, b) =>
        newestFirst
          ? b.entryDate.localeCompare(a.entryDate)
          : a.entryDate.localeCompare(b.entryDate),
      )
  }, [entries, q, filter, newestFirst])

  const chip = (key: Filter, label: string) => (
    <button
      type="button"
      onClick={() => setFilter(key)}
      className={`rounded-full px-3.5 py-[9px] text-[13px] font-semibold cursor-pointer ${filter === key
          ? 'bg-[#E3F1EC] text-[#0F6B57]'
          : 'border border-[#E3E0D8] text-[#6B746F]'
        }`}
    >
      {label}
    </button>
  )

  const badge = (ok: boolean, label: string) => (
    <span
      className={`rounded-full px-2 py-1 text-[11px] font-semibold ${ok ? 'bg-[#DDF3E7] text-[#1E8E5A]' : 'bg-[#FBEBD7] text-[#C9731A]'
        }`}
    >
      {ok ? `${label} ✓` : `${label} …`}
    </span>
  )

  const stats: [string, string][] = [
    ['Budget', `₹${fmt(budgetPaise)}`],
    ['Spent', `₹${fmt(spent)}`],
    ['Balance', `₹${fmt(budgetPaise - spent)}`],
    ['Entries', String(entries.length)],
  ]

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#17211D]">{title}</h1>
          <p className="text-sm text-[#6B746F]">
            Ledger · Dept. Budget Co-ordinator: {coordinator}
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([l, v]) => (
          <div
            key={l}
            className="flex flex-col gap-1 rounded-[14px] border border-[#E3E0D8] bg-white px-5 py-4"
          >
            <span className="text-xs font-medium text-[#6B746F]">{l}</span>
            <span className="text-xl font-bold text-[#17211D]">{v}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by party name…"
            className="h-11 w-full rounded-xl border border-[#D5D1C7] bg-white px-3.5 text-sm outline-none placeholder:text-[#9AA29D] sm:w-[340px]"
          />
          {chip('all', `All (${entries.length})`)}
          {chip('signed', `Fully signed (${signedCount})`)}
          {chip('pending', `Pending (${entries.length - signedCount})`)}
        </div>
        <button
          type="button"
          onClick={() => setNewestFirst(!newestFirst)}
          className="rounded-xl border border-[#D5D1C7] bg-white px-4 py-[11px] text-[13px] font-semibold text-[#17211D] cursor-pointer"
        >
          Sort: Date, {newestFirst ? 'newest' : 'oldest'} first &nbsp;▾
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E3E0D8] bg-white">
        <div className="overflow-x-auto">
          <div className="min-w-[1020px]">
            <div className="flex h-11 items-center bg-[#F1F0EB] px-4 text-xs font-semibold text-[#6B746F]">
              <span className="w-10">#</span>
              <span className="w-24">Date</span>
              <span className="w-44">Party name</span>
              <span className="w-[244px]">Particulars</span>
              <span className="w-[170px]">Bill no. / date</span>
              <span className="w-[78px]">Qty / rate</span>
              <span className="w-[108px] text-right">Amount (₹)</span>
              <span className="w-40 pl-6">Approvals</span>
            </div>
            {rows.length === 0 ? (
              <div className="flex h-20 items-center justify-center border-b border-[#EEEDE7] px-4 text-[13px] text-[#6B746F]">
                {entries.length === 0
                  ? 'No bill entries recorded yet.'
                  : 'No entries match your search or filter.'}
              </div>
            ) : (
              rows.map((e, i) => (
                <div
                  key={e.id}
                  className="flex h-[60px] items-center border-b border-[#EEEDE7] px-4 text-[13px] leading-[18px] text-[#17211D]"
                >
                  <span className="w-10 text-[#6B746F]">{i + 1}</span>
                  <span className="w-24">{fmtDate(e.entryDate)}</span>
                  <span className="w-44">{e.partyName}</span>
                  <span className="w-[244px]">{e.particulars}</span>
                  <span className="w-[170px]">{e.billNo}</span>
                  <span className="w-[78px]">{e.qtyRate || '—'}</span>
                  <span className="w-[108px] text-right font-semibold">
                    {fmt(e.amountPaise)}
                  </span>
                  <span className="flex w-40 gap-1.5 pl-6">
                    {badge(e.hodSigned, 'HOD')}
                    {badge(e.principalSigned, 'Principal')}
                  </span>
                </div>
              ))
            )}
            <div className="flex h-[52px] items-center justify-between px-4">
              <span className="text-[13px] font-medium text-[#6B746F]">
                Showing {rows.length} of {entries.length} entries
              </span>

            </div>
          </div>
        </div>
      </div>
    </>
  )
}
