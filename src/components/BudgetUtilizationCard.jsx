import { BUDGET_UTILIZATION } from '../data/dashboardData'

export default function BudgetUtilizationCard({
  utilization = BUDGET_UTILIZATION,
  onNavigate,
}) {
  const { percent, description, spent, remaining } = utilization

  return (
    <div
      onClick={onNavigate ? () => onNavigate('Available Budget') : undefined}
      className={`w-full lg:w-[340px] shrink-0 p-6 bg-white rounded-[16px] border border-[#E3E0D8] flex flex-col justify-between gap-4 ${
        onNavigate ? 'cursor-pointer' : ''
      }`}
    >
      <h2 className="text-[#17211D] text-[15px] font-semibold">
        Budget utilization
      </h2>

      <div className="flex flex-col gap-[2px]">
        <span className="text-[#0F6B57] text-[56px] leading-none font-bold tracking-tight">
          {percent}%
        </span>
        <span className="text-[#6B746F] text-[13px]">{description}</span>
      </div>

      <div
        className="w-full h-[14px] bg-[#E8ECE9] rounded-[7px] overflow-hidden"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Budget utilization percentage"
      >
        <div
          className="h-full bg-[#0F6B57] rounded-[7px] transition-all duration-300"
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="size-2 bg-[#0F6B57] rounded-full shrink-0" />
          <span className="text-[#6B746F] font-medium">Spent</span>
          <span className="text-[#17211D] font-semibold">{spent}</span>
        </div>
        <div className="flex items-center gap-2 text-[13px]">
          <span className="size-2 bg-[#E8ECE9] rounded-full border border-[#D5D1C7] shrink-0" />
          <span className="text-[#6B746F] font-medium">Remaining</span>
          <span className="text-[#17211D] font-semibold">{remaining}</span>
        </div>
      </div>
    </div>
  )
}
