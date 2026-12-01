export interface LedgerHeadConfig {
  title: string
  coordinator: string
  budgetPaise: number
}

const DEFAULT_COORDINATOR = 'Prof. Sandhya Aghav'

export const LEDGER_HEADS_CONFIG: Record<string, LedgerHeadConfig> = {
  'Laboratory Equipments': {
    title: 'Laboratory Equipments',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 70000000,
  },
  'Computer Lab Software': {
    title: 'Computer Lab Software',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Laboratory Consumable': {
    title: 'Laboratory Consumable',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  'Maintenance & Spares': {
    title: 'Maintenance & Spares',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 5000000,
  },
  'Student R&D': {
    title: 'Student R&D',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Faculty R&D': {
    title: 'Faculty R&D',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Staff Seminar & Workshop': {
    title: 'Staff Seminar & Workshop',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 10000000,
  },
  'Student Seminar & Workshop': {
    title: 'Student Seminar & Workshop',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  'Industrial Visit': {
    title: 'Industrial Visit',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 5000000,
  },
  'Miscellaneous Expenses': {
    title: 'Miscellaneous Expenses',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 15000000,
  },
  SDG: {
    title: 'SDG',
    coordinator: DEFAULT_COORDINATOR,
    budgetPaise: 2000000,
  },
}
