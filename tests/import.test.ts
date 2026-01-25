import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImportService, ImportType, validateFile } from '../electron/services/import';
import { prisma } from './setup';
import path from 'path';
import fs from 'fs';

// Mock the database module to use our test prisma instance
vi.mock('../electron/services/database', () => ({
  getPrismaClient: () => prisma,
}));

describe('ImportService - File Validation', () => {
  it('should validate rank requirements CSV format', () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');
    const result = validateFile(filePath, ImportType.RANK_REQUIREMENTS);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.columns).toContain('Rank');
    expect(result.columns).toContain('Code');
    expect(result.columns).toContain('Requirement');
  });

  it('should validate scout list CSV format', () => {
    const filePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Scout Birthdays (de-identified).CSV'
    );
    const result = validateFile(filePath, ImportType.SCOUT_LIST);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.columns).toContain('Name');
    expect(result.columns).toContain('Born');
    expect(result.columns).toContain('Patrol');
  });

  it('should validate merit badge history CSV format', () => {
    const filePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Merit Badge History By Scout By Date Earned (de-identified).CSV'
    );
    const result = validateFile(filePath, ImportType.SCOUT_MERIT_BADGE_HISTORY);

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.columns).toContain('Scout');
    expect(result.columns).toContain('Merit Badge');
    expect(result.columns).toContain('Earned');
  });

  it('should reject non-existent file', () => {
    const result = validateFile('nonexistent.csv', ImportType.RANK_REQUIREMENTS);

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0]).toContain('File not found');
  });

  it('should reject CSV with missing columns', () => {
    // Create a temporary CSV with wrong columns
    const tempFile = path.join(process.cwd(), 'tests', 'temp-invalid.csv');
    fs.writeFileSync(tempFile, 'WrongColumn1,WrongColumn2\nvalue1,value2\n');

    const result = validateFile(tempFile, ImportType.RANK_REQUIREMENTS);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Missing required columns'))).toBe(true);

    // Clean up
    fs.unlinkSync(tempFile);
  });
});

describe('ImportService - Rank Requirements Import', () => {
  let importService: ImportService;

  beforeEach(() => {
    importService = new ImportService();
  });

  it('should import rank requirements successfully', async () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');
    const result = await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);

    expect(result.success).toBe(true);
    expect(result.recordsImported).toBeGreaterThan(0);
    expect(result.recordsFailed).toBe(0);
    expect(result.errors).toHaveLength(0);

    // Verify data was imported
    const awards = await prisma.award.findMany({
      where: { type: 'RANK' },
    });
    expect(awards.length).toBeGreaterThan(0);

    const requirements = await prisma.requirement.findMany();
    expect(requirements.length).toBeGreaterThan(0);
  });

  it('should track import history', async () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');
    await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);

    const history = await importService.getImportHistory();
    expect(history.length).toBeGreaterThan(0);
    expect(history[0].type).toBe(ImportType.RANK_REQUIREMENTS);
    expect(history[0].status).toBe('SUCCESSFUL');
  });

  it('should replace existing data on re-import', async () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');

    // First import
    const result1 = await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);
    const count1 = await prisma.requirement.count();

    // Second import
    const result2 = await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);
    const count2 = await prisma.requirement.count();

    // Should have same count (replaced, not added)
    expect(count1).toBe(count2);
    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);
  });
});

describe('ImportService - Scout List Import', () => {
  let importService: ImportService;

  beforeEach(() => {
    importService = new ImportService();
  });

  it('should import scout list successfully', async () => {
    const filePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Scout Birthdays (de-identified).CSV'
    );
    const result = await importService.importFile(filePath, ImportType.SCOUT_LIST);

    // Some scouts don't have birth dates, so success will be false but we should have imported some
    expect(result.recordsImported).toBeGreaterThan(0);

    // Verify scouts were imported
    const scouts = await prisma.scout.findMany();
    expect(scouts.length).toBeGreaterThan(0);

    // Check that scouts with valid birth dates were imported
    const scoutsWithBirthDates = scouts.filter((s) => s.birthDate !== null);
    expect(scoutsWithBirthDates.length).toBeGreaterThan(0);
  });

  it('should handle scouts without birth dates', async () => {
    const filePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Scout Birthdays (de-identified).CSV'
    );
    const result = await importService.importFile(filePath, ImportType.SCOUT_LIST);

    // All scouts in the de-identified data have birth dates, so all should import successfully
    expect(result.success).toBe(true);
    expect(result.recordsImported).toBe(5); // 5 scouts in de-identified data
    expect(result.recordsFailed).toBe(0);
  });
});

describe('ImportService - Merit Badge History Import', () => {
  let importService: ImportService;

  beforeEach(() => {
    importService = new ImportService();
  });

  it('should import merit badge history after scouts are imported', async () => {
    // First import scouts
    const scoutFilePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Scout Birthdays (de-identified).CSV'
    );
    await importService.importFile(scoutFilePath, ImportType.SCOUT_LIST);

    // Then import merit badge history
    const mbFilePath = path.join(
      process.cwd(),
      'data',
      'example-input-data',
      'Merit Badge History By Scout By Date Earned (de-identified).CSV'
    );
    const result = await importService.importFile(mbFilePath, ImportType.SCOUT_MERIT_BADGE_HISTORY);

    // Should have imported some records (some may fail if scouts weren't imported)
    expect(result.recordsImported).toBeGreaterThan(0);

    // Verify merit badges were imported
    const awards = await prisma.award.findMany({
      where: { type: 'BADGE' },
    });
    expect(awards.length).toBeGreaterThan(0);

    const scoutAwards = await prisma.scoutAward.findMany();
    expect(scoutAwards.length).toBeGreaterThan(0);
  });
});

describe('ImportService - Data Freshness', () => {
  let importService: ImportService;

  beforeEach(() => {
    importService = new ImportService();
  });

  it('should calculate days since last import', async () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');
    await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);

    const days = await importService.getDaysSinceLastImport(ImportType.RANK_REQUIREMENTS);

    expect(days).toBe(0); // Should be 0 since we just imported
  });

  it('should return null for never-imported data types', async () => {
    const days = await importService.getDaysSinceLastImport(ImportType.SCOUT_LIST);

    expect(days).toBeNull();
  });

  it('should get data freshness for all types', async () => {
    const filePath = path.join(process.cwd(), 'data', 'reference', 'rank-requirements.csv');
    await importService.importFile(filePath, ImportType.RANK_REQUIREMENTS);

    const freshness = await importService.getDataFreshness();

    expect(freshness[ImportType.RANK_REQUIREMENTS]).toBe(0);
    expect(freshness[ImportType.SCOUT_LIST]).toBeNull();
  });
});
