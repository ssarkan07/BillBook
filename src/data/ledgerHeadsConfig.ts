export interface LedgerHeadConfig {
  title: string
  sheetName: string
  summaryItemName: string
  coordinator: string
  budgetPaise: number
}

const DEFAULT_COORDINATOR = 'Mrs.Sanap S.S'

export const LEDGER_HEADS_CONFIG: Record<string, LedgerHeadConfig> = {
  'Laboratory Equipments': {
    title: 'Laboratory Equipments',
    sheetName: 'laboratory Equipments',
    summaryItemName: 'Laboratory Equipments',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 70000000,
  },
  'Computer Lab Software': {
    title: 'Computer Lab Software',
    sheetName: 'computer lab software',
    summaryItemName: 'Computer Labs and Software',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Laboratory Consumable': {
    title: 'Laboratory Consumable',
    sheetName: 'laboratory consumable',
    summaryItemName: 'Laboratory Consumables',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  'Maintenance & Spares': {
    title: 'Maintenance & Spares',
    sheetName: 'maintenance spares',
    summaryItemName: 'Maintenance and spares',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 5000000,
  },
  'Student R&D': {
    title: 'Student R&D',
    sheetName: 'research and development student R&D',
    summaryItemName: 'Students',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Faculty R&D': {
    title: 'Faculty R&D',
    sheetName: 'faculty R&D',
    summaryItemName: 'Faculty',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Staff Seminar & Workshop': {
    title: 'Staff Seminar & Workshop',
    sheetName: 'training & travel seminar & workshop for staff',
    summaryItemName: 'Training and Travel',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Student Seminar & Workshop': {
    title: 'Student Seminar & Workshop',
    sheetName: 'seminar & workshop for student',
    summaryItemName: 'ii)Seminar/Workshop for students',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  'Industrial Visit': {
    title: 'Industrial Visit',
    sheetName: 'industrial visit',
    summaryItemName: 'iii)Industrial Visit',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 5000000,
  },
  'Miscellaneous Expenses': {
    title: 'Miscellaneous Expenses',
    sheetName: 'miscellance expenses',
    summaryItemName: 'Miscellaneous Expenses',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  SDG: {
    title: 'SDG',
    sheetName: 'SDG',
    summaryItemName: 'SDG',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 2000000,
  },
}
