import { FileSpreadsheet, ScanLine, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileUpload } from '@/components/FileUpload'
import { useAppStore } from '@/lib/store'
import { formatFileSize, formatDate } from '@/lib/utils'

interface DashboardProps {
    onNavigateToData: () => void
    onNavigateToScanner: () => void
}

export function Dashboard({ onNavigateToData, onNavigateToScanner }: DashboardProps) {
    const { uploadedFiles, removeUploadedFile, entries, setCurrentFile } = useAppStore()

    const handleFileSuccess = () => {
        // Navigate to data view after successful upload
        setTimeout(() => {
            onNavigateToData()
        }, 500)
    }

    const handleViewFile = async (file: typeof uploadedFiles[0]) => {
        // Load entries for this file
        setCurrentFile(file)
        // In a real app, we'd load entries from the DB filtered by file ID
        // For now, entries are already loaded
        onNavigateToData()
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Hero Section */}
            <div className="text-center space-y-4 py-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    QR Code Manager
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Upload Excel files, generate QR codes for each entry, and scan to retrieve data instantly.
                </p>
            </div>

            {/* Upload Section */}
            <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                    <CardTitle className="flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-primary" />
                        Upload Excel File
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <FileUpload onSuccess={handleFileSuccess} />
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 group"
                    onClick={onNavigateToScanner}
                >
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/5 group-hover:scale-110 transition-transform">
                            <ScanLine className="w-8 h-8 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Scan QR Code</h3>
                            <p className="text-sm text-muted-foreground">
                                Scan a QR code to view entry details
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 group"
                    onClick={onNavigateToData}
                >
                    <CardContent className="flex items-center gap-4 p-6">
                        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 group-hover:scale-110 transition-transform">
                            <FileSpreadsheet className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">View Entries</h3>
                            <p className="text-sm text-muted-foreground">
                                {entries.length > 0
                                    ? `View and manage ${entries.length} entries`
                                    : 'Upload a file to view entries'}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Uploads */}
            {uploadedFiles.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Recent Uploads</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y">
                            {uploadedFiles.slice(0, 5).map((file, index) => (
                                <div
                                    key={file.id}
                                    className="flex items-center justify-between py-3 animate-slide-in"
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <FileSpreadsheet className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{file.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {file.entryCount} entries • {formatFileSize(file.size)} • {formatDate(file.uploadedAt)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleViewFile(file)}
                                        >
                                            <Eye className="w-4 h-4 mr-1" />
                                            View
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeUploadedFile(file.id)}
                                            className="text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
