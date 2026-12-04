import { CATEGORY_BREAKDOWN } from '../data/dashboardData'

const CATEGORY_TO_NAV = {
  'Computer Labs & Software': 'Computer Lab Software',
  'Laboratory Consumables': 'Laboratory Consumable',
}

export default function CategoryBreakdownCard({
  categories = CATEGORY_BREAKDOWN,
  onNavigate,
}) {
  return (
    <section className="p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-[2px]">
          <h2 className="text-[#17211D] text-[15px] font-semibold">
            Category breakdown
          </h2>
          <p className="text-[#6B746F] text-[13px]">
            Spent vs remaining for every budget head (bar = 100% of that
            head&apos;s budget)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12px] font-medium text-[#6B746F]">
          <div className="flex items-center gap-1.5">
            <span className="size-2 bg-[#0F6B57] rounded-full" />
            <span>Spent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 bg-[#C9731A] rounded-full" />
            <span>Over 60% used</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-2 bg-[#E8ECE9] rounded-full border border-[#D5D1C7]" />
            <span>Remaining</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {categories.map((category) => {
          const isWarning = category.percent > 60
          const barColor = isWarning ? 'bg-[#C9731A]' : 'bg-[#0F6B57]'
          const percentColor = isWarning ? 'text-[#C9731A]' : 'text-[#17211D]'
          const navTarget = CATEGORY_TO_NAV[category.name] ?? category.name

          return (
            <div
              key={category.name}
              onClick={onNavigate ? () => onNavigate(navTarget) : undefined}
              className={`min-h-9 py-1.5 grid grid-cols-1 md:grid-cols-[220px_1fr_220px_56px] items-center gap-2 md:gap-4 ${
                onNavigate
                  ? 'cursor-pointer hover:bg-[#F4F3EF]/60 rounded-lg px-1 -mx-1'
                  : ''
              }`}
            >
              <span className="text-[#17211D] text-[14px] font-medium truncate">
                {category.name}
              </span>

              <div className="w-full h-[14px] bg-[#E8ECE9] rounded-[7px] overflow-hidden">
                {category.percent > 0 && (
                  <div
                    className={`h-full rounded-[7px] ${barColor}`}
                    style={{ width: `${Math.min(category.percent, 100)}%` }}
                  />
                )}
              </div>

              <span className="md:text-right text-[#6B746F] text-[13px] font-medium">
                {category.spent} / {category.total}
              </span>

              <span
                className={`md:text-right text-[13px] font-bold ${percentColor}`}
              >
                {category.percent}%
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
