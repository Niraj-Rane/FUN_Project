import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/DataTable'
import { EntryDetail } from '@/components/EntryDetail'
import type { Entry } from '@/lib/types'

interface DataViewProps {
    onBack: () => void
}

export function DataView({ onBack }: DataViewProps) {
    const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null)

    if (selectedEntry) {
        return (
            <EntryDetail
                entry={selectedEntry}
                onBack={() => setSelectedEntry(null)}
                onEdit={(entry) => {
                    // Could open edit modal here
                    console.log('Edit entry:', entry)
                }}
            />
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={onBack}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                    <h1 className="text-2xl font-semibold">Data Management</h1>
                </div>
            </div>

            {/* Data Table */}
            <DataTable
                onViewEntry={setSelectedEntry}
                onEditEntry={(entry) => {
                    // Could open edit modal here
                    console.log('Edit entry:', entry)
                }}
            />
        </div>
    )
}
