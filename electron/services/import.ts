import { getPrismaClient } from './database.js';
import { PrismaClient, Prisma } from '@prisma/client';
import fs from 'fs';
import { parse } from 'csv-parse/sync';

// Type for CSV records parsed from files
type CsvRecord = Record<string, string>;

// Type for Prisma transaction client
type PrismaTransaction = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

// Import types matching the Prisma schema
export enum ImportType {
  RANK_REQUIREMENTS = 'RANK_REQUIREMENTS',
  BADGE_REQUIREMENTS = 'BADGE_REQUIREMENTS',
  SCOUT_LIST = 'SCOUT_LIST',
  SCOUT_LEADERSHIP_LOG = 'SCOUT_LEADERSHIP_LOG',
  SCOUT_SERVICE_LOG = 'SCOUT_SERVICE_LOG',
  SCOUT_MERIT_BADGE_HISTORY = 'SCOUT_MERIT_BADGE_HISTORY',
  SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS = 'SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS',
  SCOUT_RANK_REQUIREMENTS = 'SCOUT_RANK_REQUIREMENTS',
}

export enum ImportStatus {
  REQUESTED = 'REQUESTED',
  IN_PROGRESS = 'IN_PROGRESS',
  SUCCESSFUL = 'SUCCESSFUL',
  FAILED = 'FAILED',
}

export interface ImportResult {
  success: boolean;
  recordsImported: number;
  recordsFailed: number;
  errors: string[];
  timestamp: Date;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  columns: string[];
}

// Expected column headers for each import type
const EXPECTED_COLUMNS: Record<ImportType, string[]> = {
  [ImportType.RANK_REQUIREMENTS]: ['Rank', 'Code', 'Requirement'],
  [ImportType.BADGE_REQUIREMENTS]: ['Merit Badge', 'Code', 'Requirement'],
  [ImportType.SCOUT_LIST]: ['Month', 'Name', 'Born', 'Patrol', 'BSA ID'],
  [ImportType.SCOUT_RANK_REQUIREMENTS]: [
    'Scout',
    'Age',
    'Patrol',
    'Current Rank',
    'Rank',
    'Code',
    'Requirement',
    'Date Earned',
  ],
  [ImportType.SCOUT_MERIT_BADGE_HISTORY]: ['Scout', 'Merit Badge', 'Earned', 'Awarded'],
  [ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS]: ['Scout', 'Merit Badge', 'Comment'],
  [ImportType.SCOUT_SERVICE_LOG]: [
    'Name',
    'Type',
    'Date',
    'Activity',
    'Community Service',
    'Conservation',
  ],
  [ImportType.SCOUT_LEADERSHIP_LOG]: ['Scout', 'Position', 'Patrol', 'Start', 'End', 'Comment'],
};

/**
 * Validate CSV file format and column headers
 */
export function validateFile(filePath: string, dataType: ImportType): ValidationResult {
  const errors: string[] = [];

  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return {
        valid: false,
        errors: [`File not found: ${filePath}`],
        columns: [],
      };
    }

    // Read file content
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    // Parse CSV
    let records: CsvRecord[];
    try {
      records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true, // Trim whitespace from all values
        bom: true, // Handle UTF-8 BOM
      });
    } catch (parseError: CsvRecord) {
      return {
        valid: false,
        errors: [`CSV parsing error: ${parseError.message}`],
        columns: [],
      };
    }

    // Check if file is empty
    if (records.length === 0) {
      return {
        valid: false,
        errors: ['CSV file is empty or contains no data rows'],
        columns: [],
      };
    }

    // Get actual columns from the first record
    const actualColumns = Object.keys(records[0]);
    const expectedColumns = EXPECTED_COLUMNS[dataType];

    // Check for missing columns
    const missingColumns = expectedColumns.filter((col) => !actualColumns.includes(col));
    if (missingColumns.length > 0) {
      errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    }

    // Validate data types for each row (sample first 10 rows)
    const sampleSize = Math.min(10, records.length);
    for (let i = 0; i < sampleSize; i++) {
      const row = records[i];
      const rowErrors = validateRowData(row, dataType, i + 2); // +2 for header and 1-based index
      errors.push(...rowErrors);
    }

    return {
      valid: errors.length === 0,
      errors,
      columns: actualColumns,
    };
  } catch (error: CsvRecord) {
    return {
      valid: false,
      errors: [`Unexpected error during validation: ${error.message}`],
      columns: [],
    };
  }
}

/**
 * Validate data types and format for a single row
 */
function validateRowData(row: CsvRecord, dataType: ImportType, rowNumber: number): string[] {
  const errors: string[] = [];

  switch (dataType) {
    case ImportType.RANK_REQUIREMENTS:
      if (!row.Rank || row.Rank.trim() === '') {
        errors.push(`Row ${rowNumber}: Rank is required`);
      }
      if (!row.Code || row.Code.trim() === '') {
        errors.push(`Row ${rowNumber}: Code is required`);
      }
      if (!row.Requirement || row.Requirement.trim() === '') {
        errors.push(`Row ${rowNumber}: Requirement is required`);
      }
      // MinDays is optional, defaults to 0
      // But if provided and non-empty (after trim), it must be a valid number
      if (row.MinDays && row.MinDays.trim() !== '') {
        const minDaysValue = parseInt(row.MinDays.trim());
        if (isNaN(minDaysValue)) {
          errors.push(`Row ${rowNumber}: MinDays must be a number`);
        }
      }
      break;

    case ImportType.BADGE_REQUIREMENTS:
      if (!row['Merit Badge'] || row['Merit Badge'].trim() === '') {
        errors.push(`Row ${rowNumber}: Merit Badge is required`);
      }
      if (!row.Code || row.Code.trim() === '') {
        errors.push(`Row ${rowNumber}: Code is required`);
      }
      if (!row.Requirement || row.Requirement.trim() === '') {
        errors.push(`Row ${rowNumber}: Requirement is required`);
      }
      break;

    case ImportType.SCOUT_LIST:
      if (!row.Name || row.Name.trim() === '') {
        errors.push(`Row ${rowNumber}: Name is required`);
      }
      // Born field: if present and not empty (after trim), must be a valid date
      if (row.Born) {
        if (row.Born.trim() === '') {
          // Empty after trim is treated as missing, which is allowed
        } else if (!isValidDate(row.Born)) {
          errors.push(`Row ${rowNumber}: Born must be a valid date`);
        }
      }
      break;

    case ImportType.SCOUT_RANK_REQUIREMENTS:
      if (!row.Scout || row.Scout.trim() === '') {
        errors.push(`Row ${rowNumber}: Scout is required`);
      }
      if (
        row['Date Earned'] &&
        row['Date Earned'].trim() !== '' &&
        !isValidDate(row['Date Earned'])
      ) {
        errors.push(`Row ${rowNumber}: Date Earned must be a valid date`);
      }
      break;

    case ImportType.SCOUT_MERIT_BADGE_HISTORY:
      if (!row.Scout || row.Scout.trim() === '') {
        errors.push(`Row ${rowNumber}: Scout is required`);
      }
      if (!row['Merit Badge'] || row['Merit Badge'].trim() === '') {
        errors.push(`Row ${rowNumber}: Merit Badge is required`);
      }
      if (row.Earned && !isValidDate(row.Earned)) {
        errors.push(`Row ${rowNumber}: Earned must be a valid date`);
      }
      break;

    case ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS:
      if (!row.Scout || row.Scout.trim() === '') {
        errors.push(`Row ${rowNumber}: Scout is required`);
      }
      if (!row['Merit Badge'] || row['Merit Badge'].trim() === '') {
        errors.push(`Row ${rowNumber}: Merit Badge is required`);
      }
      break;

    case ImportType.SCOUT_SERVICE_LOG:
      if (!row.Name || row.Name.trim() === '') {
        errors.push(`Row ${rowNumber}: Name is required`);
      }
      if (row.Date && !isValidDate(row.Date)) {
        errors.push(`Row ${rowNumber}: Date must be a valid date`);
      }
      if (row['Community Service'] && isNaN(parseFloat(row['Community Service']))) {
        errors.push(`Row ${rowNumber}: Community Service must be a number`);
      }
      if (row.Conservation && isNaN(parseFloat(row.Conservation))) {
        errors.push(`Row ${rowNumber}: Conservation must be a number`);
      }
      break;

    case ImportType.SCOUT_LEADERSHIP_LOG:
      if (!row.Scout || row.Scout.trim() === '') {
        errors.push(`Row ${rowNumber}: Scout is required`);
      }
      if (!row.Position || row.Position.trim() === '') {
        errors.push(`Row ${rowNumber}: Position is required`);
      }
      if (row.Start && !isValidDate(row.Start)) {
        errors.push(`Row ${rowNumber}: Start must be a valid date`);
      }
      if (row.End && row.End.trim() !== '' && !isValidDate(row.End)) {
        errors.push(`Row ${rowNumber}: End must be a valid date`);
      }
      break;
  }

  return errors;
}

/**
 * Check if a string represents a valid date
 */
function isValidDate(dateString: string): boolean {
  if (!dateString || dateString.trim() === '') {
    return false;
  }
  // Trim the string before parsing
  const trimmed = dateString.trim();
  const date = new Date(trimmed);
  // Check if the date is valid and the original string wasn't just whitespace
  return !isNaN(date.getTime()) && trimmed.length > 0;
}

/**
 * Parse a date string, returning null if invalid or empty
 * Parses dates as local dates (YYYY-MM-DD format) to avoid timezone shifts
 */
function parseDate(dateString: string): Date | null {
  if (!dateString || dateString.trim() === '') {
    return null;
  }

  const trimmed = dateString.trim();

  // Reject non-date strings (e.g., "Date of Birth Unknown", text descriptions)
  // A valid date should start with a digit or be in a recognizable format
  if (!/^\d/.test(trimmed)) {
    return null;
  }

  // Try to parse as YYYY-MM-DD format (common in CSV exports)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1; // Month is 0-indexed
    const day = parseInt(isoMatch[3], 10);
    // Validate the date components are reasonable
    if (year >= 1900 && year <= 2100 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return new Date(year, month, day);
    }
    return null;
  }

  // Try to parse as M/DD/YYYY or MM/DD/YYYY format (TroopWebHost format)
  const usMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    const month = parseInt(usMatch[1], 10) - 1; // Month is 0-indexed
    const day = parseInt(usMatch[2], 10);
    const year = parseInt(usMatch[3], 10);
    // Validate the date components are reasonable
    if (year >= 1900 && year <= 2100 && month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return new Date(year, month, day);
    }
    return null;
  }

  // Fallback to standard Date parsing, but validate the result
  const date = new Date(trimmed);
  if (isNaN(date.getTime())) {
    return null;
  }

  // Reject dates that are clearly invalid (before 1900 or after 2100)
  const year = date.getFullYear();
  if (year < 1900 || year > 2100) {
    return null;
  }

  return date;
}

/**
 * Normalize a scout name for matching
 * Handles TroopWebHost inconsistencies where middle initials may be present or absent
 * Extracts "Last, First" and ignores middle initials for matching
 */
function normalizeScoutName(name: string): string {
  if (!name) return '';

  // Trim and lowercase
  const normalized = name.trim().toLowerCase();

  // Extract "Last, First" part (ignore middle initials)
  // Format is typically "Last, First Middle" or "Last, First M"
  // We want to match on just "Last, First"
  const commaIndex = normalized.indexOf(',');
  if (commaIndex > 0) {
    // Get everything after the comma
    const afterComma = normalized.substring(commaIndex + 1).trim();
    // Split on spaces and take only the first name (ignore middle initials)
    const firstNameParts = afterComma.split(/\s+/);
    if (firstNameParts.length > 0) {
      // Return "last, first" (without middle initial)
      return normalized.substring(0, commaIndex) + ', ' + firstNameParts[0];
    }
  }

  return normalized;
}

/**
 * Normalize a badge name by removing TroopWebHost markers
 * TroopWebHost adds asterisks (*) to indicate Eagle-required badges
 */
function normalizeBadgeName(name: string): string {
  if (!name) return '';

  // Remove leading asterisks (Eagle-required marker from TroopWebHost)
  return name.replace(/^\*+/, '').trim();
}

/**
 * Find a scout by name
 * Uses case-insensitive matching on the trimmed name
 */
async function findScoutByName(
  tx: PrismaTransaction,
  name: string
): Promise<Prisma.ScoutGetPayload<object> | null> {
  if (!name) return null;

  // CSV parser already trims, but trim again for safety
  const trimmedName = name.trim();

  // First try exact match (case-sensitive)
  const scout = await tx.scout.findFirst({
    where: { name: trimmedName },
  });

  if (scout) return scout;

  // Try case-insensitive matching
  const allScouts = await tx.scout.findMany();
  const normalizedSearchName = normalizeScoutName(trimmedName);

  for (const s of allScouts) {
    if (normalizeScoutName(s.name) === normalizedSearchName) {
      return s;
    }
  }

  return null;
}

export class ImportService {
  // Cache for scout lookups to avoid repeated database queries
  private scoutCache: Map<string, Prisma.ScoutGetPayload<object>> | null = null;

  /**
   * Build a cache of all scouts for fast lookups
   */
  private async buildScoutCache(tx: CsvRecord): Promise<void> {
    const allScouts = await tx.scout.findMany();
    this.scoutCache = new Map();

    for (const scout of allScouts) {
      // Store by exact name
      this.scoutCache.set(scout.name, scout);
      // Store by normalized name
      const normalized = normalizeScoutName(scout.name);
      this.scoutCache.set(normalized, scout);
    }
  }

  /**
   * Find a scout by name using the cache
   */
  private findScoutInCache(name: string): Prisma.ScoutGetPayload<object> | null {
    if (!this.scoutCache) return null;

    const trimmedName = name.trim();

    // Try exact match
    if (this.scoutCache.has(trimmedName)) {
      return this.scoutCache.get(trimmedName);
    }

    // Try normalized match
    const normalized = normalizeScoutName(trimmedName);
    if (this.scoutCache.has(normalized)) {
      return this.scoutCache.get(normalized);
    }

    return null;
  }

  /**
   * Clear the scout cache
   */
  private clearScoutCache(): void {
    this.scoutCache = null;
  }

  /**
   * Import a CSV file of the specified type
   */
  async importFile(filePath: string, dataType: ImportType): Promise<ImportResult> {
    const startTime = new Date();
    const errors: string[] = [];
    let recordsImported = 0;
    let recordsFailed = 0;

    const prisma = getPrismaClient();

    // Create import record
    const importRecord = await prisma.import.create({
      data: {
        type: dataType,
        status: ImportStatus.IN_PROGRESS,
        filename: filePath.split('/').pop() || filePath,
        columns: null,
        successfulRows: 0,
        failedRows: 0,
      },
    });

    try {
      // Basic file validation (existence and parseability)
      if (!fs.existsSync(filePath)) {
        await prisma.import.update({
          where: { id: importRecord.id },
          data: {
            status: ImportStatus.FAILED,
            failedRows: 1,
          },
        });

        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`File not found: ${filePath}`],
          timestamp: startTime,
        };
      }

      // Read and parse CSV
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      let records: CsvRecord[];

      try {
        records = parse(fileContent, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
          bom: true,
        });
      } catch (parseError: CsvRecord) {
        await prisma.import.update({
          where: { id: importRecord.id },
          data: {
            status: ImportStatus.FAILED,
            failedRows: 1,
          },
        });

        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`CSV parsing error: ${parseError.message}`],
          timestamp: startTime,
        };
      }

      if (records.length === 0) {
        await prisma.import.update({
          where: { id: importRecord.id },
          data: {
            status: ImportStatus.FAILED,
            failedRows: 1,
          },
        });

        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: ['CSV file is empty or contains no data rows'],
          timestamp: startTime,
        };
      }

      // Get column names from first record
      const columns = Object.keys(records[0]);

      // Import data within a transaction
      await prisma.$transaction(
        async (tx) => {
          // Delete existing data of this type
          await this.deleteExistingData(tx, dataType);

          // Build scout cache for imports that need it
          if (
            [
              ImportType.SCOUT_RANK_REQUIREMENTS,
              ImportType.SCOUT_MERIT_BADGE_HISTORY,
              ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS,
              ImportType.SCOUT_SERVICE_LOG,
              ImportType.SCOUT_LEADERSHIP_LOG,
            ].includes(dataType)
          ) {
            await this.buildScoutCache(tx);
          }

          // Import new data - continue even if some records fail
          for (let i = 0; i < records.length; i++) {
            try {
              await this.importRecord(tx, records[i], dataType);
              recordsImported++;
            } catch (error: CsvRecord) {
              recordsFailed++;
              errors.push(`Row ${i + 2}: ${error.message}`);
            }
          }

          // Clear cache after transaction
          this.clearScoutCache();
        },
        {
          timeout: 300000, // 5 minutes timeout for large imports
        }
      );

      // Update import record with results
      // Consider it successful if at least one record was imported
      const isSuccessful = recordsImported > 0;

      await prisma.import.update({
        where: { id: importRecord.id },
        data: {
          status: isSuccessful ? ImportStatus.SUCCESSFUL : ImportStatus.FAILED,
          successfulRows: recordsImported,
          failedRows: recordsFailed,
          columns: JSON.stringify(columns),
        },
      });

      return {
        success: isSuccessful,
        recordsImported,
        recordsFailed,
        errors,
        timestamp: startTime,
      };
    } catch (error: CsvRecord) {
      // Update import record as failed
      await prisma.import.update({
        where: { id: importRecord.id },
        data: {
          status: ImportStatus.FAILED,
          failedRows: recordsFailed || 1,
        },
      });

      return {
        success: false,
        recordsImported,
        recordsFailed: recordsFailed || 1,
        errors: [...errors, `Import failed: ${error.message}`],
        timestamp: startTime,
      };
    }
  }

  /**
   * Import a merit badge requirements file
   * Badge name is read from the "Merit Badge" column in the CSV
   */
  async importBadgeFile(filePath: string): Promise<ImportResult> {
    const startTime = new Date();
    const errors: string[] = [];
    let recordsImported = 0;
    let recordsFailed = 0;

    const prisma = getPrismaClient();

    try {
      // Basic file validation
      if (!fs.existsSync(filePath)) {
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`File not found: ${filePath}`],
          timestamp: startTime,
        };
      }

      // Read and parse CSV
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      let records: CsvRecord[];

      try {
        records = parse(fileContent, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
          bom: true,
        });
      } catch (parseError: CsvRecord) {
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: [`CSV parsing error: ${parseError.message}`],
          timestamp: startTime,
        };
      }

      if (records.length === 0) {
        return {
          success: false,
          recordsImported: 0,
          recordsFailed: 1,
          errors: ['CSV file is empty or contains no data rows'],
          timestamp: startTime,
        };
      }

      // Import data within a transaction
      await prisma.$transaction(async (tx) => {
        // Group records by badge name (in case file contains multiple badges)
        const badgeGroups = new Map<string, CsvRecord[]>();

        for (const record of records) {
          const badgeName = normalizeBadgeName(record['Merit Badge']);
          if (!badgeName) {
            recordsFailed++;
            errors.push(`Row missing Merit Badge name`);
            continue;
          }

          if (!badgeGroups.has(badgeName)) {
            badgeGroups.set(badgeName, []);
          }
          badgeGroups.get(badgeName)!.push(record);
        }

        // Import requirements for each badge
        for (const [badgeName, badgeRecords] of badgeGroups) {
          // Create or get the badge award
          const award = await tx.award.upsert({
            where: { name: badgeName },
            create: {
              name: badgeName,
              type: 'BADGE',
            },
            update: {},
          });

          // Import requirements for this badge
          for (let i = 0; i < badgeRecords.length; i++) {
            try {
              const record = badgeRecords[i];

              // Normalize the code: remove trailing periods and strip leading zeros
              // CSV parser already trims whitespace
              let code = record.Code?.replace(/\.$/, '');
              code = code?.replace(/^0+/, '');

              // Create the requirement
              await tx.requirement.create({
                data: {
                  awardId: award.id,
                  awardType: award.type,
                  awardName: award.name,
                  code: code,
                  description: record.Requirement,
                  minDays: 0, // Merit badges don't have time requirements
                },
              });

              recordsImported++;
            } catch (error: CsvRecord) {
              recordsFailed++;
              errors.push(`Row for ${badgeName}: ${error.message}`);
            }
          }
        }
      });

      return {
        success: recordsImported > 0,
        recordsImported,
        recordsFailed,
        errors,
        timestamp: startTime,
      };
    } catch (error: CsvRecord) {
      return {
        success: false,
        recordsImported,
        recordsFailed: recordsFailed || 1,
        errors: [...errors, `Import failed: ${error.message}`],
        timestamp: startTime,
      };
    }
  }

  /**
   * Delete existing data of the specified type
   */
  private async deleteExistingData(tx: PrismaTransaction, dataType: ImportType): Promise<void> {
    switch (dataType) {
      case ImportType.RANK_REQUIREMENTS:
        // Delete rank requirements (cascade will handle scout requirements)
        await tx.requirement.deleteMany({
          where: {
            award: {
              type: 'RANK',
            },
          },
        });
        // Delete rank awards
        await tx.award.deleteMany({
          where: {
            type: 'RANK',
          },
        });
        break;

      case ImportType.BADGE_REQUIREMENTS:
        // Delete badge requirements (cascade will handle scout requirements)
        await tx.requirement.deleteMany({
          where: {
            award: {
              type: 'BADGE',
            },
          },
        });
        // Delete badge awards
        await tx.award.deleteMany({
          where: {
            type: 'BADGE',
          },
        });
        break;

      case ImportType.SCOUT_LIST:
        // Delete all scouts (cascade will handle all related data)
        await tx.scout.deleteMany({});
        break;

      case ImportType.SCOUT_RANK_REQUIREMENTS:
        // Delete all scout requirements
        await tx.scoutRequirement.deleteMany({});
        break;

      case ImportType.SCOUT_MERIT_BADGE_HISTORY:
        // Delete all scout awards
        await tx.scoutAward.deleteMany({});
        break;

      case ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS:
        // Delete all scout requirements for badges
        // Merit Badge History only imports awards (earned badges), not individual requirements
        // So this import is the source of truth for badge requirements
        await tx.scoutRequirement.deleteMany({
          where: {
            awardType: 'BADGE',
          },
        });
        break;

      case ImportType.SCOUT_SERVICE_LOG:
        // Delete all service hours
        await tx.scoutServiceHour.deleteMany({});
        break;

      case ImportType.SCOUT_LEADERSHIP_LOG:
        // Delete all leadership positions
        await tx.scoutLeadershipPosition.deleteMany({});
        break;
    }
  }

  /**
   * Import a single record based on type
   */
  private async importRecord(
    tx: PrismaTransaction,
    record: CsvRecord,
    dataType: ImportType
  ): Promise<void> {
    switch (dataType) {
      case ImportType.RANK_REQUIREMENTS:
        await this.importRankRequirement(tx, record);
        break;

      case ImportType.BADGE_REQUIREMENTS:
        await this.importBadgeRequirement(tx, record);
        break;

      case ImportType.SCOUT_LIST:
        await this.importScout(tx, record);
        break;

      case ImportType.SCOUT_RANK_REQUIREMENTS:
        await this.importScoutRankRequirement(tx, record);
        break;

      case ImportType.SCOUT_MERIT_BADGE_HISTORY:
        await this.importScoutMeritBadgeHistory(tx, record);
        break;

      case ImportType.SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS:
        await this.importScoutMeritBadgeUncompletedRequirement(tx, record);
        break;

      case ImportType.SCOUT_SERVICE_LOG:
        await this.importScoutServiceLog(tx, record);
        break;

      case ImportType.SCOUT_LEADERSHIP_LOG:
        await this.importScoutLeadershipLog(tx, record);
        break;
    }
  }

  private async importRankRequirement(tx: PrismaTransaction, record: CsvRecord): Promise<void> {
    // Validate required fields
    if (!record.Rank || record.Rank.trim() === '') {
      throw new Error('Rank is required');
    }
    if (!record.Code || record.Code.trim() === '') {
      throw new Error('Code is required');
    }
    if (!record.Requirement || record.Requirement.trim() === '') {
      throw new Error('Requirement is required');
    }

    // Create or get the rank award
    const award = await tx.award.upsert({
      where: { name: record.Rank },
      create: {
        name: record.Rank,
        type: 'RANK',
      },
      update: {},
    });

    // Normalize the code: remove trailing periods and strip leading zeros
    // CSV parser already trims whitespace
    let code = record.Code?.replace(/\.$/, '');
    // Remove leading zeros from the numeric part (e.g., "09" -> "9", "02.f" -> "2.f")
    code = code?.replace(/^0+/, '');

    // Create the requirement
    await tx.requirement.create({
      data: {
        awardId: award.id,
        awardType: award.type,
        awardName: award.name,
        code: code,
        description: record.Requirement,
        minDays: parseInt(record.MinDays) || 0,
      },
    });
  }

  private async importBadgeRequirement(_tx: PrismaTransaction, _record: CsvRecord): Promise<void> {
    // This function is deprecated and should not be used
    // Use importBadgeFile instead which properly handles badge names from filenames
    throw new Error('importBadgeRequirement is deprecated - use importBadgeFile instead');
  }

  private async importScout(tx: PrismaTransaction, record: CsvRecord): Promise<void> {
    const birthDate = parseDate(record.Born);
    // Allow null birthdate - some scouts may not have this information
    // CSV parser already trims whitespace

    await tx.scout.create({
      data: {
        name: record.Name,
        patrol: record.Patrol || null,
        birthDate,
      },
    });
  }

  private async importScoutRankRequirement(
    tx: PrismaTransaction,
    record: CsvRecord
  ): Promise<void> {
    // Find the scout by name using cache
    let scout = this.findScoutInCache(record.Scout);

    // Fallback to database lookup if not in cache
    if (!scout) {
      scout = await findScoutByName(tx, record.Scout);
    }

    if (!scout) {
      throw new Error(`Scout not found: ${record.Scout}`);
    }

    // Find the requirement
    const award = await tx.award.findFirst({
      where: { name: record.Rank, type: 'RANK' },
    });

    if (!award) {
      throw new Error(`Rank not found: ${record.Rank}`);
    }

    // Normalize the code: remove trailing periods and strip leading zeros
    // CSV parser already trims whitespace
    // CSV has codes like "09." but reference data has "9"
    // CSV has codes like "02.f" but reference data has "2.f"
    let code = record.Code?.replace(/\.$/, '');
    // Remove leading zeros from the numeric part (e.g., "09" -> "9", "02.f" -> "2.f")
    code = code?.replace(/^0+/, '');

    const requirement = await tx.requirement.findFirst({
      where: {
        awardId: award.id,
        code: code,
      },
    });

    if (!requirement) {
      throw new Error(`Requirement not found: ${record.Rank} - ${code}`);
    }

    // Create or update scout requirement
    const completedDate = parseDate(record['Date Earned']);

    await tx.scoutRequirement.upsert({
      where: {
        scoutId_requirementId: {
          scoutId: scout.id,
          requirementId: requirement.id,
        },
      },
      create: {
        scoutId: scout.id,
        scoutName: scout.name,
        requirementId: requirement.id,
        awardType: award.type,
        awardName: award.name,
        code: requirement.code,
        completedDate,
      },
      update: {
        scoutName: scout.name,
        awardType: award.type,
        awardName: award.name,
        code: requirement.code,
        completedDate,
      },
    });

    // If this is a "Board of Review" requirement and it's completed, update the scout's current rank
    // Board of Review requirements indicate rank completion
    if (completedDate && requirement.description?.toLowerCase().includes('board of review')) {
      console.log(
        `Found completed board of review for ${scout.name}: ${award.name} on ${completedDate}`
      );

      // Check if this is the most recent board of review for this scout
      const allBoardOfReviews = await tx.scoutRequirement.findMany({
        where: {
          scoutId: scout.id,
          completedDate: { not: null },
        },
        include: {
          requirement: {
            include: {
              award: true,
            },
          },
        },
      });

      // Filter to only board of review requirements
      const boardOfReviews = allBoardOfReviews.filter((sr: CsvRecord) =>
        sr.requirement.description?.toLowerCase().includes('board of review')
      );

      // Find the most recent one
      const mostRecent = boardOfReviews.reduce(
        (latest: (typeof boardOfReviews)[0] | null, current) => {
          if (!latest || new Date(current.completedDate) > new Date(latest.completedDate)) {
            return current;
          }
          return latest;
        },
        null
      );

      // If this is the most recent board of review, update the scout's current rank
      if (mostRecent && mostRecent.requirementId === requirement.id) {
        console.log(`Updating ${scout.name} current rank to ${award.name}`);
        await tx.scout.update({
          where: { id: scout.id },
          data: {
            currentRank: award.name,
            currentRankDate: completedDate,
          },
        });
      }
    }
  }

  private async importScoutMeritBadgeHistory(
    tx: PrismaTransaction,
    record: CsvRecord
  ): Promise<void> {
    // Find the scout by name using cache
    let scout = this.findScoutInCache(record.Scout);

    // Fallback to database lookup if not in cache
    if (!scout) {
      scout = await findScoutByName(tx, record.Scout);
    }

    if (!scout) {
      throw new Error(`Scout not found: ${record.Scout}`);
    }

    // Normalize badge name (remove TroopWebHost Eagle-required asterisk marker)
    const badgeName = normalizeBadgeName(record['Merit Badge']);

    // Find or create the merit badge award
    const award = await tx.award.upsert({
      where: { name: badgeName },
      create: {
        name: badgeName,
        type: 'BADGE',
      },
      update: {},
    });

    // Create or update scout award
    const earnedDate = parseDate(record.Earned);

    await tx.scoutAward.upsert({
      where: {
        scoutId_awardId: {
          scoutId: scout.id,
          awardId: award.id,
        },
      },
      create: {
        scoutId: scout.id,
        scoutName: scout.name,
        awardId: award.id,
        awardType: award.type,
        awardName: award.name,
        earnedDate,
      },
      update: {
        scoutName: scout.name,
        awardType: award.type,
        awardName: award.name,
        earnedDate,
      },
    });
  }

  private async importScoutMeritBadgeUncompletedRequirement(
    tx: PrismaTransaction,
    record: CsvRecord
  ): Promise<void> {
    // This data represents in-progress merit badges with specific uncompleted requirements

    // Find the scout by name using cache
    let scout = this.findScoutInCache(record.Scout);

    // Fallback to database lookup if not in cache
    if (!scout) {
      scout = await findScoutByName(tx, record.Scout);
    }

    if (!scout) {
      throw new Error(`Scout not found: ${record.Scout}`);
    }

    // Normalize badge name (remove TroopWebHost Eagle-required asterisk marker)
    const badgeName = normalizeBadgeName(record['Merit Badge']);

    // Find or create the merit badge award
    const award = await tx.award.upsert({
      where: { name: badgeName },
      create: {
        name: badgeName,
        type: 'BADGE',
      },
      update: {},
    });

    // Create scout award without earned date (in progress)
    await tx.scoutAward.upsert({
      where: {
        scoutId_awardId: {
          scoutId: scout.id,
          awardId: award.id,
        },
      },
      create: {
        scoutId: scout.id,
        scoutName: scout.name,
        awardId: award.id,
        awardType: award.type,
        awardName: award.name,
        earnedDate: null,
      },
      update: {
        scoutName: scout.name,
        awardType: award.type,
        awardName: award.name,
      },
    });

    // If there's a specific requirement code, create an uncompleted requirement record
    if (record.Code && record.Code.trim() !== '') {
      // Normalize the code: remove trailing periods and strip leading zeros
      let code = record.Code.replace(/\.$/, '');
      code = code?.replace(/^0+/, '');

      // Find the requirement
      const requirement = await tx.requirement.findFirst({
        where: {
          awardId: award.id,
          code: code,
        },
      });

      if (requirement) {
        // Create or update scout requirement with null completed date (uncompleted)
        await tx.scoutRequirement.upsert({
          where: {
            scoutId_requirementId: {
              scoutId: scout.id,
              requirementId: requirement.id,
            },
          },
          create: {
            scoutId: scout.id,
            scoutName: scout.name,
            requirementId: requirement.id,
            awardType: award.type,
            awardName: award.name,
            code: requirement.code,
            completedDate: null,
          },
          update: {
            scoutName: scout.name,
            awardType: award.type,
            awardName: award.name,
            code: requirement.code,
            completedDate: null,
          },
        });
      }
      // If requirement not found, silently skip (might be a custom requirement or outdated code)
    }
  }

  private async importScoutServiceLog(tx: PrismaTransaction, record: CsvRecord): Promise<void> {
    // Find the scout by name using cache
    let scout = this.findScoutInCache(record.Name);

    // Fallback to database lookup if not in cache
    if (!scout) {
      scout = await findScoutByName(tx, record.Name);
    }

    if (!scout) {
      throw new Error(`Scout not found: ${record.Name}`);
    }

    const activityDate = parseDate(record.Date);
    if (!activityDate) {
      throw new Error('Invalid activity date');
    }

    const communityService = parseFloat(record['Community Service']) || 0;
    const conservation = parseFloat(record.Conservation) || 0;

    // Create service hour record for community service
    if (communityService > 0) {
      await tx.scoutServiceHour.create({
        data: {
          scoutId: scout.id,
          scoutName: scout.name,
          activityName: record.Activity || 'Community Service',
          activityDate,
          hourCount: communityService,
          isConservation: false,
        },
      });
    }

    // Create service hour record for conservation
    if (conservation > 0) {
      await tx.scoutServiceHour.create({
        data: {
          scoutId: scout.id,
          scoutName: scout.name,
          activityName: record.Activity || 'Conservation',
          activityDate,
          hourCount: conservation,
          isConservation: true,
        },
      });
    }
  }

  private async importScoutLeadershipLog(tx: PrismaTransaction, record: CsvRecord): Promise<void> {
    // Find the scout by name using cache
    let scout = this.findScoutInCache(record.Scout);

    // Fallback to database lookup if not in cache
    if (!scout) {
      scout = await findScoutByName(tx, record.Scout);
    }

    if (!scout) {
      throw new Error(`Scout not found: ${record.Scout}`);
    }

    const startDate = parseDate(record.Start);
    if (!startDate) {
      throw new Error('Invalid start date');
    }

    const endDate = parseDate(record.End);

    await tx.scoutLeadershipPosition.create({
      data: {
        scoutId: scout.id,
        scoutName: scout.name,
        positionName: record.Position,
        startDate,
        endDate,
        comment: record.Comment || null,
      },
    });
  }

  /**
   * Get import history
   */
  async getImportHistory(): Promise<Prisma.ImportGetPayload<object>[]> {
    const prisma = getPrismaClient();
    return await prisma.import.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Get the most recent successful import for a specific data type
   */
  async getLastImport(dataType: ImportType): Promise<Prisma.ImportGetPayload<object> | null> {
    const prisma = getPrismaClient();
    return await prisma.import.findFirst({
      where: {
        type: dataType,
        status: ImportStatus.SUCCESSFUL,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Calculate days since last import for a specific data type
   */
  async getDaysSinceLastImport(dataType: ImportType): Promise<number | null> {
    const lastImport = await this.getLastImport(dataType);

    if (!lastImport) {
      return null;
    }

    const now = new Date();
    const importDate = new Date(lastImport.createdAt);
    const diffTime = Math.abs(now.getTime() - importDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  }

  /**
   * Get data freshness summary for all import types
   */
  async getDataFreshness(): Promise<Record<ImportType, number | null>> {
    const freshness: Record<string, number | null> = {};

    for (const type of Object.values(ImportType)) {
      freshness[type] = await this.getDaysSinceLastImport(type);
    }

    return freshness as Record<ImportType, number | null>;
  }
}
