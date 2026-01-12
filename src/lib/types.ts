export interface Entry {
    id: string
    rowIndex: number
    data: Record<string, string | number | boolean>
    createdAt: string
    updatedAt?: string
}

export interface UploadedFile {
    id: string
    name: string
    size: number
    headers: string[]
    entryCount: number
    uploadedAt: string
}

export interface ScanResult {
    id: string
    entryId: string
    scannedAt: string
    success: boolean
}

export interface AppState {
    // Current file and entries
    currentFile: UploadedFile | null
    entries: Entry[]

    // All uploaded files history
    uploadedFiles: UploadedFile[]

    // Scan history
    scanHistory: ScanResult[]

    // UI state
    isLoading: boolean
    error: string | null
    searchQuery: string

    // Theme
    isDarkMode: boolean
}

export type View = 'dashboard' | 'data' | 'scanner' | 'entry-detail'
