# QR Code Manager

A modern, client-side QR code management application built with React, TypeScript, and Tailwind CSS. Generate, scan, and manage QR codes with data stored locally in your browser.

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss)

## ✨ Features

- **QR Code Generation** - Create QR codes from text or data entries
- **QR Code Scanner** - Scan QR codes using your device camera
- **Excel Import** - Import data from Excel/CSV files
- **Batch Export** - Export multiple QR codes as a ZIP file
- **Local Storage** - All data persisted in IndexedDB (no server required)
- **Dark Mode** - Toggle between light and dark themes
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd FUN_Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components (Button, Dialog, etc.)
│   ├── DataTable.tsx    # Data display table with QR codes
│   ├── EntryDetail.tsx  # Individual entry detail view
│   ├── FileUpload.tsx   # Excel/CSV file upload handler
│   ├── QRCodeGenerator.tsx  # QR code generation component
│   └── QRScanner.tsx    # Camera-based QR code scanner
├── pages/
│   ├── Dashboard.tsx    # Main dashboard view
│   ├── DataView.tsx     # Data management page
│   └── ScannerView.tsx  # QR scanner page
├── lib/
│   ├── db.ts            # IndexedDB database operations
│   ├── store.ts         # Zustand state management
│   ├── excelParser.ts   # Excel file parsing utilities
│   ├── qrUtils.ts       # QR code utilities
│   ├── types.ts         # TypeScript type definitions
│   └── utils.ts         # General utilities
├── App.tsx              # Main application component
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## 🛠️ Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: IndexedDB (via `idb` library)
- **QR Code**: qrcode.react, html5-qrcode
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Excel Parsing**: xlsx

## 📱 Usage

### Dashboard
The main dashboard provides quick access to all features and displays statistics about your QR codes.

### Data Management
- Upload Excel/CSV files to import data
- View all entries in a searchable table
- Generate QR codes for individual entries
- Export QR codes in bulk

### Scanner
- Use your device camera to scan QR codes
- Automatically match scanned codes with existing entries

## 💾 Data Storage

All data is stored locally in your browser using IndexedDB. This means:
- ✅ No account or server required
- ✅ Works offline after initial load
- ✅ Data remains private on your device
- ⚠️ Data is device-specific (not synced across devices)
- ⚠️ Clearing browser data will delete stored information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

---

Built with ❤️ using React, TypeScript & Tailwind CSS
