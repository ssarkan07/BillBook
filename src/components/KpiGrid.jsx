import { KPI_CARDS } from '../data/dashboardData'

const SUBTITLE_CLASSES = {
  neutral: 'text-[#6B746F]',
  amber: 'text-[#C9731A]',
  green: 'text-[#1E8E5A]',
  light: 'text-[#BFE3D8]',
}

export default function KpiGrid({ cards = KPI_CARDS, onNavigate }) {
  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      aria-label="Key budget metrics"
    >
      {cards.map((card) => {
        const isFeatured = card.variant === 'featured'
        const isClickable = card.id === 'sanctioned' || card.id === 'balance'
        const Tag = isClickable && onNavigate ? 'button' : 'div'

        return (
          <Tag
            key={card.id}
            type={Tag === 'button' ? 'button' : undefined}
            onClick={
              Tag === 'button' ? () => onNavigate('Available Budget') : undefined
            }
            className={`min-h-[140px] p-5 rounded-[16px] flex flex-col justify-between gap-[6px] text-left ${
              isFeatured
                ? 'bg-[#0F6B57] text-white'
                : 'bg-white border border-[#E3E0D8] text-[#17211D]'
            } ${Tag === 'button' ? 'cursor-pointer' : ''}`}
          >
            <span
              className={`text-[13px] font-medium ${
                isFeatured ? 'text-[#BFE3D8]' : 'text-[#6B746F]'
              }`}
            >
              {card.label}
            </span>

            <span
              className={`font-bold tracking-tight ${
                card.compactValue ? 'text-[20px] leading-snug' : 'text-[28px]'
              } ${isFeatured ? 'text-white' : 'text-[#17211D]'}`}
            >
              {card.value}
            </span>

            <span
              className={`text-[13px] font-medium ${
                SUBTITLE_CLASSES[card.subtitleTone]
              }`}
            >
              {card.subtitle}
            </span>
          </Tag>
        )
      })}
    </section>
  )
}
