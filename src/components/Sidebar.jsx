import { useState } from 'react'

const GROUPS = [
  { label: 'Overview', items: ['Dashboard', 'Advance', 'Available Budget'] },
  {
    label: 'Labs & Equipment',
    items: [
      'Laboratory Equipments',
      'Computer Lab Software',
      'Laboratory Consumable',
      'Maintenance & Spares',
    ],
  },
  { label: 'Research', items: ['Student R&D', 'Faculty R&D'] },
  {
    label: 'Training & Events',
    items: [
      'Staff Seminar & Workshop',
      'Student Seminar & Workshop',
      'Industrial Visit',
    ],
  },
  { label: 'Other', items: ['Miscellaneous Expenses', 'SDG'] },
]

export default function Sidebar({ activeItem, onSelectItem, children }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F4F3EF] font-sans">
      <button
        type="button"
        className="fixed left-3 top-3 z-40 rounded-lg bg-[#10201B] p-2 text-white lg:hidden cursor-pointer"
        onClick={() => setOpen(!open)}
        aria-label="Menu"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6l16 0" />
          <path d="M4 12l16 0" />
          <path d="M4 18l16 0" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar-scrollbar fixed inset-y-0 left-0 z-30 flex w-[272px] flex-col justify-between overflow-y-auto bg-[#10201B] px-4 pb-6 pt-7 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 px-2 pb-2">
            <div className="flex size-9 items-center justify-center rounded-[10px] bg-[#0F6B57] text-lg font-bold text-white">
              ₹
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-base font-bold text-white">Bill Book</span>
              <span className="text-xs text-[#A9BBB3]">
                AI &amp; DS Department
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-5" aria-label="Main navigation">
            {GROUPS.map((g) => (
              <div key={g.label} className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-[1px] text-[#6F867C]">
                  {g.label}
                </span>
                {g.items.map((item) => {
                  const isActive = item === activeItem
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        onSelectItem(item)
                        setOpen(false)
                      }}
                      className={`flex h-[38px] items-center gap-2.5 rounded-[10px] px-3 text-left text-sm transition-colors cursor-pointer ${isActive
                        ? 'bg-[#1D3B32] font-semibold text-white'
                        : 'font-medium text-[#A9BBB3] hover:bg-[#162B24]'
                        }`}
                    >
                      <span
                        className={`size-1.5 rounded-full shrink-0 ${isActive ? 'bg-[#4ADE9A]' : 'bg-[#3A5148]'
                          }`}
                      />
                      <span className="truncate">{item}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex items-center gap-2.5 rounded-xl bg-[#162B24] p-3">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#0F6B57] text-xs font-bold text-white">
            SS
          </div>
          <div className="flex flex-col gap-px min-w-0">
            <span className="text-[13px] font-semibold text-white truncate">
              Mrs.Sanap S.S
            </span>
            <span className="text-xs text-[#A9BBB3] truncate">
              Budget Co-ordinator
            </span>
          </div>
        </div>
        <div className="mt-6 flex items-center gap-2.5 rounded-xl bg-[#162B24] p-3">
          <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#0F6B57] text-xs font-bold text-white">
            RB
          </div>
          <div className="flex flex-col gap-px min-w-0">
            <span className="text-[13px] font-semibold text-white truncate">
              Dr. R. R. Bhandari
            </span>
            <span className="text-xs text-[#A9BBB3] truncate">
              Head of Department
            </span>
          </div>
        </div>
      </aside>

      <main className="flex flex-col gap-6 p-4 pt-16 sm:p-8 lg:ml-[272px] lg:pt-8">
        {children}
      </main>
    </div>
  )
}
