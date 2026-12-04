import { useMemo } from 'react'
import KpiGrid from '../components/KpiGrid'
import BudgetUtilizationCard from '../components/BudgetUtilizationCard'
import MonthlyTrendCard from '../components/MonthlyTrendCard'
import CategoryBreakdownCard from '../components/CategoryBreakdownCard'
import { LEDGER_HEADS_CONFIG } from '../data/ledgerHeadsConfig'
import {
  BUDGET_UTILIZATION,
  CATEGORY_BREAKDOWN,
  KPI_CARDS,
  MONTHLY_SPENDING,
} from '../data/dashboardData'

const fmtRupee = (rupees, decimals = true) =>
  rupees.toLocaleString('en-IN', {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  })

const fmtCompactRupee = (rupees) => {
  if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(1).replace(/\.0$/, '')}L`
  }
  if (rupees >= 1000) {
    return `₹${Math.round(rupees / 1000)}K`
  }
  return `₹${Math.round(rupees)}`
}

const FY_MONTHS = [
  { key: '2026-04', month: 'Apr' },
  { key: '2026-05', month: 'May' },
  { key: '2026-06', month: 'Jun' },
  { key: '2026-07', month: 'Jul' },
  { key: '2026-08', month: 'Aug' },
  { key: '2026-09', month: 'Sep' },
  { key: '2026-10', month: 'Oct' },
  { key: '2026-11', month: 'Nov' },
  { key: '2026-12', month: 'Dec' },
  { key: '2027-01', month: 'Jan' },
  { key: '2027-02', month: 'Feb' },
  { key: '2027-03', month: 'Mar' },
]

export default function Dashboard({
  summaryData,
  ledgerByHead,
  isLoading = false,
  error = null,
  onRetry,
  onNavigate,
  onOpenUpload,
}) {
  const { kpiCards, utilization, categories } = useMemo(() => {
    if (!summaryData || Object.keys(summaryData.byItemName).length === 0) {
      return {
        kpiCards: KPI_CARDS,
        utilization: BUDGET_UTILIZATION,
        categories: CATEGORY_BREAKDOWN,
      }
    }

    const headRows = Object.values(LEDGER_HEADS_CONFIG).map((cfg) => {
      const row = summaryData.byItemName[cfg.summaryItemName]
      const budgetPaise = row ? row.budgetPaise : cfg.budgetPaise
      const spentPaise = row ? row.spentPaise : 0
      const balancePaise = row ? row.balancePaise : budgetPaise - spentPaise
      const percent =
        budgetPaise > 0 ? Math.round((spentPaise / budgetPaise) * 100) : 0

      return {
        name: cfg.title,
        budgetPaise,
        spentPaise,
        balancePaise,
        percent,
      }
    })

    const totalBudgetPaise =
      summaryData.totals.budgetPaise ||
      headRows.reduce((s, r) => s + r.budgetPaise, 0)
    const totalSpentPaise =
      summaryData.totals.spentPaise ||
      headRows.reduce((s, r) => s + r.spentPaise, 0)
    const totalBalancePaise =
      summaryData.totals.balancePaise || totalBudgetPaise - totalSpentPaise

    const usedPct =
      totalBudgetPaise > 0
        ? ((totalSpentPaise / totalBudgetPaise) * 100).toFixed(1)
        : '0.0'
    const remainingPct = (100 - Number(usedPct)).toFixed(1)

    const topHead = [...headRows].sort(
      (a, b) => b.spentPaise - a.spentPaise,
    )[0]

    const cards = [
      {
        id: 'sanctioned',
        label: 'Total budget sanctioned',
        value: `₹${fmtRupee(totalBudgetPaise / 100)}`,
        subtitle: `${headRows.length} budget heads · FY 2026-27`,
        variant: 'default',
        subtitleTone: 'neutral',
      },
      {
        id: 'spent',
        label: 'Total spent',
        value: `₹${fmtRupee(totalSpentPaise / 100)}`,
        subtitle: `${usedPct}% of sanctioned budget`,
        variant: 'default',
        subtitleTone: 'amber',
      },
      {
        id: 'balance',
        label: 'Balance available',
        value: `₹${fmtRupee(totalBalancePaise / 100)}`,
        subtitle: `${remainingPct}% still unspent`,
        variant: 'featured',
        subtitleTone: 'light',
      },
      {
        id: 'top-category',
        label: 'Top expense category',
        value: topHead?.name || '—',
        subtitle: topHead
          ? `₹${fmtRupee(topHead.spentPaise / 100)} of ₹${fmtRupee(topHead.budgetPaise / 100)} spent`
          : '—',
        variant: 'default',
        subtitleTone: 'green',
        compactValue: true,
      },
    ]

    return {
      kpiCards: cards,
      utilization: {
        percent: Number(usedPct),
        description: `of ₹${fmtRupee(totalBudgetPaise / 100, false)} sanctioned has been spent`,
        spent: `₹${fmtRupee(totalSpentPaise / 100)}`,
        remaining: `₹${fmtRupee(totalBalancePaise / 100)}`,
      },
      categories: headRows.map((r) => ({
        name: r.name,
        spent: `₹${fmtRupee(r.spentPaise / 100, false)}`,
        total: `₹${fmtRupee(r.budgetPaise / 100, false)}`,
        percent: r.percent,
      })),
    }
  }, [summaryData])

  const monthlySpending = useMemo(() => {
    const allEntries = Object.values(ledgerByHead ?? {}).flat()
    if (allEntries.length === 0) return MONTHLY_SPENDING

    const byMonth = {}
    for (const entry of allEntries) {
      const ym = String(entry.entryDate ?? '').slice(0, 7)
      if (!ym) continue
      byMonth[ym] = (byMonth[ym] ?? 0) + entry.amountPaise / 100
    }

    return FY_MONTHS.map(({ key, month }) => {
      const amount = Math.round(byMonth[key] ?? 0)
      return {
        month,
        amount,
        label: amount > 0 ? fmtCompactRupee(amount) : '',
      }
    })
  }, [ledgerByHead])

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold text-[#17211D]">Dashboard</h1>
          <p className="text-sm text-[#6B746F]">
            Artificial Intelligence &amp; Data Science · Department Bill Book
            2026-27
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

      {isLoading && !summaryData && (
        <div className="rounded-xl border border-[#E3E0D8] bg-white px-4 py-3 text-xs font-medium text-[#6B746F]">
          Syncing summary &amp; ledger totals from Google Sheets…
        </div>
      )}

      <KpiGrid cards={kpiCards} onNavigate={onNavigate} />

      <div className="flex flex-col lg:flex-row items-stretch gap-4">
        <BudgetUtilizationCard
          utilization={utilization}
          onNavigate={onNavigate}
        />
        <MonthlyTrendCard data={monthlySpending} />
      </div>

      <CategoryBreakdownCard categories={categories} onNavigate={onNavigate} />
    </>
  )
}
