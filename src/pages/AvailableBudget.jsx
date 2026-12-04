import { useMemo } from 'react'
import { BUDGET_HEADS } from '../data/availableBudgetData'

const SUBTITLE_CLASSES = {
  neutral: 'text-[#6B746F]',
  amber: 'text-[#C9731A]',
  green: 'text-[#1E8E5A]',
  light: 'text-[#BFE3D8]',
}

const fmtRupee = (n) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: 0 })

const fmtRupeeDecimals = (n) =>
  n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const fmtAmount = (n) =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const MAX_BAR_PX = 188

export default function AvailableBudget({
  budgetData,
  isLoading = false,
  error = null,
  onRetry,
  onOpenUpload,
}) {
  const heads = budgetData?.heads?.length ? budgetData.heads : BUDGET_HEADS

  const {
    totalSanction,
    totalExpenses,
    totalAvailable,
    utilizationPct,
    availablePct,
    highestHead,
    zeroExpenseHeads,
    zeroExpenseTotal,
    rankedHeads,
    maxSanction,
    kpiCards,
  } = useMemo(() => {
    const sanction =
      budgetData?.totals?.sanction ??
      heads.reduce((s, h) => s + h.sanction, 0)
    const expenses =
      budgetData?.totals?.expenses ??
      heads.reduce((s, h) => s + h.expenses, 0)
    const available =
      budgetData?.totals?.available ??
      heads.reduce((s, h) => s + h.available, 0)

    const usedPct =
      sanction > 0 ? ((expenses / sanction) * 100).toFixed(1) : '0.0'
    const availPct = (100 - Number(usedPct)).toFixed(1)
    const ranked = [...heads].sort(
      (a, b) => b.utilizationPercent - a.utilizationPercent,
    )
    const top = ranked[0]
    const zeroHeads = heads.filter((h) => h.expenses === 0)
    const zeroTotal = zeroHeads.reduce((s, h) => s + h.available, 0)
    const maxS = Math.max(...heads.map((h) => h.sanction), 1)

    const cards = [
      {
        id: 'sanction',
        label: 'Total budget sanction',
        value: `₹${fmtRupeeDecimals(sanction)}`,
        subtitle: `${heads.length} budget heads · FY 2026-27`,
        variant: 'default',
        subtitleTone: 'neutral',
      },
      {
        id: 'expenses',
        label: 'Expenses till date',
        value: `₹${fmtRupeeDecimals(expenses)}`,
        subtitle: `${usedPct}% of sanction used`,
        variant: 'default',
        subtitleTone: 'amber',
      },
      {
        id: 'balance',
        label: 'Available balance',
        value: `₹${fmtRupeeDecimals(available)}`,
        subtitle: `${availPct}% still available`,
        variant: 'featured',
        subtitleTone: 'light',
      },
      {
        id: 'utilization',
        label: 'Overall utilization',
        value: `${usedPct}%`,
        subtitle: top
          ? `Highest: ${top.shortName} at ${top.utilizationPercent.toFixed(1)}%`
          : '—',
        secondarySubtitle: `${zeroHeads.length} heads have no expenses yet`,
        variant: 'default',
        subtitleTone: 'green',
      },
    ]

    return {
      totalSanction: sanction,
      totalExpenses: expenses,
      totalAvailable: available,
      utilizationPct: usedPct,
      availablePct: availPct,
      highestHead: top,
      zeroExpenseHeads: zeroHeads,
      zeroExpenseTotal: zeroTotal,
      rankedHeads: ranked,
      maxSanction: maxS,
      kpiCards: cards,
    }
  }, [budgetData, heads])

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#17211D]">
            Available Budget
          </h1>
          <p className="text-sm text-[#6B746F]">
            Sanction vs expenses per budget head · FY 2026-27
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
      </header>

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

      {isLoading && !budgetData && (
        <div className="rounded-xl border border-[#E3E0D8] bg-white px-4 py-3 text-xs font-medium text-[#6B746F]">
          Loading Available budget from Google Sheets…
        </div>
      )}

      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        aria-label="Available budget summary"
      >
        {kpiCards.map((card) => {
          const isFeatured = card.variant === 'featured'
          return (
            <div
              key={card.id}
              className={`min-h-[140px] p-5 rounded-[16px] flex flex-col justify-start gap-1.5 ${
                isFeatured
                  ? 'bg-[#0F6B57] text-white'
                  : 'bg-white border border-[#E3E0D8] text-[#17211D]'
              }`}
            >
              <span
                className={`text-[12px] font-medium ${
                  isFeatured ? 'text-[#BFE3D8]' : 'text-[#6B746F]'
                }`}
              >
                {card.label}
              </span>
              <span
                className={`text-[28px] font-bold tracking-tight ${
                  isFeatured ? 'text-white' : 'text-[#17211D]'
                }`}
              >
                {card.value}
              </span>
              <span
                className={`text-[12px] font-medium ${
                  SUBTITLE_CLASSES[card.subtitleTone]
                }`}
              >
                {card.subtitle}
              </span>
              {card.secondarySubtitle && (
                <span className="text-[12px] text-[#6B746F]">
                  {card.secondarySubtitle}
                </span>
              )}
            </div>
          )
        })}
      </section>

      <section className="p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[#17211D] text-[15px] font-semibold">
            Where the sanction is allocated
          </h2>
          <p className="text-[#6B746F] text-[12px]">
            Share of the total ₹{fmtRupee(totalSanction)} sanction by budget head
          </p>
        </div>

        <div className="w-full h-7 flex gap-[2px] rounded-lg overflow-hidden bg-white">
          {heads.map((head) => (
            <div
              key={head.id}
              className="h-full transition-all"
              style={{
                width: `${head.sharePercent}%`,
                backgroundColor: head.color,
              }}
              title={`${head.name}: ${head.sharePercent.toFixed(1)}% (₹${fmtRupee(head.sanction)})`}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
          {heads.map((head) => (
            <div key={head.id} className="flex items-center gap-2.5">
              <span
                className="size-2.5 rounded-full shrink-0"
                style={{ backgroundColor: head.color }}
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[#17211D] text-[12px] font-semibold truncate">
                  {head.name}
                </span>
                <span className="text-[#6B746F] text-[12px]">
                  {head.sharePercent.toFixed(1)}% · ₹{fmtRupee(head.sanction)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col lg:flex-row items-stretch gap-4">
        <div className="flex-1 min-w-0 p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[#17211D] text-[15px] font-semibold">
                Sanction vs expenses vs available
              </h2>
              <p className="text-[#6B746F] text-[12px]">
                Per budget head, in rupees
              </p>
            </div>
            <div className="flex items-center gap-3.5 text-[12px] font-medium text-[#6B746F]">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#D8D6CE]" />
                Sanction
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#0F6B57]" />
                Expenses
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#8FBDB0]" />
                Available
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="h-[215px] border-b border-[#E3E0D8] grid grid-cols-9 gap-2 items-end px-1">
                {heads.map((head) => {
                  const sanctionH = Math.max(
                    Math.round((head.sanction / maxSanction) * MAX_BAR_PX),
                    6,
                  )
                  const expenseH =
                    head.expenses > 0
                      ? Math.max(
                          Math.round(
                            (head.expenses / maxSanction) * MAX_BAR_PX,
                          ),
                          3,
                        )
                      : 0
                  const availH = Math.max(
                    Math.round((head.available / maxSanction) * MAX_BAR_PX),
                    6,
                  )

                  return (
                    <div
                      key={head.id}
                      className="flex items-end justify-center gap-1 h-full"
                    >
                      <div
                        className="w-3.5 bg-[#D8D6CE] rounded-t-sm"
                        style={{ height: `${sanctionH}px` }}
                        title={`Sanction: ₹${fmtRupee(head.sanction)}`}
                      />
                      <div
                        className="w-3.5 bg-[#0F6B57] rounded-t-sm"
                        style={{ height: `${expenseH}px` }}
                        title={`Expenses: ₹${fmtRupee(head.expenses)}`}
                      />
                      <div
                        className="w-3.5 bg-[#8FBDB0] rounded-t-sm"
                        style={{ height: `${availH}px` }}
                        title={`Available: ₹${fmtRupee(head.available)}`}
                      />
                    </div>
                  )
                })}
              </div>
              <div className="grid grid-cols-9 gap-2 pt-2.5 px-1">
                {heads.map((head) => (
                  <span
                    key={head.id}
                    className="text-center text-[#6B746F] text-[11px] font-medium leading-tight"
                  >
                    {head.shortName}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[360px] shrink-0 p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[#17211D] text-[15px] font-semibold">
              Utilization by head
            </h2>
            <p className="text-[#6B746F] text-[12px]">
              Expenses as a share of each head&apos;s sanction
            </p>
          </div>

          <div className="flex flex-col gap-0.5">
            {rankedHeads.map((head) => {
              const isZero = head.utilizationPercent === 0
              return (
                <div key={head.id} className="h-7 flex items-center gap-3">
                  <span className="w-28 text-[#17211D] text-[12px] font-medium truncate">
                    {head.shortName}
                  </span>
                  <div className="flex-1 h-2.5 bg-[#E8ECE9] rounded-[5px] overflow-hidden">
                    {!isZero && (
                      <div
                        className="h-full bg-[#0F6B57] rounded-[5px]"
                        style={{
                          width: `${Math.min(head.utilizationPercent, 100)}%`,
                        }}
                      />
                    )}
                  </div>
                  <span
                    className={`w-12 text-right text-[12px] font-semibold ${
                      isZero ? 'text-[#9AA29D]' : 'text-[#17211D]'
                    }`}
                  >
                    {head.utilizationPercent.toFixed(1)}%
                  </span>
                </div>
              )
            })}
          </div>

          <div className="px-3 py-2.5 bg-[#E3F1EC] rounded-[10px] flex flex-col gap-0.5">
            <span className="text-[#0F6B57] text-[12px] font-semibold">
              No expenses yet
            </span>
            <span className="text-[#6B746F] text-[12px] leading-4">
              {zeroExpenseHeads.length > 0
                ? `${zeroExpenseHeads.map((h) => h.shortName).join(', ')} · ₹${fmtRupee(zeroExpenseTotal)} fully available`
                : 'All budget heads have recorded expenses'}
            </span>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-[16px] border border-[#E3E0D8] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="h-11 bg-[#F1F0EB] text-[12px] font-semibold text-[#6B746F]">
                <th className="w-12 px-4">#</th>
                <th className="w-52 px-4">Budget head</th>
                <th className="w-32 px-4 text-right">Sanction (₹)</th>
                <th className="w-32 px-4 text-right">Expenses (₹)</th>
                <th className="w-32 px-4 text-right">Available (₹)</th>
                <th className="px-4">Expense category</th>
              </tr>
            </thead>
            <tbody>
              {heads.map((head) => (
                <tr
                  key={head.id}
                  className="h-14 border-t border-[#EEEDE7] text-[12px] text-[#17211D]"
                >
                  <td className="px-4 text-[#6B746F]">{head.id}</td>
                  <td className="px-4 font-semibold">{head.name}</td>
                  <td className="px-4 text-right">{fmtAmount(head.sanction)}</td>
                  <td className="px-4 text-right">{fmtAmount(head.expenses)}</td>
                  <td className="px-4 text-right">
                    {fmtAmount(head.available)}
                  </td>
                  <td className="px-4 text-[#6B746F] leading-4">
                    {head.category}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="h-12 border-t border-[#E3E0D8] bg-[#F1F0EB] text-[12px] font-bold text-[#17211D]">
                <td className="px-4" />
                <td className="px-4">Total</td>
                <td className="px-4 text-right">{fmtAmount(totalSanction)}</td>
                <td className="px-4 text-right">{fmtAmount(totalExpenses)}</td>
                <td className="px-4 text-right">{fmtAmount(totalAvailable)}</td>
                <td className="px-4" />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  )
}
