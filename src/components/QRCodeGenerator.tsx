import { useRef, useCallback } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getQRDataForEntry } from '@/lib/qrUtils'
import type { Entry } from '@/lib/types'

interface QRCodeGeneratorProps {
    entry: Entry
    size?: 'sm' | 'md' | 'lg'
    showDownload?: boolean
}

const sizeMap = {
    sm: 80,
    md: 150,
    lg: 256
}

export function QRCodeGenerator({ entry, size = 'md', showDownload = true }: QRCodeGeneratorProps) {
    const canvasRef = useRef<HTMLDivElement>(null)
    const qrSize = sizeMap[size]
    const qrData = getQRDataForEntry(entry)
    const canvasId = `qr-${entry.id}`

    const handleDownload = useCallback(() => {
        const canvas = document.getElementById(canvasId) as HTMLCanvasElement
        if (canvas) {
            const url = canvas.toDataURL('image/png')
            const link = document.createElement('a')
            link.download = `qr_${entry.id}.png`
            link.href = url
            link.click()
        }
    }, [entry.id, canvasId])

    return (
        <div className="flex flex-col items-center gap-2">
            <div
                ref={canvasRef}
                className="p-2 bg-white rounded-lg shadow-sm"
            >
                <QRCodeCanvas
                    id={canvasId}
                    value={qrData}
                    size={qrSize}
                    level="M"
                    marginSize={2}
                    bgColor="#ffffff"
                    fgColor="#000000"
                />
            </div>
            {showDownload && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDownload}
                    className="text-xs"
                >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                </Button>
            )}
        </div>
    )
}
