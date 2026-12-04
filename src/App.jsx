import { useCallback, useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar'
import UploadBillModal from './components/UploadBillModal'
import AdvanceUploadModal from './components/AdvanceUploadModal'
import Dashboard from './pages/Dashboard'
import Advance from './pages/Advance'
import AvailableBudget from './pages/AvailableBudget'
import LedgerPage from './pages/LedgerPage'
import { LEDGER_HEADS_CONFIG } from './data/ledgerHeadsConfig'
import {
  appendAdvanceEntry,
  appendSheetEntry,
  fetchAdvanceEntries,
  fetchAllBillBookData,
  fetchAvailableBudgetData,
  fetchSheetEntries,
  fetchSummaryData,
} from './services/appsScriptApi'

export default function App() {
  const [activeItem, setActiveItem] = useState('Dashboard')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [advanceUploadOpen, setAdvanceUploadOpen] = useState(false)

  const [ledgerByHead, setLedgerByHead] = useState({})
  const [loadingByHead, setLoadingByHead] = useState({})
  const [errorByHead, setErrorByHead] = useState({})

  const [summaryData, setSummaryData] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState(null)

  const [availableBudgetData, setAvailableBudgetData] = useState(null)
  const [availableBudgetLoading, setAvailableBudgetLoading] = useState(false)
  const [availableBudgetError, setAvailableBudgetError] = useState(null)

  const [advanceEntries, setAdvanceEntries] = useState([])
  const [advanceLoaded, setAdvanceLoaded] = useState(false)
  const [advanceLoading, setAdvanceLoading] = useState(false)
  const [advanceError, setAdvanceError] = useState(null)

  const loadAllInitial = useCallback(async () => {
    setSummaryLoading(true)
    setSummaryError(null)
    try {
      const all = await fetchAllBillBookData()
      if (all.summary) setSummaryData(all.summary)
      if (all.availableBudget) setAvailableBudgetData(all.availableBudget)
      if (all.advance) {
        setAdvanceEntries(all.advance)
        setAdvanceLoaded(true)
      }
      if (all.sheetsByName) {
        const mapped = {}
        for (const [key, cfg] of Object.entries(LEDGER_HEADS_CONFIG)) {
          if (all.sheetsByName[cfg.sheetName]) {
            mapped[key] = all.sheetsByName[cfg.sheetName]
          }
        }
        setLedgerByHead((prev) => ({ ...mapped, ...prev }))
      }
    } catch (err) {
      setSummaryError(
        err instanceof Error
          ? err.message
          : 'Failed to load summary from Google Sheets.',
      )
    } finally {
      setSummaryLoading(false)
    }
  }, [])

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true)
    setSummaryError(null)
    try {
      const data = await fetchSummaryData()
      setSummaryData(data)
    } catch (err) {
      setSummaryError(
        err instanceof Error
          ? err.message
          : 'Failed to load summary from Google Sheets.',
      )
    } finally {
      setSummaryLoading(false)
    }
  }, [])

  const loadAvailableBudget = useCallback(async () => {
    setAvailableBudgetLoading(true)
    setAvailableBudgetError(null)
    try {
      const data = await fetchAvailableBudgetData()
      setAvailableBudgetData(data)
    } catch (err) {
      setAvailableBudgetError(
        err instanceof Error
          ? err.message
          : 'Failed to load Available budget from Google Sheets.',
      )
    } finally {
      setAvailableBudgetLoading(false)
    }
  }, [])

  const loadAdvance = useCallback(async () => {
    setAdvanceLoading(true)
    setAdvanceError(null)
    try {
      const rows = await fetchAdvanceEntries()
      setAdvanceEntries(rows)
      setAdvanceLoaded(true)
    } catch (err) {
      setAdvanceError(
        err instanceof Error
          ? err.message
          : 'Failed to load Advance entries from Google Sheets.',
      )
    } finally {
      setAdvanceLoading(false)
    }
  }, [])

  const loadSheet = useCallback(
    async (headKey, { force = false } = {}) => {
      const config = LEDGER_HEADS_CONFIG[headKey]
      if (!config) return
      if (!force && ledgerByHead[headKey] !== undefined) return

      setLoadingByHead((prev) => ({ ...prev, [headKey]: true }))
      setErrorByHead((prev) => ({ ...prev, [headKey]: null }))

      try {
        const rows = await fetchSheetEntries(config.sheetName)
        setLedgerByHead((prev) => ({ ...prev, [headKey]: rows }))
      } catch (err) {
        setErrorByHead((prev) => ({
          ...prev,
          [headKey]:
            err instanceof Error
              ? err.message
              : 'Failed to load entries from Google Sheets.',
        }))
      } finally {
        setLoadingByHead((prev) => ({ ...prev, [headKey]: false }))
      }
    },
    [ledgerByHead],
  )

  useEffect(() => {
    loadAllInitial()
  }, [loadAllInitial])

  useEffect(() => {
    if (activeItem === 'Dashboard' && !summaryData && !summaryLoading) {
      loadSummary()
    } else if (
      activeItem === 'Available Budget' &&
      !availableBudgetData &&
      !availableBudgetLoading
    ) {
      loadAvailableBudget()
    } else if (activeItem === 'Advance' && !advanceLoaded && !advanceLoading) {
      loadAdvance()
    } else if (LEDGER_HEADS_CONFIG[activeItem]) {
      loadSheet(activeItem)
    }
  }, [
    activeItem,
    summaryData,
    summaryLoading,
    availableBudgetData,
    availableBudgetLoading,
    advanceLoaded,
    advanceLoading,
    loadSummary,
    loadAvailableBudget,
    loadAdvance,
    loadSheet,
  ])

  const headBalances = useMemo(() => {
    const balances = {}
    for (const [key, config] of Object.entries(LEDGER_HEADS_CONFIG)) {
      const summaryRow = summaryData?.byItemName?.[config.summaryItemName]
      if (summaryRow) {
        balances[key] = summaryRow.balancePaise / 100
      } else {
        const entries = ledgerByHead[key] ?? []
        const spentPaise = entries.reduce((sum, e) => sum + e.amountPaise, 0)
        balances[key] = (config.budgetPaise - spentPaise) / 100
      }
    }
    return balances
  }, [ledgerByHead, summaryData])

  const handleAddEntry = async ({ budgetHead, entry, file, fileName }) => {
    const config = LEDGER_HEADS_CONFIG[budgetHead]
    if (!config) {
      throw new Error(`Unknown budget head "${budgetHead}"`)
    }

    await appendSheetEntry({
      sheetName: config.sheetName,
      entry,
      file,
      fileName,
    })

    await Promise.all([
      loadSheet(budgetHead, { force: true }),
      loadSummary(),
      loadAvailableBudget(),
    ])
  }

  const handleAddAdvance = async (entry) => {
    await appendAdvanceEntry(entry)
    await loadAdvance()
  }

  const activeLedgerConfig = LEDGER_HEADS_CONFIG[activeItem]
  const activeSummaryStats = activeLedgerConfig
    ? summaryData?.byItemName?.[activeLedgerConfig.summaryItemName]
    : undefined

  return (
    <>
      <Sidebar activeItem={activeItem} onSelectItem={setActiveItem}>
        {activeItem === 'Dashboard' ? (
          <Dashboard
            summaryData={summaryData}
            ledgerByHead={ledgerByHead}
            isLoading={summaryLoading}
            error={summaryError}
            onRetry={loadAllInitial}
            onNavigate={setActiveItem}
            onOpenUpload={() => setUploadOpen(true)}
          />
        ) : activeItem === 'Advance' ? (
          <Advance
            entries={advanceEntries}
            isLoading={advanceLoading}
            error={advanceError}
            onRetry={loadAdvance}
            onOpenUpload={() => setAdvanceUploadOpen(true)}
          />
        ) : activeItem === 'Available Budget' ? (
          <AvailableBudget
            budgetData={availableBudgetData}
            isLoading={availableBudgetLoading}
            error={availableBudgetError}
            onRetry={loadAvailableBudget}
            onOpenUpload={() => setAdvanceUploadOpen(true)}
          />
        ) : activeLedgerConfig ? (
          <LedgerPage
            title={activeLedgerConfig.title}
            coordinator={activeLedgerConfig.coordinator}
            budgetPaise={activeLedgerConfig.budgetPaise}
            summaryStats={activeSummaryStats}
            entries={ledgerByHead[activeItem] ?? []}
            isLoading={Boolean(loadingByHead[activeItem])}
            error={errorByHead[activeItem] ?? null}
            onRetry={() => loadSheet(activeItem, { force: true })}
            onOpenUpload={() => setUploadOpen(true)}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <h1 className="text-[28px] font-bold text-[#17211D]">
              {activeItem}
            </h1>
            <p className="text-sm text-[#6B746F]">
              This section is coming soon.
            </p>
          </div>
        )}
      </Sidebar>

      <UploadBillModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSubmit={handleAddEntry}
        defaultBudgetHead={activeLedgerConfig ? activeItem : undefined}
        headBalances={headBalances}
      />

      <AdvanceUploadModal
        isOpen={advanceUploadOpen}
        onClose={() => setAdvanceUploadOpen(false)}
        onSubmit={handleAddAdvance}
      />
    </>
  )
}
