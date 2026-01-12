import { useCallback, useState } from 'react'
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { parseExcelFile, validateFile } from '@/lib/excelParser'
import { useAppStore } from '@/lib/store'
import { saveEntries } from '@/lib/db'

interface FileUploadProps {
    onSuccess?: () => void
}

export function FileUpload({ onSuccess }: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [fileName, setFileName] = useState<string | null>(null)

    const { setEntries, setCurrentFile, addUploadedFile, setLoading } = useAppStore()

    const handleFile = useCallback(async (file: File) => {
        setErrorMessage(null)
        setFileName(file.name)

        // Validate file
        const validation = validateFile(file)
        if (!validation.valid) {
            setUploadStatus('error')
            setErrorMessage(validation.error || 'Invalid file')
            return
        }

        setUploadStatus('loading')
        setLoading(true)

        try {
            const { entries, uploadedFile } = await parseExcelFile(file)

            // Save to IndexedDB
            await saveEntries(entries, uploadedFile.id)

            // Update store
            setEntries(entries)
            setCurrentFile(uploadedFile)
            addUploadedFile(uploadedFile)

            setUploadStatus('success')

            // Call success callback after a brief delay
            setTimeout(() => {
                onSuccess?.()
            }, 1000)
        } catch (error) {
            setUploadStatus('error')
            setErrorMessage(error instanceof Error ? error.message : 'Failed to parse file')
        } finally {
            setLoading(false)
        }
    }, [setEntries, setCurrentFile, addUploadedFile, setLoading, onSuccess])

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        const files = e.dataTransfer.files
        if (files.length > 0) {
            handleFile(files[0])
        }
    }, [handleFile])

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            handleFile(files[0])
        }
    }, [handleFile])

    return (
        <div className="w-full">
            <label
                htmlFor="file-upload"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    "relative flex flex-col items-center justify-center w-full min-h-[240px] border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300",
                    isDragging
                        ? "border-primary bg-primary/10 scale-[1.02]"
                        : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
                    uploadStatus === 'loading' && "pointer-events-none opacity-70",
                    uploadStatus === 'success' && "border-green-500 bg-green-500/10",
                    uploadStatus === 'error' && "border-destructive bg-destructive/10"
                )}
            >
                <input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleInputChange}
                    className="sr-only"
                    disabled={uploadStatus === 'loading'}
                />

                <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                    {uploadStatus === 'idle' && (
                        <>
                            <div className={cn(
                                "p-4 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 transition-transform",
                                isDragging && "scale-110"
                            )}>
                                <Upload className="w-10 h-10 text-primary" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-lg font-semibold">
                                    {isDragging ? "Drop your file here" : "Drag & Drop Excel File Here"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    or <span className="text-primary font-medium">click to browse</span>
                                </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Supported: .xlsx, .xls, .csv (Max 10MB)
                            </p>
                        </>
                    )}

                    {uploadStatus === 'loading' && (
                        <>
                            <div className="p-4 rounded-full bg-primary/20 animate-pulse-ring">
                                <FileSpreadsheet className="w-10 h-10 text-primary" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-lg font-semibold">Processing...</p>
                                <p className="text-sm text-muted-foreground">{fileName}</p>
                            </div>
                            <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full animate-pulse w-2/3" />
                            </div>
                        </>
                    )}

                    {uploadStatus === 'success' && (
                        <>
                            <div className="p-4 rounded-full bg-green-500/20">
                                <CheckCircle className="w-10 h-10 text-green-500" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-lg font-semibold text-green-600 dark:text-green-400">Upload Successful!</p>
                                <p className="text-sm text-muted-foreground">{fileName}</p>
                            </div>
                        </>
                    )}

                    {uploadStatus === 'error' && (
                        <>
                            <div className="p-4 rounded-full bg-destructive/20">
                                <AlertCircle className="w-10 h-10 text-destructive" />
                            </div>
                            <div className="space-y-2">
                                <p className="text-lg font-semibold text-destructive">Upload Failed</p>
                                <p className="text-sm text-muted-foreground">{errorMessage}</p>
                            </div>
                            <button
                                onClick={() => {
                                    setUploadStatus('idle')
                                    setErrorMessage(null)
                                    setFileName(null)
                                }}
                                className="text-sm text-primary hover:underline"
                            >
                                Try again
                            </button>
                        </>
                    )}
                </div>
            </label>
        </div>
    )
}
