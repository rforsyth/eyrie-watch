# EyrieWatch - Scout Advancement Tracker

A desktop application for scoutmasters to track scout advancement status and generate email-ready status summaries.

## 🚀 Quick Start

### Running the Application

**Important**: This is an Electron desktop application. Use the correct command:

```bash
# ✅ Correct - Run the full Electron app
npm run electron:dev

# ❌ Wrong - Only runs in browser (will show errors)
npm run dev
```

### First Time Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Generate Prisma client**:
   ```bash
   npm run prisma:generate
   ```

3. **Run the application**:
   ```bash
   npm run electron:dev
   ```

## 📖 Documentation

- **[RUNNING_THE_APP.md](RUNNING_THE_APP.md)** - Detailed guide on running and troubleshooting
- **[BUILD.md](BUILD.md)** - Build and deployment instructions

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

All 70 tests should pass:
- 10 scout status property tests
- 17 import property tests  
- 2 scout list property tests
- 1 state persistence property test
- 10 import flow integration tests
- 14 import unit tests
- 16 scout status unit tests

## 🏗️ Building for Production

```bash
npm run build
```

This creates packaged applications in the `release/` folder:
- **macOS**: `EyrieWatch-1.0.0.dmg` or `EyrieWatch-1.0.0-arm64.dmg`
- **Windows**: `EyrieWatch Setup 1.0.0.exe`
- **Linux**: `EyrieWatch-1.0.0.AppImage`

## 📁 Project Structure

```
eyrie-watch/
├── electron/           # Electron main process
│   ├── main.ts        # Main process entry
│   ├── preload.ts     # IPC bridge
│   └── services/      # Business logic
├── src/               # React renderer
│   ├── pages/         # Page components
│   ├── components/    # Reusable components
│   └── hooks/         # Custom hooks
├── prisma/            # Database schema
├── tests/             # Test files
└── data/              # Reference data
```

## 🎯 Features

- **CSV Import**: Import scout data from TroopWebHost
- **Dashboard View**: See all scouts and their advancement status at a glance
- **Scout Details**: View detailed progress for individual scouts
- **Merit Badge Tracking**: Track completed, in-progress, and needed merit badges
- **Status Summaries**: Generate email-ready status reports
- **Responsive Design**: Works on different screen sizes
- **Offline Support**: All data stored locally in SQLite

## 🛠️ Technology Stack

- **Electron** - Cross-platform desktop framework
- **React** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool
- **Prisma** - Type-safe ORM
- **SQLite** - Local database
- **Vitest** - Testing framework
- **fast-check** - Property-based testing

## 📝 Common Commands

| Command | Description |
|---------|-------------|
| `npm run electron:dev` | Run app in development |
| `npm run build` | Build and package app |
| `npm test` | Run all tests |
| `npm run prisma:studio` | Open database GUI |

## ⚠️ Troubleshooting

### "Cannot read properties of undefined (reading 'scouts')"

**Cause**: Running with `npm run dev` instead of `npm run electron:dev`

**Solution**: Use `npm run electron:dev` to run the full Electron application

See [RUNNING_THE_APP.md](RUNNING_THE_APP.md) for more troubleshooting help.

## 📄 License

MIT
