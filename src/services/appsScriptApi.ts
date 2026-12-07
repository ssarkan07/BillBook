import type { LedgerEntry } from '../hooks/useLedgerEntries'
import type { AdvanceEntry } from '../pages/Advance'

const getAppsScriptUrl = () => {
  const url = import.meta.env.VITE_APPS_SCRIPT_URL
  if (!url) {
    throw new Error('VITE_APPS_SCRIPT_URL is not configured in .env')
  }
  return url
}

function normalizeDateToIso(raw: unknown): string {
  if (!raw) return ''
  const str = String(raw).trim()
  if (!str) return ''

  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10)
  }

  const dmyMatch = str.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/)
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0')
    const month = dmyMatch[2].padStart(2, '0')
    const year = dmyMatch[3].length === 2 ? `20${dmyMatch[3]}` : dmyMatch[3]
    return `${year}-${month}-${day}`
  }

  const parsed = new Date(str)
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear()
    const month = String(parsed.getMonth() + 1).padStart(2, '0')
    const day = String(parsed.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return str
}

function parseAmountToRupees(raw: unknown): number {
  if (typeof raw === 'number' && !Number.isNaN(raw)) {
    return raw
  }
  const cleaned = String(raw ?? '')
    .replace(/[₹,\s/-]/g, '')
    .trim()
  if (!cleaned) return 0
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : 0
}

function parseAmountToPaise(raw: unknown): number {
  return Math.round(parseAmountToRupees(raw) * 100)
}

function mapSheetRowToEntry(
  row: Record<string, unknown>,
  index: number,
): LedgerEntry {
  const billInvoice = String(row['Bill/Invoice'] ?? '').trim()
  const signOperator = String(row['SIGN. OF BILL OPERARTOR'] ?? '').trim()
  const signCoordinator = String(
    row['SIGN OF DEPT. BUDGET CO-ORDI.'] ?? '',
  ).trim()
  const hodVal = String(row['SIGN OF HOD'] ?? '').trim()
  const principalVal = String(row['SIGN OF PRINCIPAL'] ?? '').trim()

  return {
    id: `row-${row._rowNumber ?? index}`,
    entryDate: normalizeDateToIso(row['DATE OF ENTRY']),
    partyName: String(row['PARTY NAME'] ?? '').trim(),
    particulars: String(row['PARTICULAR'] ?? '').trim(),
    billNo: String(row['BILL NO./DATE'] ?? '').trim(),
    qtyRate: String(row['QTY./RATE'] ?? '').trim(),
    amountPaise: parseAmountToPaise(row['TOTAL AMOUNT RS.']),
    hodSigned: Boolean(hodVal),
    principalSigned: Boolean(principalVal),
    signOperator: signOperator || undefined,
    signCoordinator: signCoordinator || undefined,
    signHod: hodVal || undefined,
    signPrincipal: principalVal || undefined,
    attachmentUrl: billInvoice || undefined,
  }
}

export async function fetchSheetEntries(
  sheetName: string,
): Promise<LedgerEntry[]> {
  const baseUrl = getAppsScriptUrl()
  const url = `${baseUrl}?sheet=${encodeURIComponent(sheetName)}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch "${sheetName}" (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || `Apps Script error for "${sheetName}"`)
  }
  const rows: Record<string, unknown>[] = Array.isArray(json.rows)
    ? json.rows
    : []
  return rows.map(mapSheetRowToEntry)
}

export interface SummaryRowStats {
  item: string
  budgetPaise: number
  spentPaise: number
  balancePaise: number
}

export interface SummarySheetData {
  byItemName: Record<string, SummaryRowStats>
  totals: {
    budgetPaise: number
    spentPaise: number
    balancePaise: number
  }
}

export function parseSummaryPayload(summaryJson: {
  rows?: Record<string, unknown>[]
  totals?: Record<string, unknown> | null
}): SummarySheetData {
  const rows = Array.isArray(summaryJson?.rows) ? summaryJson.rows : []
  const byItemName: Record<string, SummaryRowStats> = {}

  let sumBudget = 0
  let sumSpent = 0
  let sumBalance = 0

  for (const row of rows) {
    const item = String(row['Items'] ?? '').trim()
    if (!item) continue
    const rawBudget = row['Budgetted Amount']
    const rawSpent = row['Total Used Amount']
    const rawBalance = row['Closing balance']

    // Skip sub-header/spacer rows where all 3 numeric columns are blank
    if (rawBudget === '' && rawSpent === '' && rawBalance === '') continue

    const budgetPaise = parseAmountToPaise(rawBudget)
    const spentPaise = parseAmountToPaise(rawSpent)
    const balancePaise =
      rawBalance !== '' && rawBalance !== undefined
        ? parseAmountToPaise(rawBalance)
        : budgetPaise - spentPaise

    byItemName[item] = {
      item,
      budgetPaise,
      spentPaise,
      balancePaise,
    }

    sumBudget += budgetPaise
    sumSpent += spentPaise
    sumBalance += balancePaise
  }

  const rawTotals = summaryJson?.totals
  const totals = {
    budgetPaise:
      rawTotals && rawTotals['Budgetted Amount'] !== ''
        ? parseAmountToPaise(rawTotals['Budgetted Amount'])
        : sumBudget,
    spentPaise:
      rawTotals && rawTotals['Total Used Amount'] !== ''
        ? parseAmountToPaise(rawTotals['Total Used Amount'])
        : sumSpent,
    balancePaise:
      rawTotals && rawTotals['Closing balance'] !== ''
        ? parseAmountToPaise(rawTotals['Closing balance'])
        : sumBalance,
  }

  return { byItemName, totals }
}

export async function fetchSummaryData(): Promise<SummarySheetData> {
  const baseUrl = getAppsScriptUrl()
  const res = await fetch(`${baseUrl}?sheet=summary`)
  if (!res.ok) {
    throw new Error(`Failed to fetch summary (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script error for summary')
  }
  return parseSummaryPayload(json)
}

export interface AvailableBudgetHead {
  id: number
  name: string
  shortName: string
  sanction: number
  expenses: number
  available: number
  sharePercent: number
  utilizationPercent: number
  color: string
  category: string
}

const HEAD_COLORS = [
  '#0F6B57',
  '#3B6E9C',
  '#549E8E',
  '#7FA6C9',
  '#C9731A',
  '#E09A5B',
  '#8B74A8',
  '#B7B3A8',
  '#6B746F',
]

function toShortHeadName(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes('equipment')) return 'Lab Equipment'
  if (lower.includes('computer')) return 'Computer Lab'
  if (lower.includes('consumable')) return 'Lab Consumable'
  if (lower.includes('maintenance')) return 'Maintenance'
  if (lower.includes('research')) return 'R&D'
  if (lower.includes('staff')) return 'Staff Seminar'
  if (lower.includes('student')) return 'Student Seminar'
  if (lower.includes('industrial')) return 'Industrial Visit'
  if (lower.includes('miscellan')) return 'Misc.'
  return name.slice(0, 16)
}

export function parseAvailableBudgetPayload(budgetJson: {
  rows?: Record<string, unknown>[]
  totals?: Record<string, unknown> | null
}): {
  heads: AvailableBudgetHead[]
  totals: { sanction: number; expenses: number; available: number }
} {
  const rows = Array.isArray(budgetJson?.rows) ? budgetJson.rows : []
  const parsedRows = rows.map((row, idx) => {
    const name = String(row['Budget Head'] ?? '').trim()
    const sanction = parseAmountToRupees(row['Budget Sanction'])
    const expenses = parseAmountToRupees(row['Expenses till date'])
    const rawAvail = row['Available Balance']
    const available =
      rawAvail !== '' && rawAvail !== undefined
        ? parseAmountToRupees(rawAvail)
        : sanction - expenses

    return {
      id: Number(row['Sr. No.']) || idx + 1,
      name,
      shortName: toShortHeadName(name),
      sanction,
      expenses,
      available,
      color: HEAD_COLORS[idx % HEAD_COLORS.length],
      category: String(row['Expenses category'] ?? '').trim(),
    }
  })

  const totalSanction =
    parsedRows.reduce((s, r) => s + r.sanction, 0) ||
    parseAmountToRupees(budgetJson?.totals?.['Budget Sanction'])
  const totalExpenses =
    parsedRows.reduce((s, r) => s + r.expenses, 0) ||
    parseAmountToRupees(budgetJson?.totals?.['Expenses till date'])
  const totalAvailable =
    parsedRows.reduce((s, r) => s + r.available, 0) ||
    parseAmountToRupees(budgetJson?.totals?.['Available Balance'])

  const heads: AvailableBudgetHead[] = parsedRows.map((r) => ({
    ...r,
    sharePercent: totalSanction > 0 ? (r.sanction / totalSanction) * 100 : 0,
    utilizationPercent: r.sanction > 0 ? (r.expenses / r.sanction) * 100 : 0,
  }))

  return {
    heads,
    totals: {
      sanction: totalSanction,
      expenses: totalExpenses,
      available: totalAvailable,
    },
  }
}

export async function fetchAvailableBudgetData() {
  const baseUrl = getAppsScriptUrl()
  const res = await fetch(
    `${baseUrl}?sheet=${encodeURIComponent('Available budget')}`,
  )
  if (!res.ok) {
    throw new Error(`Failed to fetch Available budget (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script error for Available budget')
  }
  return parseAvailableBudgetPayload(json)
}

export function parseAdvancePayload(advanceJson: {
  rows?: Record<string, unknown>[]
}): AdvanceEntry[] {
  const rows = Array.isArray(advanceJson?.rows) ? advanceJson.rows : []
  return rows.map((row, idx) => {
    const remark = String(row['REMARK'] ?? '').trim()
    const hodVal = String(row['SIGN OF HOD'] ?? '').trim()
    const principalVal = String(row['SIGN OF PRINCIPAL'] ?? '').trim()
    const isSettled =
      /^(done|settled|yes|completed)/i.test(remark) ||
      remark.toUpperCase().includes('DONE') ||
      remark.toUpperCase().includes('SETTLED')

    return {
      id: `adv-${row._rowNumber ?? idx}`,
      entryDate: normalizeDateToIso(row['DATE OF ENTRY']),
      partyName: String(row['PARTY NAME'] ?? '').trim(),
      particular: String(row['PARTICULAR'] ?? '').trim(),
      amountPaise: parseAmountToPaise(row['TOTAL AMOUNT RS.']),
      hodApproved: Boolean(hodVal),
      principalApproved: Boolean(principalVal),
      settled: isSettled,
    }
  })
}

export async function fetchAdvanceEntries(): Promise<AdvanceEntry[]> {
  const baseUrl = getAppsScriptUrl()
  const res = await fetch(`${baseUrl}?sheet=Advance`)
  if (!res.ok) {
    throw new Error(`Failed to fetch Advance (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script error for Advance')
  }
  return parseAdvancePayload(json)
}

export interface AppendAdvancePayload {
  'DATE OF ENTRY': string
  'PARTY NAME': string
  PARTICULAR: string
  'TOTAL AMOUNT RS.': number
  'SIGN OF HOD'?: string
  'SIGN OF PRINCIPAL'?: string
  REMARK?: string
}

export async function appendAdvanceEntry(entry: AppendAdvancePayload) {
  const baseUrl = getAppsScriptUrl()
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      sheetName: 'Advance',
      entry,
    }),
  })
  if (!res.ok) {
    throw new Error(`Failed to save advance entry (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script failed to save advance entry')
  }
  return json
}

export async function fetchAllBillBookData() {
  const baseUrl = getAppsScriptUrl()
  const res = await fetch(`${baseUrl}?action=all`)
  if (!res.ok) {
    throw new Error(`Failed to fetch BillBook data (${res.status})`)
  }
  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script error for action=all')
  }

  const sheetsByName: Record<string, LedgerEntry[]> = {}
  if (json.sheets && typeof json.sheets === 'object') {
    for (const [sheetName, sheetObj] of Object.entries(
      json.sheets as Record<string, { rows?: Record<string, unknown>[] }>,
    )) {
      const rows = Array.isArray(sheetObj?.rows) ? sheetObj.rows : []
      sheetsByName[sheetName] = rows.map(mapSheetRowToEntry)
    }
  }

  return {
    sheetsByName,
    summary: json.summary ? parseSummaryPayload(json.summary) : null,
    availableBudget: json.availableBudget
      ? parseAvailableBudgetPayload(json.availableBudget)
      : null,
    advance: json.advance ? parseAdvancePayload(json.advance) : [],
  }
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      const commaIdx = result.indexOf(',')
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result)
    }
    reader.onerror = () => reject(new Error('Failed to read attachment file'))
    reader.readAsDataURL(file)
  })
}

export interface AppendEntryPayload {
  sheetName: string
  entry: {
    'DATE OF ENTRY': string
    'PARTY NAME': string
    PARTICULAR: string
    'BILL NO./DATE': string
    'QTY./RATE': string
    'OPENING BALANCE': number
    'TOTAL AMOUNT RS.': number
    'SIGN. OF BILL OPERARTOR'?: string
    'SIGN OF DEPT. BUDGET CO-ORDI.'?: string
    'SIGN OF HOD'?: string
    'SIGN OF PRINCIPAL'?: string
    'CLOSING BALANCE': number
    REMARK?: string
  }
  file?: File | null
  fileName?: string
}

export async function appendSheetEntry({
  sheetName,
  entry,
  file,
  fileName,
}: AppendEntryPayload): Promise<{
  rowNumber: number
  srNo: number
  billUrl: string
}> {
  const baseUrl = getAppsScriptUrl()

  const payload: Record<string, unknown> = {
    sheetName,
    entry,
  }

  if (file) {
    const base64 = await readFileAsBase64(file)
    payload.file = {
      fileName: fileName || file.name,
      mimeType: file.type || 'application/octet-stream',
      fileData: base64,
    }
  }

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`Failed to save entry (${res.status})`)
  }

  const json = await res.json()
  if (json.status !== 'success') {
    throw new Error(json.message || 'Apps Script failed to save entry')
  }

  return {
    rowNumber: json.rowNumber,
    srNo: json.srNo,
    billUrl: json.billUrl || '',
  }
}
