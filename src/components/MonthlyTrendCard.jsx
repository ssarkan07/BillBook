import { MONTHLY_SPENDING } from '../data/dashboardData'

const MAX_BAR_HEIGHT_PX = 120

export default function MonthlyTrendCard({ data = MONTHLY_SPENDING }) {
  const maxAmount = Math.max(...data.map((d) => d.amount), 1)

  return (
    <div className="flex-1 min-w-0 p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-[2px]">
        <h2 className="text-[#17211D] text-[15px] font-semibold">
          Monthly spending trend
        </h2>
        <p className="text-[#6B746F] text-[13px]">
          Bill entries by month, Apr 2026 - Mar 2027
        </p>
      </div>

      <div className="w-full overflow-x-auto">
        <div className="min-w-[540px] h-[190px] grid grid-cols-12 gap-2 items-end pt-6">
          {data.map((entry) => {
            const hasSpend = entry.amount > 0
            const barHeight = hasSpend
              ? Math.max(
                  Math.round((entry.amount / maxAmount) * MAX_BAR_HEIGHT_PX),
                  4,
                )
              : 3

            return (
              <div
                key={entry.month}
                className="flex flex-col items-center justify-end gap-1.5 h-full"
              >
                {hasSpend && (
                  <span className="text-[#17211D] text-[11px] font-semibold leading-none">
                    {entry.label}
                  </span>
                )}
                <div
                  className={`w-[34px] transition-all ${
                    hasSpend
                      ? 'bg-[#0F6B57] rounded-[6px]'
                      : 'bg-[#E8ECE9] rounded-[2px]'
                  }`}
                  style={{ height: `${barHeight}px` }}
                  title={`${entry.month}: ${entry.label || '₹0'}`}
                />
                <span className="text-[#6B746F] text-[12px] font-medium">
                  {entry.month}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
