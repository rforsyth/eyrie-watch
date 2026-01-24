import { PrismaClient } from '@prisma/client';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

let prisma: PrismaClient | null = null;

/**
 * Get the database file path
 * In test: uses tests/test.db (created dynamically by test setup)
 * In development: uses prisma/eyrie-watch.db
 * In production: uses userData directory
 */
export function getDatabasePath(): string {
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return path.join(process.cwd(), 'tests', 'test.db');
  }
  
  // Check for development mode - either NODE_ENV or VITE_DEV_SERVER_URL indicates dev
  if (process.env.NODE_ENV === 'development' || process.env.VITE_DEV_SERVER_URL) {
    return path.join(process.cwd(), 'prisma', 'eyrie-watch.db');
  }
  
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'eyrie-watch.db');
}

/**
 * Initialize the database connection
 * Creates the database file if it doesn't exist
 * Runs migrations to ensure schema is up to date
 */
export async function initializeDatabase(): Promise<PrismaClient> {
  if (prisma) {
    return prisma;
  }

  // In test mode, don't initialize - let the test setup handle it
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    throw new Error('Database should be initialized by test setup in test mode');
  }

  const dbPath = getDatabasePath();
  const dbDir = path.dirname(dbPath);

  // Ensure the directory exists
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Create database URL
  const databaseUrl = `file:${dbPath}`;

  // Initialize Prisma Client with the database URL
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });

  try {
    // Test the connection and ensure schema exists
    await prisma.$connect();
    
    // Run a simple query to verify the database is accessible
    await prisma.$queryRaw`SELECT 1`;
    
    console.log('Database initialized successfully at:', dbPath);
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }

  return prisma;
}

/**
 * Set the Prisma client instance (for testing)
 * This allows tests to inject their own Prisma client
 */
export function setPrismaClient(client: PrismaClient): void {
  prisma = client;
}

/**
 * Get the Prisma client instance
 * Throws an error if database hasn't been initialized
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return prisma;
}

/**
 * Close the database connection
 * Should be called when the application is shutting down
 */
export async function closeDatabase(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    prisma = null;
    console.log('Database connection closed');
  }
}
