export const SIDEBAR_SECTIONS = [
  {
    title: 'Overview',
    items: ['Dashboard', 'Advance', 'Available Budget'],
  },
  {
    title: 'Labs & Equipment',
    items: [
      'Laboratory Equipments',
      'Computer Lab Software',
      'Laboratory Consumable',
      'Maintenance & Spares',
    ],
  },
  {
    title: 'Research',
    items: ['Student R&D', 'Faculty R&D'],
  },
  {
    title: 'Training & Events',
    items: [
      'Staff Seminar & Workshop',
      'Student Seminar & Workshop',
      'Industrial Visit',
    ],
  },
  {
    title: 'Other',
    items: ['Miscellaneous Expenses', 'SDG'],
  },
]

export const KPI_CARDS = [
  {
    id: 'sanctioned',
    label: 'Total budget sanctioned',
    value: '₹16,70,000.00',
    subtitle: '11 budget heads · FY 2026-27',
    variant: 'default',
    subtitleTone: 'neutral',
  },
  {
    id: 'spent',
    label: 'Total spent',
    value: '₹3,21,109.52',
    subtitle: '19.2% of sanctioned budget',
    variant: 'default',
    subtitleTone: 'amber',
  },
  {
    id: 'balance',
    label: 'Balance available',
    value: '₹13,48,890.48',
    subtitle: '80.8% still unspent',
    variant: 'featured',
    subtitleTone: 'light',
  },
  {
    id: 'top-category',
    label: 'Top expense category',
    value: 'Laboratory Equipments',
    subtitle: '₹1,16,282.00 of ₹7,00,000.00 spent',
    variant: 'default',
    subtitleTone: 'green',
    compactValue: true,
  },
]

export const BUDGET_UTILIZATION = {
  percent: 19.2,
  description: 'of ₹16,70,000 sanctioned has been spent',
  spent: '₹3,21,109.52',
  remaining: '₹13,48,890.48',
}

export const MONTHLY_SPENDING = [
  { month: 'Apr', amount: 12000, label: '₹12K' },
  { month: 'May', amount: 2000, label: '₹2K' },
  { month: 'Jun', amount: 180000, label: '₹1.8L' },
  { month: 'Jul', amount: 16000, label: '₹16K' },
  { month: 'Aug', amount: 75000, label: '₹75K' },
  { month: 'Sep', amount: 11000, label: '₹11K' },
  { month: 'Oct', amount: 20000, label: '₹20K' },
  { month: 'Nov', amount: 0, label: '' },
  { month: 'Dec', amount: 0, label: '' },
  { month: 'Jan', amount: 0, label: '' },
  { month: 'Feb', amount: 0, label: '' },
  { month: 'Mar', amount: 0, label: '' },
]

export const CATEGORY_BREAKDOWN = [
  { name: 'Laboratory Equipments', spent: '₹1,16,282', total: '₹7,00,000', percent: 17 },
  { name: 'Computer Labs & Software', spent: '₹25,419', total: '₹1,00,000', percent: 25 },
  { name: 'Laboratory Consumables', spent: '₹12,382', total: '₹1,50,000', percent: 8 },
  { name: 'Maintenance & Spares', spent: '₹2,350', total: '₹50,000', percent: 5 },
  { name: 'Student R&D', spent: '₹29,714', total: '₹1,00,000', percent: 30 },
  { name: 'Faculty R&D', spent: '₹0', total: '₹1,00,000', percent: 0 },
  { name: 'Staff Seminar & Workshop', spent: '₹17,960', total: '₹1,00,000', percent: 18 },
  { name: 'Student Seminar & Workshop', spent: '₹94,950', total: '₹1,50,000', percent: 63 },
  { name: 'Industrial Visit', spent: '₹0', total: '₹50,000', percent: 0 },
  { name: 'Miscellaneous Expenses', spent: '₹20,053', total: '₹1,50,000', percent: 13 },
  { name: 'SDG', spent: '₹2,000', total: '₹20,000', percent: 10 },
]
