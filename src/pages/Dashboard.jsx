import KpiGrid from '../components/KpiGrid'
import BudgetUtilizationCard from '../components/BudgetUtilizationCard'
import MonthlyTrendCard from '../components/MonthlyTrendCard'
import CategoryBreakdownCard from '../components/CategoryBreakdownCard'

export default function Dashboard({ onNavigate, onOpenUpload }) {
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

      <KpiGrid onNavigate={onNavigate} />

      <div className="flex flex-col lg:flex-row items-stretch gap-4">
        <BudgetUtilizationCard onNavigate={onNavigate} />
        <MonthlyTrendCard />
      </div>

      <CategoryBreakdownCard onNavigate={onNavigate} />
    </>
  )
}
