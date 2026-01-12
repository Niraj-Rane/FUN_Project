import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import type { Entry } from './types'

export async function downloadQRCode(entryId: string, canvasId: string): Promise<void> {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement
    if (!canvas) {
        throw new Error('QR code canvas not found')
    }

    canvas.toBlob((blob) => {
        if (blob) {
            saveAs(blob, `qr_${entryId}.png`)
        }
    }, 'image/png')
}

export async function downloadAllQRCodes(entries: Entry[], getCanvasId: (id: string) => string): Promise<void> {
    const zip = new JSZip()
    const folder = zip.folder('qr_codes')

    if (!folder) {
        throw new Error('Failed to create ZIP folder')
    }

    for (const entry of entries) {
        const canvas = document.getElementById(getCanvasId(entry.id)) as HTMLCanvasElement
        if (canvas) {
            const dataUrl = canvas.toDataURL('image/png')
            const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
            folder.file(`qr_${entry.id}.png`, base64Data, { base64: true })
        }
    }

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `qr_codes_${Date.now()}.zip`)
}

export function getQRDataForEntry(entry: Entry): string {
    // Encode just the entry ID for lookup
    // This keeps QR codes simple and scannable
    return JSON.stringify({ id: entry.id })
}

export function parseQRData(data: string): { id: string } | null {
    try {
        const parsed = JSON.parse(data)
        if (parsed && typeof parsed.id === 'string') {
            return { id: parsed.id }
        }
        return null
    } catch {
        // Try to extract ID from plain text
        if (data.startsWith('entry_')) {
            return { id: data }
        }
        return null
    }
}
