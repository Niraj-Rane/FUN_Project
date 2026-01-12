import { ArrowLeft, Download, Edit, Trash2, ScanLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { QRCodeGenerator } from './QRCodeGenerator'
import { formatDate } from '@/lib/utils'
import { useAppStore } from '@/lib/store'
import type { Entry } from '@/lib/types'

interface EntryDetailProps {
    entry: Entry
    onBack: () => void
    onEdit?: (entry: Entry) => void
    onScanAnother?: () => void
}

export function EntryDetail({ entry, onBack, onEdit, onScanAnother }: EntryDetailProps) {
    const { deleteEntry } = useAppStore()

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this entry?')) {
            await deleteEntry(entry.id)
            onBack()
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div className="flex gap-2">
                    {onEdit && (
                        <Button variant="outline" onClick={() => onEdit(entry)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </Button>
                    )}
                    <Button variant="destructive" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
            </div>

            {/* QR Code Card */}
            <Card className="overflow-hidden">
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-8 flex justify-center">
                    <QRCodeGenerator entry={entry} size="lg" />
                </div>
            </Card>

            {/* Entry Details */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold">Entry Details</h2>
                            <p className="text-sm text-muted-foreground">ID: {entry.id}</p>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                            <p>Row #{entry.rowIndex}</p>
                            <p>Created: {formatDate(entry.createdAt)}</p>
                            {entry.updatedAt && <p>Updated: {formatDate(entry.updatedAt)}</p>}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="divide-y">
                        {Object.entries(entry.data).map(([key, value]) => (
                            <div key={key} className="py-3 flex flex-col sm:flex-row sm:items-center gap-1">
                                <span className="text-sm font-medium text-muted-foreground w-40 flex-shrink-0">
                                    {key}
                                </span>
                                <span className="text-sm break-words">
                                    {String(value) || <span className="text-muted-foreground/50 italic">Empty</span>}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                    variant="outline"
                    onClick={() => {
                        const canvas = document.getElementById(`qr-${entry.id}`) as HTMLCanvasElement
                        if (canvas) {
                            const url = canvas.toDataURL('image/png')
                            const link = document.createElement('a')
                            link.download = `qr_${entry.id}.png`
                            link.href = url
                            link.click()
                        }
                    }}
                >
                    <Download className="w-4 h-4 mr-2" />
                    Download QR Code
                </Button>
                {onScanAnother && (
                    <Button onClick={onScanAnother}>
                        <ScanLine className="w-4 h-4 mr-2" />
                        Scan Another
                    </Button>
                )}
            </div>
        </div>
    )
}
