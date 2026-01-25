import { app, BrowserWindow, ipcMain, dialog, Menu, shell } from 'electron';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdir, writeFile } from 'fs/promises';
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

  const template: Electron.MenuItemConstructorOptions[] = [
    // App menu (macOS only)
    ...(isMac
      ? [
          {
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
              { role: 'quit' },
            ],
          },
        ]
      : []),
    // File menu
    {
      label: 'File',
      submenu: [isMac ? { role: 'close' } : { role: 'quit' }],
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
        ...(isMac
          ? [
              { role: 'pasteAndMatchStyle' },
              { role: 'delete' },
              { role: 'selectAll' },
              { type: 'separator' },
              {
                label: 'Speech',
                submenu: [{ role: 'startSpeaking' }, { role: 'stopSpeaking' }],
              },
            ]
          : [{ role: 'delete' }, { type: 'separator' }, { role: 'selectAll' }]),
      ],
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
        { role: 'togglefullscreen' },
      ],
    },
    // Window menu
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac
          ? [{ type: 'separator' }, { role: 'front' }, { type: 'separator' }, { role: 'window' }]
          : [{ role: 'close' }]),
      ],
    },
    // Help menu
    {
      role: 'help',
      submenu: [
        {
          label: 'Learn More',
          click: async () => {
            await shell.openExternal('https://github.com/electron/electron');
          },
        },
      ],
    },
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
      sandbox: false, // Disable sandbox for development - vite-plugin-electron-renderer compatibility
    },
    show: false, // Don't show until ready-to-show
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
      { name: 'All Files', extensions: ['*'] },
    ],
    title: 'Select CSV File to Import',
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
  } catch (error: Error) {
    console.error('Import error:', error);
    return {
      success: false,
      recordsImported: 0,
      recordsFailed: 1,
      errors: [error.message],
      timestamp: new Date(),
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
      } catch (error: Error) {
        console.error('Error reading reference directory:', error);
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`Failed to read reference directory: ${error.message}`],
          timestamp: new Date(),
        };
      }

      const badgeFiles = allFiles.filter(
        (file: string) => file.startsWith('merit-badge-requirements-') && file.endsWith('.csv')
      );

      if (badgeFiles.length === 0) {
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: ['No merit badge requirement files found in reference directory'],
          timestamp: new Date(),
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
        } catch (error: Error) {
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
        timestamp: new Date(),
      };
    } else {
      throw new Error(`Unknown reference data type: ${dataType}`);
    }
  } catch (error: Error) {
    console.error('Import reference data error:', error);
    return {
      success: false,
      recordsImported: 0,
      recordsFailed: 1,
      errors: [error.message],
      timestamp: new Date(),
    };
  }
});

ipcMain.handle('import:getHistory', async () => {
  try {
    return await importService.getImportHistory();
  } catch (error: Error) {
    console.error('Get history error:', error);
    return [];
  }
});

ipcMain.handle('import:getDataFreshness', async () => {
  try {
    return await importService.getDataFreshness();
  } catch (error: Error) {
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
            award: true,
          },
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true,
              },
            },
          },
        },
        serviceHours: true,
        leadershipPos: true,
      },
    });

    // Transform to ScoutListItem format
    return scouts.map((scout) => {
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
        eagleBadgesCompleted: rankProgress.eagleBadgesCompleted,
        eagleBadgesRequired: rankProgress.eagleBadgesRequired,
        serviceHoursCompleted: serviceStatus.serviceHours,
        serviceHoursRequired: serviceStatus.serviceRequired,
        needsAttention: scoutStatus.needsAttention(),
      };
    });
  } catch (error: Error) {
    console.error('Get all scouts error:', error);
    return [];
  }
});

ipcMain.handle('scouts:getById', async (_event, id: string) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id },
    });
    return scout;
  } catch (error: Error) {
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
            award: true,
          },
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true,
              },
            },
          },
        },
        serviceHours: true,
        leadershipPos: true,
      },
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    const rankProgress = scoutStatus.getRankProgress();
    const porStatus = scoutStatus.getCurrentPor();
    const nextRank = scoutStatus.getNextRank();
    const serviceStatus = scoutStatus.getServiceHoursStatus(nextRank || rankProgress.currentRank);
    const eagleStatus = scoutStatus.getEagleMeritBadgeStatus();

    // Get completed and needed requirements for next rank
    const requirementsCompleted = nextRank
      ? scout.requirements
          .filter((sr) => sr.requirement.award.name === nextRank && sr.completedDate !== null)
          .map((sr) => ({
            code: sr.requirement.code,
            description: sr.requirement.description,
            minDays: sr.requirement.minDays,
            completedDate: sr.completedDate,
          }))
      : [];

    const requirementsNeeded = nextRank
      ? scout.requirements
          .filter((sr) => sr.requirement.award.name === nextRank && sr.completedDate === null)
          .map((sr) => ({
            code: sr.requirement.code,
            description: sr.requirement.description,
            minDays: sr.requirement.minDays,
          }))
      : [];

    const longestReq = scoutStatus.getLongestTimeRequirement();

    return {
      scout: {
        id: scout.id,
        name: scout.name,
        patrol: scout.patrol,
        birthDate: scout.birthDate,
      },
      currentRank: scoutStatus.getCurrentRank(),
      currentRankDate: scoutStatus.getCurrentRankDate(),
      age: scoutStatus.getAge(),
      daysTo18: scoutStatus.getDaysTo18(),
      porStatus,
      serviceHoursStatus: serviceStatus,
      meritBadgesSummary: {
        completed: rankProgress.meritBadgesCompleted,
        required: rankProgress.meritBadgesRequired,
      },
      rankProgress: {
        activityTimeCompleted: rankProgress.activityTimeCompleted,
        activityTimeRequired: rankProgress.activityTimeRequired,
        requirementsCompleted,
        requirementsNeeded,
        longestTimeRequirement: longestReq
          ? {
              code: longestReq.code,
              description: longestReq.description,
              minDays: longestReq.minDays,
            }
          : null,
      },
      eagleMeritBadges: eagleStatus,
    };
  } catch (error: Error) {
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
            award: true,
          },
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true,
              },
            },
          },
        },
        serviceHours: true,
        leadershipPos: true,
      },
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    const { badges: baseBadges, summary } = scoutStatus.getConsolidatedMeritBadgeList();

    // For each badge, calculate correct requirements from reference data
    const badges = await Promise.all(
      baseBadges.map(async (b) => {
        // For completed badges, we don't need to show requirements progress
        if (b.status === 'completed') {
          return {
            name: b.name,
            status: b.status,
            requirementsCompleted: 0,
            requirementsTotal: 0,
            isEagleRequired: b.isEagleRequired,
            longestTimeRequirement: b.longestTimeRequirement
              ? {
                  code: b.longestTimeRequirement.code,
                  description: b.longestTimeRequirement.description,
                  minDays: b.longestTimeRequirement.minDays,
                }
              : null,
          };
        }

        // For in-progress badges, calculate from reference data
        // Get uncompleted requirements for this badge
        const uncompletedReqs = scout.requirements.filter(
          (sr) =>
            sr.completedDate === null &&
            (sr.requirement.award.name === b.name ||
              sr.requirement.award.name.startsWith(b.name + ' (') ||
              b.name.startsWith(sr.requirement.award.name + ' ('))
        );
        const uncompletedCodes = new Set(uncompletedReqs.map((sr) => sr.requirement.code));

        // Get reference data for this badge
        let award = await prisma.award.findFirst({
          where: {
            name: b.name,
            type: 'BADGE',
          },
          include: {
            requirements: true,
          },
        });

        // Try without version suffix
        if (!award) {
          const baseName = b.name.replace(/\s*\([^)]*\)$/, '');
          award = await prisma.award.findFirst({
            where: {
              name: baseName,
              type: 'BADGE',
            },
            include: {
              requirements: true,
            },
          });
        }

        if (award && award.requirements.length > 0) {
          const requirementsTotal = award.requirements.length;
          // Completed = total - uncompleted
          const requirementsCompleted = requirementsTotal - uncompletedCodes.size;

          return {
            name: b.name,
            status: b.status,
            requirementsCompleted: Math.max(0, requirementsCompleted),
            requirementsTotal,
            isEagleRequired: b.isEagleRequired,
            longestTimeRequirement: b.longestTimeRequirement
              ? {
                  code: b.longestTimeRequirement.code,
                  description: b.longestTimeRequirement.description,
                  minDays: b.longestTimeRequirement.minDays,
                }
              : null,
          };
        }

        // No reference data - return original values
        return {
          name: b.name,
          status: b.status,
          requirementsCompleted: b.requirementsCompleted,
          requirementsTotal: b.requirementsTotal,
          isEagleRequired: b.isEagleRequired,
          longestTimeRequirement: b.longestTimeRequirement
            ? {
                code: b.longestTimeRequirement.code,
                description: b.longestTimeRequirement.description,
                minDays: b.longestTimeRequirement.minDays,
              }
            : null,
        };
      })
    );

    return {
      badges,
      summary,
    };
  } catch (error: Error) {
    console.error('Get merit badges for scout error:', error);
    throw error;
  }
});

ipcMain.handle(
  'meritBadges:getRequirements',
  async (_event, scoutId: string, badgeName: string) => {
    try {
      const prisma = getPrismaClient();

      // Get scout data
      const scout = await prisma.scout.findUnique({
        where: { id: scoutId },
        include: {
          awards: {
            include: {
              award: true,
            },
          },
          requirements: {
            include: {
              requirement: {
                include: {
                  award: true,
                },
              },
            },
          },
        },
      });

      if (!scout) {
        throw new Error('Scout not found');
      }

      // Find the badge award for this scout (handles version suffixes)
      const scoutAward = scout.awards.find(
        (sa) =>
          sa.award.type === 'BADGE' &&
          (sa.award.name === badgeName || sa.award.name.startsWith(badgeName + ' ('))
      );

      // Determine badge status
      let status: 'completed' | 'in_progress' | 'not_started' = 'not_started';
      if (scoutAward) {
        status = scoutAward.earnedDate ? 'completed' : 'in_progress';
      }

      // Get the actual badge name (might have version suffix)
      const actualBadgeName = scoutAward?.award.name || badgeName;

      // Get scout's UNCOMPLETED requirements for this badge
      // These are requirements that have been imported as "not done yet"
      const uncompletedRequirements = scout.requirements.filter(
        (sr) =>
          sr.completedDate === null &&
          (sr.requirement.award.name === actualBadgeName ||
            sr.requirement.award.name === badgeName ||
            sr.requirement.award.name.startsWith(badgeName + ' ('))
      );

      // Build a set of uncompleted requirement codes for quick lookup
      const uncompletedCodes = new Set(uncompletedRequirements.map((sr) => sr.requirement.code));

      // Get reference data for this badge
      // First try exact match with actual badge name
      let award = await prisma.award.findFirst({
        where: {
          name: actualBadgeName,
          type: 'BADGE',
        },
        include: {
          requirements: true,
        },
      });

      // If not found, try the requested badge name
      if (!award) {
        award = await prisma.award.findFirst({
          where: {
            name: badgeName,
            type: 'BADGE',
          },
          include: {
            requirements: true,
          },
        });
      }

      // If still not found, try to find any badge that starts with this name
      if (!award) {
        award = await prisma.award.findFirst({
          where: {
            name: {
              startsWith: badgeName,
            },
            type: 'BADGE',
          },
          include: {
            requirements: true,
          },
        });
      }

      if (award && award.requirements.length > 0) {
        // We have reference data - determine completion status for each requirement
        // Logic: If a requirement is NOT in the uncompleted list, it's completed
        const requirements = award.requirements.map((req) => {
          // For completed badges, all requirements are done
          // For in-progress badges, check if this requirement is in the uncompleted list
          const isCompleted =
            status === 'completed' ? true : !uncompletedCodes.has(req.code);

          return {
            code: req.code,
            description: req.description,
            completed: isCompleted,
            completedDate: null,
          };
        });

        // Sort by code
        requirements.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));

        return {
          badgeName,
          status,
          requirements,
          hasReferenceData: true,
        };
      }

      // No reference data available
      return {
        badgeName,
        status,
        requirements: [],
        hasReferenceData: false,
      };
    } catch (error: Error) {
      console.error('Get merit badge requirements error:', error);
      throw error;
    }
  }
);

// Summary handlers
ipcMain.handle('summary:generate', async (_event, scoutId: string, detailLevel: DetailLevel) => {
  try {
    const prisma = getPrismaClient();
    const scout = await prisma.scout.findUnique({
      where: { id: scoutId },
      include: {
        awards: {
          include: {
            award: true,
          },
        },
        requirements: {
          include: {
            requirement: {
              include: {
                award: true,
              },
            },
          },
        },
        serviceHours: true,
        leadershipPos: true,
      },
    });

    if (!scout) {
      throw new Error('Scout not found');
    }

    const scoutStatus = new ScoutStatus(scout);
    return scoutStatus.generateSummary(detailLevel);
  } catch (error: Error) {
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
  } catch (error: Error) {
    console.error('Clear database error:', error);
    throw error;
  }
});

// Export handlers
ipcMain.handle(
  'export:saveMarkdown',
  async (_event, content: string, defaultFilename: string) => {
    try {
      if (!mainWindow) {
        return { success: false };
      }

      const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export to Markdown',
        defaultPath: defaultFilename,
        filters: [
          { name: 'Markdown Files', extensions: ['md'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      });

      if (result.canceled || !result.filePath) {
        return { success: false };
      }

      await writeFile(result.filePath, content, 'utf-8');
      return { success: true, filePath: result.filePath };
    } catch (error: Error) {
      console.error('Export markdown error:', error);
      return { success: false };
    }
  }
);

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
        'Error: ' +
        (error instanceof Error ? error.message : String(error))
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
  dialog.showErrorBox('Application Error', 'An unexpected error occurred:\n\n' + error.message);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});
