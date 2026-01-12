import { useState, useCallback } from 'react'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { QRScanner } from '@/components/QRScanner'
import { EntryDetail } from '@/components/EntryDetail'
import { useAppStore } from '@/lib/store'
import { getEntry } from '@/lib/db'
import { generateId } from '@/lib/utils'
import type { Entry } from '@/lib/types'

interface ScannerViewProps {
    onBack: () => void
}

export function ScannerView({ onBack }: ScannerViewProps) {
    const [scannedEntry, setScannedEntry] = useState<Entry | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [notFound, setNotFound] = useState(false)
    const { addScanResult } = useAppStore()

    const handleScan = useCallback(async (entryId: string) => {
        setError(null)
        setNotFound(false)

        try {
            const entry = await getEntry(entryId)

            // Record scan attempt
            addScanResult({
                id: generateId(),
                entryId,
                scannedAt: new Date().toISOString(),
                success: !!entry
            })

            if (entry) {
                setScannedEntry(entry)
            } else {
                setNotFound(true)
            }
        } catch {
            setError('Failed to retrieve entry')
        }
    }, [addScanResult])

    const handleScanAnother = useCallback(() => {
        setScannedEntry(null)
        setError(null)
        setNotFound(false)
    }, [])

    if (scannedEntry) {
        return (
            <EntryDetail
                entry={scannedEntry}
                onBack={handleScanAnother}
                onScanAnother={handleScanAnother}
            />
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <h1 className="text-2xl font-semibold">Scan QR Code</h1>
            </div>

            {/* Error/Not Found State */}
            {(error || notFound) && (
                <Card className="border-destructive bg-destructive/10">
                    <CardContent className="flex items-center gap-4 py-4">
                        <AlertCircle className="w-6 h-6 text-destructive" />
                        <div>
                            <p className="font-medium text-destructive">
                                {notFound ? 'Entry Not Found' : 'Scan Error'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {notFound
                                    ? 'The scanned QR code does not match any entries in our database.'
                                    : error}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Scanner */}
            <QRScanner
                onScan={handleScan}
                onError={setError}
            />
        </div>
    )
}
