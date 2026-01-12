import { useState, useMemo } from 'react'
import { Search, Download, Trash2, Edit, ChevronLeft, ChevronRight, FileDown, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { QRCodeGenerator } from './QRCodeGenerator'
import { useAppStore } from '@/lib/store'
import { exportToExcel } from '@/lib/excelParser'
import { downloadAllQRCodes } from '@/lib/qrUtils'
import { cn } from '@/lib/utils'
import type { Entry } from '@/lib/types'

interface DataTableProps {
    onEditEntry?: (entry: Entry) => void
    onViewEntry?: (entry: Entry) => void
}

const ITEMS_PER_PAGE = 10

export function DataTable({ onEditEntry, onViewEntry }: DataTableProps) {
    const { entries, currentFile, searchQuery, setSearchQuery, deleteEntry } = useAppStore()
    const [currentPage, setCurrentPage] = useState(1)
    const [selectedEntries, setSelectedEntries] = useState<Set<string>>(new Set())

    // Get headers from first entry
    const headers = useMemo(() => {
        if (entries.length === 0) return []
        return Object.keys(entries[0].data)
    }, [entries])

    // Filter entries based on search
    const filteredEntries = useMemo(() => {
        if (!searchQuery.trim()) return entries
        const query = searchQuery.toLowerCase()
        return entries.filter(entry =>
            Object.values(entry.data).some(value =>
                String(value).toLowerCase().includes(query)
            )
        )
    }, [entries, searchQuery])

    // Pagination
    const totalPages = Math.ceil(filteredEntries.length / ITEMS_PER_PAGE)
    const paginatedEntries = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE
        return filteredEntries.slice(start, start + ITEMS_PER_PAGE)
    }, [filteredEntries, currentPage])

    const handleSelectAll = () => {
        if (selectedEntries.size === paginatedEntries.length) {
            setSelectedEntries(new Set())
        } else {
            setSelectedEntries(new Set(paginatedEntries.map(e => e.id)))
        }
    }

    const handleSelectEntry = (id: string) => {
        const newSelected = new Set(selectedEntries)
        if (newSelected.has(id)) {
            newSelected.delete(id)
        } else {
            newSelected.add(id)
        }
        setSelectedEntries(newSelected)
    }

    const handleExportExcel = () => {
        if (entries.length === 0) return
        const filename = currentFile?.name.replace(/\.[^.]+$/, '') || 'export'
        exportToExcel(entries, filename)
    }

    const handleDownloadAllQR = async () => {
        if (entries.length === 0) return
        await downloadAllQRCodes(entries, (id) => `qr-${id}`)
    }

    const handleDeleteEntry = async (id: string) => {
        if (confirm('Are you sure you want to delete this entry?')) {
            await deleteEntry(id)
            selectedEntries.delete(id)
            setSelectedEntries(new Set(selectedEntries))
        }
    }

    if (entries.length === 0) {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                    <p className="text-muted-foreground">No entries to display</p>
                    <p className="text-sm text-muted-foreground">Upload an Excel file to get started</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search entries..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value)
                            setCurrentPage(1)
                        }}
                        className="pl-10"
                    />
                </div>

                <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" onClick={handleExportExcel}>
                        <FileDown className="w-4 h-4 mr-2" />
                        Export Excel
                    </Button>
                    <Button variant="outline" onClick={handleDownloadAllQR}>
                        <Download className="w-4 h-4 mr-2" />
                        Download All QR
                    </Button>
                </div>
            </div>

            {/* File Info */}
            {currentFile && (
                <Card>
                    <CardHeader className="py-3">
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                            <span>{currentFile.name}</span>
                            <span className="text-muted-foreground font-normal">
                                {filteredEntries.length} of {entries.length} entries
                            </span>
                        </CardTitle>
                    </CardHeader>
                </Card>
            )}

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="p-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selectedEntries.size === paginatedEntries.length && paginatedEntries.length > 0}
                                            onChange={handleSelectAll}
                                            className="rounded"
                                        />
                                    </th>
                                    <th className="p-3 text-left text-sm font-medium text-muted-foreground">ID</th>
                                    {headers.slice(0, 4).map(header => (
                                        <th key={header} className="p-3 text-left text-sm font-medium text-muted-foreground">
                                            {header}
                                        </th>
                                    ))}
                                    <th className="p-3 text-left text-sm font-medium text-muted-foreground">QR Code</th>
                                    <th className="p-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {paginatedEntries.map((entry, index) => (
                                    <tr
                                        key={entry.id}
                                        className={cn(
                                            "hover:bg-muted/30 transition-colors animate-fade-in",
                                            selectedEntries.has(entry.id) && "bg-primary/5"
                                        )}
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="p-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedEntries.has(entry.id)}
                                                onChange={() => handleSelectEntry(entry.id)}
                                                className="rounded"
                                            />
                                        </td>
                                        <td className="p-3 text-sm font-mono text-muted-foreground">
                                            {entry.rowIndex}
                                        </td>
                                        {headers.slice(0, 4).map(header => (
                                            <td key={header} className="p-3 text-sm max-w-[200px] truncate">
                                                {String(entry.data[header] ?? '')}
                                            </td>
                                        ))}
                                        <td className="p-3">
                                            <div className="flex items-center">
                                                <QRCodeGenerator entry={entry} size="sm" showDownload={false} />
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => onViewEntry?.(entry)}
                                                    title="View details"
                                                >
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => onEditEntry?.(entry)}
                                                    title="Edit entry"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDeleteEntry(entry.id)}
                                                    title="Delete entry"
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredEntries.length)} of {filteredEntries.length} entries
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
