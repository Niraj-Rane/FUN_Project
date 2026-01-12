import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type { Entry, UploadedFile, ScanResult } from './types'

interface QRManagerDB extends DBSchema {
    entries: {
        key: string
        value: Entry
        indexes: { 'by-file': string }
    }
    files: {
        key: string
        value: UploadedFile
    }
    scanHistory: {
        key: string
        value: ScanResult
    }
}

const DB_NAME = 'qr-code-manager'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<QRManagerDB> | null = null

async function getDB(): Promise<IDBPDatabase<QRManagerDB>> {
    if (dbInstance) return dbInstance

    dbInstance = await openDB<QRManagerDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
            // Entries store
            if (!db.objectStoreNames.contains('entries')) {
                const entryStore = db.createObjectStore('entries', { keyPath: 'id' })
                entryStore.createIndex('by-file', 'fileId')
            }

            // Files store
            if (!db.objectStoreNames.contains('files')) {
                db.createObjectStore('files', { keyPath: 'id' })
            }

            // Scan history store
            if (!db.objectStoreNames.contains('scanHistory')) {
                db.createObjectStore('scanHistory', { keyPath: 'id' })
            }
        },
    })

    return dbInstance
}

// Entry operations
export async function saveEntries(entries: Entry[], fileId: string): Promise<void> {
    const db = await getDB()
    const tx = db.transaction('entries', 'readwrite')

    for (const entry of entries) {
        await tx.store.put({ ...entry, fileId } as Entry & { fileId: string })
    }

    await tx.done
}

export async function getEntry(id: string): Promise<Entry | undefined> {
    const db = await getDB()
    return db.get('entries', id)
}

export async function getAllEntries(): Promise<Entry[]> {
    const db = await getDB()
    return db.getAll('entries')
}

export async function updateEntry(entry: Entry): Promise<void> {
    const db = await getDB()
    await db.put('entries', { ...entry, updatedAt: new Date().toISOString() })
}

export async function deleteEntry(id: string): Promise<void> {
    const db = await getDB()
    await db.delete('entries', id)
}

export async function clearEntries(): Promise<void> {
    const db = await getDB()
    await db.clear('entries')
}

// File operations
export async function saveFile(file: UploadedFile): Promise<void> {
    const db = await getDB()
    await db.put('files', file)
}

export async function getFiles(): Promise<UploadedFile[]> {
    const db = await getDB()
    return db.getAll('files')
}

export async function deleteFile(id: string): Promise<void> {
    const db = await getDB()
    await db.delete('files', id)
}

// Scan history operations
export async function saveScanResult(result: ScanResult): Promise<void> {
    const db = await getDB()
    await db.put('scanHistory', result)
}

export async function getScanHistory(): Promise<ScanResult[]> {
    const db = await getDB()
    const history = await db.getAll('scanHistory')
    return history.sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime()).slice(0, 20)
}
