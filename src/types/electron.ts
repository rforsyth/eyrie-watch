// Type definitions for Electron API exposed via preload script

export enum ImportType {
  RANK_REQUIREMENTS = 'RANK_REQUIREMENTS',
  BADGE_REQUIREMENTS = 'BADGE_REQUIREMENTS',
  SCOUT_LIST = 'SCOUT_LIST',
  SCOUT_LEADERSHIP_LOG = 'SCOUT_LEADERSHIP_LOG',
  SCOUT_SERVICE_LOG = 'SCOUT_SERVICE_LOG',
  SCOUT_MERIT_BADGE_HISTORY = 'SCOUT_MERIT_BADGE_HISTORY',
  SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS = 'SCOUT_MERIT_BADGE_UNCOMPLETED_REQUIREMENTS',
  SCOUT_RANK_REQUIREMENTS = 'SCOUT_RANK_REQUIREMENTS'
}

export enum DetailLevel {
  High = 'high',
  Medium = 'medium',
  Low = 'low'
}

export interface ImportResult {
  success: boolean;
  recordsImported: number;
  recordsFailed: number;
  errors: string[];
  timestamp: Date;
}

export interface Scout {
  id: string;
  name: string;
  patrol: string | null;
  birthDate: Date;
}

export interface ScoutListItem {
  id: string;
  name: string;
  currentRank: string;
  age: number;
  daysTo18: number;
  rankRequirementsCompleted: number;
  rankRequirementsTotal: number;
  porDaysCompleted: number;
  porDaysRequired: number;
  meritBadgesCompleted: number;
  meritBadgesRequired: number;
  serviceHoursCompleted: number;
  serviceHoursRequired: number;
  needsAttention: boolean;
}

export interface ScoutDetails {
  scout: Scout;
  currentRank: string;
  age: number;
  daysTo18: number;
  porStatus: {
    currentPosition: string | null;
    daysCompleted: number;
    daysRequired: number;
    startDate: Date | null;
  };
  serviceHoursStatus: {
    serviceHours: number;
    conservationHours: number;
    serviceRequired: number;
    conservationRequired: number;
  };
  meritBadgesSummary: {
    completed: number;
    required: number;
  };
  rankProgress: {
    activityTimeCompleted: number;
    activityTimeRequired: number;
    requirementsCompleted: any[];
    requirementsNeeded: any[];
    longestTimeRequirement: any;
  };
  eagleMeritBadges: {
    completed: string[];
    needed: string[];
    inProgress: string[];
  };
}

export interface MeritBadgeStatus {
  completed: any[];
  inProgress: any[];
  needed: any[];
}

export interface Import {
  id: string;
  type: ImportType;
  status: string;
  filename: string;
  columns: string | null;
  successfulRows: number;
  failedRows: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ElectronAPI {
  import: {
    selectFile(): Promise<string | null>;
    importFile(filePath: string, dataType: ImportType): Promise<ImportResult>;
    importReferenceData(dataType: string): Promise<ImportResult>;
    getHistory(): Promise<Import[]>;
    getDataFreshness(): Promise<Record<ImportType, number | null>>;
  };
  scouts: {
    getAll(): Promise<ScoutListItem[]>;
    getById(id: string): Promise<Scout | null>;
    getDetails(id: string): Promise<ScoutDetails>;
  };
  meritBadges: {
    getForScout(scoutId: string): Promise<MeritBadgeStatus>;
  };
  summary: {
    generate(scoutId: string, detailLevel: DetailLevel): Promise<string>;
  };
  admin: {
    clearDatabase(): Promise<{ success: boolean }>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
