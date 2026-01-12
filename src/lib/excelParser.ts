import * as XLSX from 'xlsx'
import { generateId } from './utils'
import type { Entry, UploadedFile } from './types'

export async function parseExcelFile(file: File): Promise<{ entries: Entry[], uploadedFile: UploadedFile }> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = (e) => {
            try {
                const data = e.target?.result
                const workbook = XLSX.read(data, { type: 'binary' })

                // Get first sheet
                const sheetName = workbook.SheetNames[0]
                const worksheet = workbook.Sheets[sheetName]

                // Convert to JSON with headers
                const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' })

                if (jsonData.length === 0) {
                    reject(new Error('The Excel file is empty or has no data rows'))
                    return
                }

                // Get headers from first row keys
                const headers = Object.keys(jsonData[0])

                // Create entries with unique IDs
                const entries: Entry[] = jsonData.map((row, index) => ({
                    id: generateId(),
                    rowIndex: index + 1,
                    data: row as Record<string, string | number | boolean>,
                    createdAt: new Date().toISOString(),
                }))

                const uploadedFile: UploadedFile = {
                    id: generateId(),
                    name: file.name,
                    size: file.size,
                    headers,
                    entryCount: entries.length,
                    uploadedAt: new Date().toISOString(),
                }

                resolve({ entries, uploadedFile })
            } catch (error) {
                reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`))
            }
        }

        reader.onerror = () => {
            reject(new Error('Failed to read the file'))
        }

        reader.readAsBinaryString(file)
    })
}

export function exportToExcel(entries: Entry[], filename: string): void {
    if (entries.length === 0) return

    // Convert entries back to plain objects
    const data = entries.map(entry => entry.data)

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(data)

    // Create workbook
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data')

    // Generate and download file
    XLSX.writeFile(workbook, `${filename}_${Date.now()}.xlsx`)
}

export function validateFile(file: File): { valid: boolean; error?: string } {
    const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
        'application/vnd.ms-excel', // xls
        'text/csv', // csv
    ]

    const validExtensions = ['.xlsx', '.xls', '.csv']
    const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))

    if (!validTypes.includes(file.type) && !validExtensions.includes(extension)) {
        return { valid: false, error: 'Invalid file type. Please upload an Excel file (.xlsx, .xls) or CSV file.' }
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
        return { valid: false, error: 'File size exceeds 10MB limit.' }
    }

    return { valid: true }
}
