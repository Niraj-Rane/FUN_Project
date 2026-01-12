import { useState, useEffect } from 'react'
import { Moon, Sun, Home, FileSpreadsheet, ScanLine, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dashboard } from '@/pages/Dashboard'
import { DataView } from '@/pages/DataView'
import { ScannerView } from '@/pages/ScannerView'
import { useAppStore } from '@/lib/store'

type View = 'dashboard' | 'data' | 'scanner'

function App() {
    const [currentView, setCurrentView] = useState<View>('dashboard')
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const { isDarkMode, toggleDarkMode, loadFromDB } = useAppStore()

    // Load data from IndexedDB on mount
    useEffect(() => {
        loadFromDB()
    }, [loadFromDB])

    const navItems = [
        { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
        { id: 'data' as const, label: 'Data', icon: FileSpreadsheet },
        { id: 'scanner' as const, label: 'Scanner', icon: ScanLine },
    ]

    const renderView = () => {
        switch (currentView) {
            case 'dashboard':
                return (
                    <Dashboard
                        onNavigateToData={() => setCurrentView('data')}
                        onNavigateToScanner={() => setCurrentView('scanner')}
                    />
                )
            case 'data':
                return <DataView onBack={() => setCurrentView('dashboard')} />
            case 'scanner':
                return <ScannerView onBack={() => setCurrentView('dashboard')} />
            default:
                return null
        }
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between px-4">
                    {/* Logo */}
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => setCurrentView('dashboard')}
                    >
                        <div className="p-2 bg-gradient-to-br from-primary to-primary/70 rounded-lg">
                            <ScanLine className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-bold text-xl hidden sm:inline">QR Code Manager</span>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navItems.map((item) => (
                            <Button
                                key={item.id}
                                variant={currentView === item.id ? 'secondary' : 'ghost'}
                                onClick={() => setCurrentView(item.id)}
                                className="gap-2"
                            >
                                <item.icon className="w-4 h-4" />
                                {item.label}
                            </Button>
                        ))}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleDarkMode}
                            className="rounded-full"
                        >
                            {isDarkMode ? (
                                <Sun className="w-5 h-5" />
                            ) : (
                                <Moon className="w-5 h-5" />
                            )}
                        </Button>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMobileMenuOpen && (
                    <div className="md:hidden border-t bg-background p-4 animate-fade-in">
                        <nav className="flex flex-col gap-2">
                            {navItems.map((item) => (
                                <Button
                                    key={item.id}
                                    variant={currentView === item.id ? 'secondary' : 'ghost'}
                                    onClick={() => {
                                        setCurrentView(item.id)
                                        setIsMobileMenuOpen(false)
                                    }}
                                    className="justify-start gap-2"
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.label}
                                </Button>
                            ))}
                        </nav>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="container px-4 py-8">
                {renderView()}
            </main>

            {/* Footer */}
            <footer className="border-t py-6 mt-auto">
                <div className="container px-4 text-center text-sm text-muted-foreground">
                    <p>QR Code Manager • Built with React, TypeScript & Tailwind CSS</p>
                </div>
            </footer>
        </div>
    )
}

export default App
