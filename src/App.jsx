import { useMemo, useState } from 'react'
import Sidebar from './components/Sidebar'
import UploadBillModal from './components/UploadBillModal'
import Dashboard from './pages/Dashboard'
import AvailableBudget from './pages/AvailableBudget'
import LedgerPage from './pages/LedgerPage'
import { LEDGER_HEADS_CONFIG } from './data/ledgerHeadsConfig'
import { FIGMA_LEDGER_ENTRIES } from './hooks/useLedgerEntries'

export default function App() {
  const [activeItem, setActiveItem] = useState('Dashboard')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [ledgerByHead, setLedgerByHead] = useState(FIGMA_LEDGER_ENTRIES)

  const headBalances = useMemo(() => {
    const balances = {}
    for (const [key, config] of Object.entries(LEDGER_HEADS_CONFIG)) {
      const entries = ledgerByHead[key] ?? []
      const spentPaise = entries.reduce((sum, e) => sum + e.amountPaise, 0)
      balances[key] = (config.budgetPaise - spentPaise) / 100
    }
    return balances
  }, [ledgerByHead])

  const handleAddEntry = ({ budgetHead, entry }) => {
    setLedgerByHead((prev) => ({
      ...prev,
      [budgetHead]: [entry, ...(prev[budgetHead] ?? [])],
    }))
  }

  const activeLedgerConfig = LEDGER_HEADS_CONFIG[activeItem]

  return (
    <>
      <Sidebar activeItem={activeItem} onSelectItem={setActiveItem}>
        {activeItem === 'Dashboard' ? (
          <Dashboard
            onNavigate={setActiveItem}
            onOpenUpload={() => setUploadOpen(true)}
          />
        ) : activeItem === 'Available Budget' ? (
          <AvailableBudget onOpenUpload={() => setUploadOpen(true)} />
        ) : activeLedgerConfig ? (
          <LedgerPage
            title={activeLedgerConfig.title}
            coordinator={activeLedgerConfig.coordinator}
            budgetPaise={activeLedgerConfig.budgetPaise}
            entries={ledgerByHead[activeItem] ?? []}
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
    </>
  )
}
