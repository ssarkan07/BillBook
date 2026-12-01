import LedgerPage from './LedgerPage'
import type { LedgerEntry } from '../hooks/useLedgerEntries'

export default function LaboratoryConsumable({
  entries,
  onOpenUpload,
}: {
  entries?: LedgerEntry[]
  onOpenUpload?: () => void
}) {
  return (
    <LedgerPage
      title="Laboratory Consumable"
      coordinator="Prof. Sandhya Aghav"
      budgetPaise={15000000}
      entries={entries}
      onOpenUpload={onOpenUpload}
    />
  )
}
