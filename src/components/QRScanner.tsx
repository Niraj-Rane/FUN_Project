import { useEffect, useRef, useState, useCallback } from 'react'
import { Html5Qrcode, Html5QrcodeResult } from 'html5-qrcode'
import { Camera, CameraOff, FlipHorizontal, Keyboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { parseQRData } from '@/lib/qrUtils'

interface QRScannerProps {
    onScan: (entryId: string) => void
    onError?: (error: string) => void
}

export function QRScanner({ onScan, onError }: QRScannerProps) {
    const [isScanning, setIsScanning] = useState(false)
    const [hasPermission, setHasPermission] = useState<boolean | null>(null)
    const [showManualInput, setShowManualInput] = useState(false)
    const [manualCode, setManualCode] = useState('')
    const [cameras, setCameras] = useState<{ id: string; label: string }[]>([])
    const [currentCameraIndex, setCurrentCameraIndex] = useState(0)
    const scannerRef = useRef<Html5Qrcode | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    const stopScanner = useCallback(async () => {
        if (scannerRef.current && isScanning) {
            try {
                await scannerRef.current.stop()
                setIsScanning(false)
            } catch {
                // Ignore errors when stopping
            }
        }
    }, [isScanning])

    const handleScanSuccess = useCallback((decodedText: string, _result: Html5QrcodeResult) => {
        const parsed = parseQRData(decodedText)
        if (parsed) {
            stopScanner()
            onScan(parsed.id)
        } else {
            onError?.('Invalid QR code format')
        }
    }, [onScan, onError, stopScanner])

    const startScanner = useCallback(async (cameraId?: string) => {
        if (!containerRef.current) return

        try {
            // Get available cameras
            const devices = await Html5Qrcode.getCameras()
            if (devices.length === 0) {
                setHasPermission(false)
                onError?.('No cameras found')
                return
            }

            setCameras(devices)
            setHasPermission(true)

            // Create scanner instance
            if (!scannerRef.current) {
                scannerRef.current = new Html5Qrcode('qr-reader')
            } else {
                try {
                    await scannerRef.current.stop()
                } catch {
                    // Ignore errors
                }
            }

            const selectedCamera = cameraId || devices[currentCameraIndex]?.id || devices[0].id

            await scannerRef.current.start(
                selectedCamera,
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1
                },
                handleScanSuccess,
                () => { } // Ignore scan failures
            )

            setIsScanning(true)
        } catch (error) {
            setHasPermission(false)
            onError?.(error instanceof Error ? error.message : 'Camera access denied')
        }
    }, [currentCameraIndex, handleScanSuccess, onError])

    const switchCamera = useCallback(async () => {
        if (cameras.length <= 1) return

        const nextIndex = (currentCameraIndex + 1) % cameras.length
        setCurrentCameraIndex(nextIndex)
        await stopScanner()
        await startScanner(cameras[nextIndex].id)
    }, [cameras, currentCameraIndex, startScanner, stopScanner])

    const handleManualSubmit = useCallback(() => {
        const trimmed = manualCode.trim()
        if (trimmed) {
            const parsed = parseQRData(trimmed)
            if (parsed) {
                onScan(parsed.id)
            } else if (trimmed.startsWith('entry_')) {
                onScan(trimmed)
            } else {
                onError?.('Invalid code format')
            }
            setManualCode('')
        }
    }, [manualCode, onScan, onError])

    useEffect(() => {
        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => { })
            }
        }
    }, [])

    return (
        <div className="w-full max-w-md mx-auto space-y-4">
            {/* Scanner View */}
            <Card className="overflow-hidden">
                <CardContent className="p-0">
                    <div
                        ref={containerRef}
                        className={cn(
                            "relative aspect-square bg-black",
                            !isScanning && "flex items-center justify-center"
                        )}
                    >
                        <div id="qr-reader" className="w-full h-full" />

                        {!isScanning && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white bg-gradient-to-br from-gray-900 to-gray-800">
                                {hasPermission === false ? (
                                    <>
                                        <CameraOff className="w-16 h-16 text-muted-foreground" />
                                        <p className="text-center text-muted-foreground px-4">
                                            Camera access denied. Please enable camera permissions in your browser settings.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <Camera className="w-16 h-16 text-primary" />
                                        <p className="text-muted-foreground">Ready to scan</p>
                                    </>
                                )}

                                <Button
                                    onClick={() => startScanner()}
                                    className="mt-4"
                                    size="lg"
                                >
                                    <Camera className="w-5 h-5 mr-2" />
                                    Start Scanning
                                </Button>
                            </div>
                        )}

                        {/* Scanning overlay */}
                        {isScanning && (
                            <div className="absolute inset-0 pointer-events-none">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-primary rounded-lg">
                                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Controls */}
            {isScanning && (
                <div className="flex justify-center gap-4">
                    {cameras.length > 1 && (
                        <Button variant="outline" onClick={switchCamera}>
                            <FlipHorizontal className="w-4 h-4 mr-2" />
                            Switch Camera
                        </Button>
                    )}
                    <Button variant="destructive" onClick={stopScanner}>
                        <CameraOff className="w-4 h-4 mr-2" />
                        Stop
                    </Button>
                </div>
            )}

            {/* Manual Entry */}
            <div className="space-y-2">
                <Button
                    variant="ghost"
                    onClick={() => setShowManualInput(!showManualInput)}
                    className="w-full"
                >
                    <Keyboard className="w-4 h-4 mr-2" />
                    {showManualInput ? 'Hide Manual Entry' : 'Enter Code Manually'}
                </Button>

                {showManualInput && (
                    <div className="flex gap-2 animate-fade-in">
                        <Input
                            placeholder="Enter entry ID or scan data..."
                            value={manualCode}
                            onChange={(e) => setManualCode(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                        />
                        <Button onClick={handleManualSubmit}>
                            Submit
                        </Button>
                    </div>
                )}
            </div>

            <p className="text-center text-sm text-muted-foreground">
                Position QR code within the frame to scan
            </p>
        </div>
    )
}
