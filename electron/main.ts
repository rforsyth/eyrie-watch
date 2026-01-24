import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdir } from 'fs/promises';
import { initializeDatabase, closeDatabase, getPrismaClient } from './services/database.js';
import { ImportService, ImportType } from './services/import.js';
import { ScoutStatus, DetailLevel } from './services/scout-status.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let mainWindow: BrowserWindow | null = null;
const importService = new ImportService();

// Prevent multiple instances of the application
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // Someone tried to run a second instance, focus our window instead
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function createApplicationMenu() {
  const isMac = process.platform === 'darwin';

  const template: any[] = [
    // App menu (macOS only)
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
    // File menu
    {
      label: 'File',
      submenu: [
        isMac ? { role: 'close' } : { role: 'quit' }
      ]
    },
    // Edit menu
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        ...(isMac ? [
          { role: 'pasteAndMatchStyle' },
          { role: 'delete' },
          { role: 'selectAll' },
          { type: 'separator' },
          {
            label: 'Speech',
            submenu: [
              { role: 'startSpeaking' },
              { role: 'stopSpeaking' }
            ]
          }
        ] : [
          { role: 'delete' },
          { type: 'separator' },
          { role: 'selectAll' }
        ])
      ]
    },
    // View menu
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    // Window menu
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac ? [
          { type: 'separator' },
          { role: 'front' },
          { type: 'separator' },
          { role: 'window' }
        ] : [
          { role: 'close' }
        ])
      ]
    },
    // Help menu
    {
      role: 'help',
      submenu: [
        {
          label: 'Learn More',
          click: async () => {
            const { shell } = require('electron');
            await shell.openExternal('https://github.com/electron/electron');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createWindow() {
  // Use app.getAppPath() for more reliable path resolution
  const appPath = app.getAppPath();
  const preloadPath = join(appPath, 'dist-electron', 'preload.cjs');
  console.log('=== MAIN PROCESS DEBUG ===');
  console.log('app.getAppPath():', appPath);
  console.log('preload path:', preloadPath);
  
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'EyrieWatch - Scout Advancement Tracker',
    icon: join(__dirname, '../data/images/eyrie-watch.ico'),
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false  // Disable sandbox for development - vite-plugin-electron-renderer compatibility
    },
    show: false // Don't show until ready-to-show
  });

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // In development, load from Vite dev server
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load from built files
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  // Handle window close
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle navigation errors
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
  });
}

// IPC Handlers

// Import handlers
ipcMain.handle('import:selectFile', async () => {
  console.log('IPC: import:selectFile called');
  if (!mainWindow) {
    console.log('IPC: mainWindow is null');
    return null;
  }

  console.log('IPC: Showing open dialog...');
  
  // Ensure the main window is focused before showing dialog
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.focus();
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'CSV Files', extensions: ['csv', 'CSV'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    title: 'Select CSV File to Import'
  });

  console.log('IPC: Dialog result:', result);
  
  if (result.canceled || result.filePaths.length === 0) {
    console.log('IPC: Dialog was canceled or no files selected');
    return null;
  }

  console.log('IPC: Returning file path:', result.filePaths[0]);
  return result.filePaths[0];
});

ipcMain.handle('import:importFile', async (_event, filePath: string, dataType: ImportType) => {
  try {
    const result = await importService.importFile(filePath, dataType);
    return result;
  } catch (error: any) {
    console.error('Import error:', error);
    return {
      success: false,
      recordsImported: 0,
      recordsFailed: 1,
      errors: [error.message],
      timestamp: new Date()
    };
  }
});

ipcMain.handle('import:importReferenceData', async (_event, dataType: string) => {
  try {
    if (dataType === 'rank-requirements') {
      // Import rank requirements
      const result = await importService.importFile(
        join(__dirname, '../data/reference/rank-requirements.csv'),
        ImportType.RANK_REQUIREMENTS
      );
      return result;
    } else if (dataType === 'badge-requirements') {
      // Import all merit badge requirement files
      const referenceDir = join(__dirname, '../data/reference');
      
      let allFiles: string[];
      try {
        allFiles = await readdir(referenceDir);
      } catch (error: any) {
        console.error('Error reading reference directory:', error);
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`Failed to read reference directory: ${error.message}`],
          timestamp: new Date()
        };
      }
      
      const badgeFiles = allFiles.filter((file: string) => 
        file.startsWith('merit-badge-requirements-') && file.endsWith('.csv')
      );
      
      if (badgeFiles.length === 0) {
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: ['No merit badge requirement files found in reference directory'],
          timestamp: new Date()
        };
      }
      
      let totalImported = 0;
      let totalFailed = 0;
      const allErrors: string[] = [];
      
      for (const file of badgeFiles) {
        try {
          const filePath = join(referenceDir, file);
          
          console.log(`Importing badge requirements from ${file}`);
          const result = await importService.importBadgeFile(filePath);
          totalImported += result.recordsImported;
          totalFailed += result.recordsFailed;
          allErrors.push(...result.errors);
        } catch (error: any) {
          console.error(`Error importing ${file}:`, error);
          totalFailed++;
          allErrors.push(`Failed to import ${file}: ${error.message}`);
        }
      }
      
      return {
        success: totalFailed === 0 || totalImported > 0,
        recordsImported: totalImported,
        recordsFailed: totalFailed,
        errors: allErrors,
        timestamp: new Date()
      };
    } else {
      throw new Error(`Unknown reference data type: ${dataType}`);
    }
  } catch (error: any) {
    console.error('Import reference data error:', error);
    return {
      success: false,
      recordsImported: 0,
      recordsFailed: 1,
      errors: [error.message],
      timestamp: new Date()
    };
  }
});

ipcMain.handle('import:getHistory', async () => {
  try {
    return await importService.getImportHistory();
  } catch (error: any) {
    console.error('Get history error:', error);
    return [];
  }
});

ipcMain.handle('import:getDataFreshness', async () => {
  try {
    return await importService.getDataFreshness();
  } catch (error: any) {
    console.error('Get data freshness error:', error);
    return {};
  }
});

// Scout handlers
ipcMain.handle('scouts:getAll', async () => {
  try {
    const prisma = getPrismaClient();
    const scouts = await prisma.scout.findMany({
      include: {
        awards: {
          include: {
            award: true
          }
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true
              }
            }
          }
        },
        serviceHours: true,
        leadershipPos: true
      }
    });

    // Transform to ScoutListItem format
    return scouts.map(scout => {
      const scoutStatus = new ScoutStatus(scout);
      const rankProgress = scoutStatus.getRankProgress();
      const porStatus = scoutStatus.getCurrentPor();
      const serviceStatus = scoutStatus.getServiceHoursStatus(
        rankProgress.nextRank || rankProgress.currentRank
      );

      return {
        id: scout.id,
        name: scout.name,
        currentRank: scoutStatus.getCurrentRank(),
        age: scoutStatus.getAge(),
        daysTo18: scoutStatus.getDaysTo18(),
        rankRequirementsCompleted: rankProgress.requirementsCompleted,
        rankRequirementsTotal: rankProgress.requirementsTotal,
        porDaysCompleted: porStatus.daysCompleted,
        porDaysRequired: porStatus.daysRequired,
        meritBadgesCompleted: rankProgress.meritBadgesCompleted,
        meritBadgesRequired: rankProgress.meritBadgesRequired,
        serviceHoursCompleted: serviceStatus.serviceHours,
        serviceHoursRequired: serviceStatus.serviceRequired,
        needsAttention: scoutStatus.needsAttention()
      };
    });
  } catch (error: any) {
    console.error('Get all scouts error:', error);
    return [];
  }
});

ipcMain.handle('scouts:getById', async (_event, id: string) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id }
    });
    return scout;
  } catch (error: any) {
    console.error('Get scout by ID error:', error);
    return null;
  }
});

ipcMain.handle('scouts:getDetails', async (_event, id: string) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id },
      include: {
        awards: {
          include: {
            award: true
          }
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true
              }
            }
          }
        },
        serviceHours: true,
        leadershipPos: true
      }
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    const rankProgress = scoutStatus.getRankProgress();
    const porStatus = scoutStatus.getCurrentPor();
    const nextRank = scoutStatus.getNextRank();
    const serviceStatus = scoutStatus.getServiceHoursStatus(
      nextRank || rankProgress.currentRank
    );
    const eagleStatus = scoutStatus.getEagleMeritBadgeStatus();

    // Get completed and needed requirements for next rank
    const requirementsCompleted = nextRank
      ? scout.requirements
          .filter(sr => 
            sr.requirement.award.name === nextRank && 
            sr.completedDate !== null
          )
          .map(sr => ({
            code: sr.requirement.code,
            description: sr.requirement.description,
            minDays: sr.requirement.minDays,
            completedDate: sr.completedDate
          }))
      : [];

    const requirementsNeeded = nextRank
      ? scout.requirements
          .filter(sr => 
            sr.requirement.award.name === nextRank && 
            sr.completedDate === null
          )
          .map(sr => ({
            code: sr.requirement.code,
            description: sr.requirement.description,
            minDays: sr.requirement.minDays
          }))
      : [];

    const longestReq = scoutStatus.getLongestTimeRequirement();

    return {
      scout: {
        id: scout.id,
        name: scout.name,
        patrol: scout.patrol,
        birthDate: scout.birthDate
      },
      currentRank: scoutStatus.getCurrentRank(),
      age: scoutStatus.getAge(),
      daysTo18: scoutStatus.getDaysTo18(),
      porStatus,
      serviceHoursStatus: serviceStatus,
      meritBadgesSummary: {
        completed: rankProgress.meritBadgesCompleted,
        required: rankProgress.meritBadgesRequired
      },
      rankProgress: {
        activityTimeCompleted: rankProgress.activityTimeCompleted,
        activityTimeRequired: rankProgress.activityTimeRequired,
        requirementsCompleted,
        requirementsNeeded,
        longestTimeRequirement: longestReq ? {
          code: longestReq.code,
          description: longestReq.description,
          minDays: longestReq.minDays
        } : null
      },
      eagleMeritBadges: eagleStatus
    };
  } catch (error: any) {
    console.error('Get scout details error:', error);
    throw error;
  }
});

// Merit badge handlers
ipcMain.handle('meritBadges:getForScout', async (_event, scoutId: string) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id: scoutId },
      include: {
        awards: {
          include: {
            award: true
          }
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true
              }
            }
          }
        },
        serviceHours: true,
        leadershipPos: true
      }
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    const meritBadgeProgress = scoutStatus.getMeritBadgeProgress();

    // Separate by status
    const completed = meritBadgeProgress
      .filter(mb => mb.status === 'completed')
      .map(mb => ({
        badgeName: mb.badgeName,
        requirementsCompleted: mb.requirementsCompleted,
        requirementsTotal: mb.requirementsTotal,
        longestTimeRequirement: mb.longestTimeRequirement ? {
          code: mb.longestTimeRequirement.code,
          description: mb.longestTimeRequirement.description,
          minDays: mb.longestTimeRequirement.minDays
        } : null
      }));

    const inProgress = meritBadgeProgress
      .filter(mb => mb.status === 'in_progress')
      .map(mb => ({
        badgeName: mb.badgeName,
        requirementsCompleted: mb.requirementsCompleted,
        requirementsTotal: mb.requirementsTotal,
        longestTimeRequirement: mb.longestTimeRequirement ? {
          code: mb.longestTimeRequirement.code,
          description: mb.longestTimeRequirement.description,
          minDays: mb.longestTimeRequirement.minDays
        } : null
      }));

    const needed = meritBadgeProgress
      .filter(mb => mb.status === 'needed')
      .map(mb => ({
        badgeName: mb.badgeName,
        requirementsCompleted: mb.requirementsCompleted,
        requirementsTotal: mb.requirementsTotal,
        longestTimeRequirement: mb.longestTimeRequirement ? {
          code: mb.longestTimeRequirement.code,
          description: mb.longestTimeRequirement.description,
          minDays: mb.longestTimeRequirement.minDays
        } : null
      }));

    return {
      completed,
      inProgress,
      needed
    };
  } catch (error: any) {
    console.error('Get merit badges for scout error:', error);
    throw error;
  }
});

// Summary handlers
ipcMain.handle('summary:generate', async (_event, scoutId: string, detailLevel: DetailLevel) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id: scoutId },
      include: {
        awards: {
          include: {
            award: true
          }
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true
              }
            }
          }
        },
        serviceHours: true,
        leadershipPos: true
      }
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    return scoutStatus.generateSummary(detailLevel);
  } catch (error: any) {
    console.error('Generate summary error:', error);
    throw error;
  }
});

// Admin handlers
ipcMain.handle('admin:clearDatabase', async () => {
  try {
    const prisma = getPrismaClient();
    
    // Delete all data in the correct order (respecting foreign key constraints)
    await prisma.scoutRequirement.deleteMany({});
    await prisma.scoutAward.deleteMany({});
    await prisma.scoutServiceHour.deleteMany({});
    await prisma.scoutLeadershipPosition.deleteMany({});
    await prisma.scout.deleteMany({});
    await prisma.requirement.deleteMany({});
    await prisma.award.deleteMany({});
    await prisma.import.deleteMany({});
    
    return { success: true };
  } catch (error: any) {
    console.error('Clear database error:', error);
    throw error;
  }
});

app.whenReady().then(async () => {
  try {
    // Initialize database before creating window
    await initializeDatabase();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    // Show error dialog to user
    dialog.showErrorBox(
      'Database Initialization Error',
      'Failed to initialize the database. The application may not function correctly.\n\n' +
      'Error: ' + (error instanceof Error ? error.message : String(error))
    );
  }

  // Create application menu
  createApplicationMenu();

  // Create main window
  createWindow();

  // macOS: Re-create window when dock icon is clicked and no windows are open
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', async () => {
  try {
    // Close database connection before quitting
    await closeDatabase();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error closing database:', error);
  }
  
  // On macOS, applications stay active until user quits explicitly
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Handle app quit - ensure cleanup
app.on('before-quit', async () => {
  try {
    await closeDatabase();
  } catch (error) {
    console.error('Error during cleanup:', error);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  dialog.showErrorBox(
    'Application Error',
    'An unexpected error occurred:\n\n' + error.message
  );
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});
