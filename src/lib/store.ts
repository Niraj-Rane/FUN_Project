import { create } from 'zustand'
import type { Entry, UploadedFile, ScanResult, AppState } from './types'
import * as db from './db'

interface AppStore extends AppState {
    // Actions
    setCurrentFile: (file: UploadedFile | null) => void
    setEntries: (entries: Entry[]) => void
    addEntry: (entry: Entry) => void
    updateEntry: (id: string, data: Partial<Entry>) => void
    deleteEntry: (id: string) => void
    setUploadedFiles: (files: UploadedFile[]) => void
    addUploadedFile: (file: UploadedFile) => void
    removeUploadedFile: (id: string) => void
    addScanResult: (result: ScanResult) => void
    setSearchQuery: (query: string) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    toggleDarkMode: () => void
    loadFromDB: () => Promise<void>
    clearAll: () => void
}

export const useAppStore = create<AppStore>((set, get) => ({
    // Initial state
    currentFile: null,
    entries: [],
    uploadedFiles: [],
    scanHistory: [],
    isLoading: false,
    error: null,
    searchQuery: '',
    isDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,

    // Actions
    setCurrentFile: (file) => set({ currentFile: file }),

    setEntries: (entries) => set({ entries }),

    addEntry: (entry) => set((state) => ({ entries: [...state.entries, entry] })),

    updateEntry: async (id, data) => {
        const state = get()
        const entry = state.entries.find(e => e.id === id)
        if (entry) {
            const updated = { ...entry, ...data, updatedAt: new Date().toISOString() }
            await db.updateEntry(updated)
            set({ entries: state.entries.map(e => e.id === id ? updated : e) })
        }
    },

    deleteEntry: async (id) => {
        await db.deleteEntry(id)
        set((state) => ({ entries: state.entries.filter(e => e.id !== id) }))
    },

    setUploadedFiles: (files) => set({ uploadedFiles: files }),

    addUploadedFile: async (file) => {
        await db.saveFile(file)
        set((state) => ({ uploadedFiles: [file, ...state.uploadedFiles] }))
    },

    removeUploadedFile: async (id) => {
        await db.deleteFile(id)
        set((state) => ({
            uploadedFiles: state.uploadedFiles.filter(f => f.id !== id),
            currentFile: state.currentFile?.id === id ? null : state.currentFile,
            entries: state.currentFile?.id === id ? [] : state.entries
        }))
    },

    addScanResult: async (result) => {
        await db.saveScanResult(result)
        set((state) => ({ scanHistory: [result, ...state.scanHistory.slice(0, 19)] }))
    },

    setSearchQuery: (query) => set({ searchQuery: query }),

    setLoading: (loading) => set({ isLoading: loading }),

    setError: (error) => set({ error }),

    toggleDarkMode: () => {
        const newValue = !get().isDarkMode
        document.documentElement.classList.toggle('dark', newValue)
        localStorage.setItem('darkMode', String(newValue))
        set({ isDarkMode: newValue })
    },

    loadFromDB: async () => {
        try {
            set({ isLoading: true })
            const [files, entries, scanHistory] = await Promise.all([
                db.getFiles(),
                db.getAllEntries(),
                db.getScanHistory()
            ])

            // Restore dark mode preference
            const savedDarkMode = localStorage.getItem('darkMode')
            const isDarkMode = savedDarkMode ? savedDarkMode === 'true' : window.matchMedia('(prefers-color-scheme: dark)').matches
            document.documentElement.classList.toggle('dark', isDarkMode)

            set({
                uploadedFiles: files.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()),
                entries,
                scanHistory,
                isDarkMode,
                isLoading: false
            })
        } catch (error) {
            set({ error: 'Failed to load data from storage', isLoading: false })
        }
    },

    clearAll: async () => {
        await db.clearEntries()
        set({ entries: [], currentFile: null })
    }
}))
