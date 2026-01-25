import { beforeAll, afterAll, beforeEach } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { setPrismaClient } from '../electron/services/database';
import fs from 'fs';
import path from 'path';

// Use a test database
const TEST_DB_PATH = path.join(process.cwd(), 'tests', 'test.db');

let prisma: PrismaClient;

beforeAll(async () => {
  console.log('Starting test database setup...');
  console.log('Test DB path:', TEST_DB_PATH);

  // Clean up any existing test database
  if (fs.existsSync(TEST_DB_PATH)) {
    console.log('Removing existing test database');
    fs.unlinkSync(TEST_DB_PATH);
  }

  // Initialize Prisma with test database
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: `file:${TEST_DB_PATH}`,
      },
    },
  });

  try {
    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('Connected to database');

    // Set the Prisma client for the database service
    setPrismaClient(prisma);

    // Get all migration directories in order
    const migrationsDir = path.join(process.cwd(), 'prisma', 'migrations');
    const migrationDirs = fs
      .readdirSync(migrationsDir)
      .filter((name) => name.match(/^\d{14}_/))
      .sort();

    console.log(`Found ${migrationDirs.length} migrations to apply`);

    // Apply each migration in order
    for (const migrationDir of migrationDirs) {
      const migrationPath = path.join(migrationsDir, migrationDir, 'migration.sql');
      if (!fs.existsSync(migrationPath)) continue;

      console.log(`Applying migration: ${migrationDir}`);
      const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

      // Extract all SQL statements (CREATE, ALTER, etc.)
      const statements = migrationSQL
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => s + ';');

      for (const statement of statements) {
        try {
          await prisma.$executeRawUnsafe(statement);
        } catch (error) {
          // Ignore "already exists" errors for idempotency
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (!errorMessage.includes('already exists')) {
            console.error('Failed to execute statement:', statement.substring(0, 100));
            console.error('Error:', errorMessage);
            throw error;
          }
        }
      }
    }

    console.log('Test database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize test database:', error);
    throw error;
  }
});

afterAll(async () => {
  // Close connection
  if (prisma) {
    await prisma.$disconnect();
  }

  // Clean up test database
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
});

beforeEach(async () => {
  // Clear all tables before each test
  if (prisma) {
    await prisma.scoutLeadershipPosition.deleteMany({});
    await prisma.scoutServiceHour.deleteMany({});
    await prisma.scoutRequirement.deleteMany({});
    await prisma.scoutAward.deleteMany({});
    await prisma.scout.deleteMany({});
    await prisma.requirement.deleteMany({});
    await prisma.award.deleteMany({});
    await prisma.import.deleteMany({});
  }
});

export { prisma };
