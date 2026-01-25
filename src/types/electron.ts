// Type definitions for Electron API exposed via preload script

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

export enum DetailLevel {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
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
  eagleBadgesCompleted: number;
  eagleBadgesRequired: number;
  serviceHoursCompleted: number;
  serviceHoursRequired: number;
  needsAttention: boolean;
}

export interface RankRequirement {
  code: string;
  description: string;
  minDays: number;
  completedDate?: Date | null;
}

export interface MeritBadgeInfo {
  name: string;
  status: 'completed' | 'in_progress' | 'not_started';
  requirementsCompleted: number;
  requirementsTotal: number;
  longestTimeRequirement?: {
    code: string;
    description: string;
    minDays: number;
  } | null;
  isEagleRequired: boolean;
}

export interface LeadershipPosition {
  positionName: string;
  startDate: Date;
  endDate: Date | null;
  daysServed: number;
  daysCountedForRank: number;
}

export interface ServiceProject {
  activityName: string;
  activityDate: Date;
  hourCount: number;
  isConservation: boolean;
}

export interface ScoutDetails {
  scout: Scout;
  currentRank: string;
  currentRankDate: Date | null;
  age: number;
  daysTo18: number;
  porStatus: {
    currentPosition: string | null;
    daysCompleted: number;
    daysRequired: number;
    startDate: Date | null;
    positions: LeadershipPosition[];
  };
  serviceHoursStatus: {
    serviceHours: number;
    conservationHours: number;
    serviceRequired: number;
    conservationRequired: number;
    projects: ServiceProject[];
  };
  meritBadgesSummary: {
    completed: number;
    required: number;
  };
  rankProgress: {
    activityTimeCompleted: number;
    activityTimeRequired: number;
    requirementsCompleted: RankRequirement[];
    requirementsNeeded: RankRequirement[];
    longestTimeRequirement: RankRequirement | null;
  };
  eagleMeritBadges: {
    completed: string[];
    needed: string[];
    inProgress: string[];
  };
}

export interface MeritBadgeStatus {
  badges: MeritBadgeInfo[];
  summary: {
    completed: number;
    inProgress: number;
    eagleCompleted: number;
    eagleRequired: number;
  };
}

export interface MeritBadgeRequirement {
  code: string;
  description: string;
  completed: boolean;
  completedDate?: Date | null;
}

export interface MeritBadgeRequirementsData {
  badgeName: string;
  status: 'completed' | 'in_progress' | 'not_started';
  requirements: MeritBadgeRequirement[];
  hasReferenceData: boolean;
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
    getRequirements(scoutId: string, badgeName: string): Promise<MeritBadgeRequirementsData>;
  };
  export: {
    saveMarkdown(content: string, defaultFilename: string): Promise<{ success: boolean; filePath?: string }>;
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
