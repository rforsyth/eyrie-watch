import {
  Scout,
  Award,
  ScoutAward,
  ScoutRequirement,
  ScoutServiceHour,
  ScoutLeadershipPosition,
  Requirement,
} from '@prisma/client';

// Extended types with relations
export type ScoutWithRelations = Scout & {
  awards: (ScoutAward & { award: Award })[];
  requirements: (ScoutRequirement & { requirement: Requirement & { award: Award } })[];
  serviceHours: ScoutServiceHour[];
  leadershipPos: ScoutLeadershipPosition[];
};

export interface RankProgress {
  currentRank: string;
  nextRank: string | null;
  activityTimeCompleted: number;
  activityTimeRequired: number;
  requirementsCompleted: number;
  requirementsTotal: number;
  percentage: number;
  daysSinceCurrentRank: number;
  daysActiveRequired: number;
  meritBadgesCompleted: number;
  meritBadgesRequired: number;
  eagleBadgesCompleted: number;
  eagleBadgesRequired: number;
  leadershipDaysCompleted: number;
  leadershipDaysRequired: number;
}

export interface LeadershipPosition {
  positionName: string;
  startDate: Date;
  endDate: Date | null;
  daysServed: number;
  daysCountedForRank: number; // Days that count toward current rank advancement
}

export interface PorStatus {
  currentPosition: string | null;
  daysCompleted: number;
  daysRequired: number;
  startDate: Date | null;
  positions: LeadershipPosition[]; // All positions since current rank
}

export interface ServiceProject {
  activityName: string;
  activityDate: Date;
  hourCount: number;
  isConservation: boolean;
}

export interface ServiceHoursStatus {
  serviceHours: number;
  conservationHours: number;
  serviceRequired: number;
  conservationRequired: number;
  projects: ServiceProject[]; // Service projects since current rank
}

export interface EagleBadgeStatus {
  completed: string[];
  needed: string[];
  inProgress: string[];
}

export interface MeritBadgeProgress {
  badgeName: string;
  requirementsCompleted: number;
  requirementsTotal: number;
  longestTimeRequirement: Requirement | null;
  status: 'completed' | 'in_progress' | 'needed';
}

export enum DetailLevel {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

// Rank progression order
const RANK_ORDER = ['Scout', 'Tenderfoot', 'Second Class', 'First Class', 'Star', 'Life', 'Eagle'];

// Eagle-required merit badges (14 required with choices)
const EAGLE_REQUIRED_BADGES = [
  'First Aid',
  'Citizenship in the Community',
  'Citizenship in the Nation',
  'Citizenship in Society',
  'Citizenship in the World',
  'Communication',
  'Cooking',
  'Personal Fitness',
  'Personal Management',
  'Camping',
  'Family Life',
];

// Eagle-required merit badge choices (scout must complete one from each group)
const EAGLE_BADGE_CHOICES = [
  ['Emergency Preparedness', 'Lifesaving'],
  ['Environmental Science', 'Sustainability'],
  ['Swimming', 'Hiking', 'Cycling'],
];

// Rank progression requirements
const RANK_REQUIREMENTS: Record<
  string,
  {
    activeMonths: number;
    leadershipMonths: number;
    totalMeritBadges: number;
    eagleRequiredBadges: number;
  }
> = {
  Star: {
    activeMonths: 4, // 4 months active from First Class
    leadershipMonths: 4, // 4 months of leadership
    totalMeritBadges: 6,
    eagleRequiredBadges: 4,
  },
  Life: {
    activeMonths: 6, // 6 months active from Star
    leadershipMonths: 6, // 6 months of leadership
    totalMeritBadges: 11,
    eagleRequiredBadges: 7,
  },
  Eagle: {
    activeMonths: 6, // 6 months active from Life
    leadershipMonths: 6, // 6 months of leadership
    totalMeritBadges: 21,
    eagleRequiredBadges: 14,
  },
};

/**
 * ScoutStatus encapsulates business logic for scout advancement status
 */
export class ScoutStatus {
  private scout: ScoutWithRelations;

  constructor(scout: ScoutWithRelations) {
    this.scout = scout;
  }

  /**
   * Calculate the scout's current age in years
   * Returns -1 if birthdate is not available or invalid
   */
  getAge(): number {
    if (!this.scout.birthDate) {
      return -1; // Indicates unknown age
    }

    const birthDate = new Date(this.scout.birthDate);

    // Validate the birthDate is a reasonable value (between 1900 and current year)
    const birthYear = birthDate.getFullYear();
    const currentYear = new Date().getFullYear();
    if (isNaN(birthDate.getTime()) || birthYear < 1900 || birthYear > currentYear) {
      return -1; // Invalid birthdate
    }

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Calculate days remaining until the scout turns 18
   * Returns -1 if birthdate is not available or invalid
   */
  getDaysTo18(): number {
    if (!this.scout.birthDate) {
      return -1; // Indicates unknown
    }

    const birthDate = new Date(this.scout.birthDate);

    // Validate the birthDate is a reasonable value (between 1900 and current year)
    const birthYear = birthDate.getFullYear();
    const currentYear = new Date().getFullYear();
    if (isNaN(birthDate.getTime()) || birthYear < 1900 || birthYear > currentYear) {
      return -1; // Invalid birthdate
    }

    const birthday18 = new Date(birthDate);
    birthday18.setFullYear(birthDate.getFullYear() + 18);

    const today = new Date();
    const diffTime = birthday18.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays; // Can be negative if scout is already over 18
  }

  /**
   * Determine the scout's current rank based on completed rank awards
   */
  getCurrentRank(): string {
    // First check if currentRank is set directly on the scout
    if (this.scout.currentRank) {
      return this.scout.currentRank;
    }

    // Fallback to determining from completed rank awards
    const completedRanks = this.scout.awards
      .filter((sa) => sa.award.type === 'RANK' && sa.earnedDate !== null)
      .map((sa) => sa.award.name);

    // Find the highest rank in the progression
    for (let i = RANK_ORDER.length - 1; i >= 0; i--) {
      if (completedRanks.includes(RANK_ORDER[i])) {
        return RANK_ORDER[i];
      }
    }

    // Default to Scout if no ranks completed
    return 'Scout';
  }

  /**
   * Get the next rank in progression
   */
  getNextRank(): string | null {
    const currentRank = this.getCurrentRank();
    const currentIndex = RANK_ORDER.indexOf(currentRank);

    if (currentIndex === -1 || currentIndex === RANK_ORDER.length - 1) {
      return null; // Already at Eagle or rank not found
    }

    return RANK_ORDER[currentIndex + 1];
  }

  /**
   * Calculate rank progress toward the next rank
   */
  getRankProgress(): RankProgress {
    const currentRank = this.getCurrentRank();
    const nextRank = this.getNextRank();

    if (!nextRank) {
      return {
        currentRank,
        nextRank: null,
        activityTimeCompleted: 0,
        activityTimeRequired: 0,
        requirementsCompleted: 0,
        requirementsTotal: 0,
        percentage: 100,
        daysSinceCurrentRank: this.getDaysSinceCurrentRank(),
        daysActiveRequired: 0,
        meritBadgesCompleted: this.getTotalMeritBadges(),
        meritBadgesRequired: 0,
        eagleBadgesCompleted: this.countEagleRequiredBadges(),
        eagleBadgesRequired: 0,
        leadershipDaysCompleted: this.getCurrentPor().daysCompleted,
        leadershipDaysRequired: 0,
      };
    }

    // Get all requirements for the next rank
    const nextRankRequirements = this.scout.requirements.filter(
      (sr) => sr.requirement.award.name === nextRank
    );

    const requirementsTotal = nextRankRequirements.length;
    const requirementsCompleted = nextRankRequirements.filter(
      (sr) => sr.completedDate !== null
    ).length;

    // Calculate activity time (time-based requirements)
    let activityTimeCompleted = 0;
    let activityTimeRequired = 0;

    for (const scoutReq of nextRankRequirements) {
      const minDays = scoutReq.requirement.minDays;
      activityTimeRequired += minDays;

      if (scoutReq.completedDate) {
        activityTimeCompleted += minDays;
      }
    }

    const percentage =
      requirementsTotal > 0 ? Math.round((requirementsCompleted / requirementsTotal) * 100) : 0;

    // Get rank-specific requirements
    const rankReqs = RANK_REQUIREMENTS[nextRank] || {
      activeMonths: 0,
      leadershipMonths: 0,
      totalMeritBadges: 0,
      eagleRequiredBadges: 0,
    };

    const daysSinceCurrentRank = this.getDaysSinceCurrentRank();
    const daysActiveRequired = rankReqs.activeMonths * 30;
    const meritBadgesCompleted = this.getTotalMeritBadges();
    const eagleBadgesCompleted = this.countEagleRequiredBadges();
    const porStatus = this.getCurrentPor();

    return {
      currentRank,
      nextRank,
      activityTimeCompleted,
      activityTimeRequired,
      requirementsCompleted,
      requirementsTotal,
      percentage,
      daysSinceCurrentRank,
      daysActiveRequired,
      meritBadgesCompleted,
      meritBadgesRequired: rankReqs.totalMeritBadges,
      eagleBadgesCompleted,
      eagleBadgesRequired: rankReqs.eagleRequiredBadges,
      leadershipDaysCompleted: porStatus.daysCompleted,
      leadershipDaysRequired: rankReqs.leadershipMonths * 30,
    };
  }

  /**
   * Get the requirement with the longest time demand for the next rank
   */
  getLongestTimeRequirement(): Requirement | null {
    const nextRank = this.getNextRank();
    if (!nextRank) {
      return null;
    }

    // Get incomplete requirements for the next rank
    const incompleteRequirements = this.scout.requirements
      .filter((sr) => sr.requirement.award.name === nextRank && sr.completedDate === null)
      .map((sr) => sr.requirement);

    if (incompleteRequirements.length === 0) {
      return null;
    }

    // Find the requirement with the highest minDays
    return incompleteRequirements.reduce((longest, current) =>
      current.minDays > longest.minDays ? current : longest
    );
  }

  /**
   * Calculate current Position of Responsibility (POR) status
   * Includes all leadership positions since earning current rank
   */
  getCurrentPor(): PorStatus {
    const today = new Date();
    const currentRankDate = this.getCurrentRankDate();

    // Determine days required based on next rank
    const nextRank = this.getNextRank();
    const daysRequired =
      nextRank && RANK_REQUIREMENTS[nextRank]
        ? RANK_REQUIREMENTS[nextRank].leadershipMonths * 30
        : 0;

    // Find the current active position (no end date or end date in future)
    const currentPosition = this.scout.leadershipPos.find(
      (pos) => !pos.endDate || new Date(pos.endDate) > today
    );

    // Get all leadership positions and calculate days that count toward current rank
    const positions: LeadershipPosition[] = this.scout.leadershipPos.map((pos) => {
      const startDate = new Date(pos.startDate);
      // For end date: use the earlier of the position end date or today
      // (can't count days that haven't happened yet)
      const posEndDate = pos.endDate ? new Date(pos.endDate) : null;
      const endDate = posEndDate && posEndDate < today ? posEndDate : today;
      
      // Calculate total days served in this position (up to today)
      const totalDaysServed = Math.max(0, Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
      
      // Calculate days that count toward current rank advancement
      // Only count days AFTER earning current rank
      let daysCountedForRank = 0;
      if (currentRankDate) {
        const effectiveStart = startDate > currentRankDate ? startDate : currentRankDate;
        if (endDate > effectiveStart) {
          daysCountedForRank = Math.floor((endDate.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24));
        }
      } else {
        // If no current rank date, count all days
        daysCountedForRank = totalDaysServed;
      }

      return {
        positionName: pos.positionName,
        startDate,
        endDate: pos.endDate ? new Date(pos.endDate) : null,
        daysServed: totalDaysServed,
        daysCountedForRank: Math.max(0, daysCountedForRank),
      };
    });

    // Filter to only positions that have days counting toward current rank
    const positionsSinceRank = positions.filter((pos) => pos.daysCountedForRank > 0);

    // Sum up all days that count toward current rank advancement
    const totalDaysCompleted = positionsSinceRank.reduce(
      (total, pos) => total + pos.daysCountedForRank,
      0
    );

    return {
      currentPosition: currentPosition?.positionName || null,
      daysCompleted: totalDaysCompleted,
      daysRequired,
      startDate: currentPosition ? new Date(currentPosition.startDate) : null,
      positions: positionsSinceRank,
    };
  }

  /**
   * Calculate total service hours (non-conservation)
   */
  getTotalServiceHours(): number {
    return this.scout.serviceHours
      .filter((sh) => !sh.isConservation)
      .reduce((total, sh) => total + sh.hourCount, 0);
  }

  /**
   * Calculate total conservation hours
   */
  getTotalConservationHours(): number {
    return this.scout.serviceHours
      .filter((sh) => sh.isConservation)
      .reduce((total, sh) => total + sh.hourCount, 0);
  }

  /**
   * Get service hours status for a target rank
   * Only includes service hours earned SINCE the current rank was achieved
   */
  getServiceHoursStatus(targetRank: string): ServiceHoursStatus {
    const currentRankDate = this.getCurrentRankDate();

    // Filter service hours to only those after current rank date
    const serviceHoursSinceRank = currentRankDate
      ? this.scout.serviceHours.filter(
          (sh) => new Date(sh.activityDate) >= currentRankDate
        )
      : this.scout.serviceHours;

    // Calculate hours since current rank
    const serviceHours = serviceHoursSinceRank
      .filter((sh) => !sh.isConservation)
      .reduce((total, sh) => total + sh.hourCount, 0);

    const conservationHours = serviceHoursSinceRank
      .filter((sh) => sh.isConservation)
      .reduce((total, sh) => total + sh.hourCount, 0);

    // Build projects list
    const projects: ServiceProject[] = serviceHoursSinceRank.map((sh) => ({
      activityName: sh.activityName,
      activityDate: new Date(sh.activityDate),
      hourCount: sh.hourCount,
      isConservation: sh.isConservation,
    }));

    // Sort projects by date (most recent first)
    projects.sort((a, b) => b.activityDate.getTime() - a.activityDate.getTime());

    // Service hour requirements by rank
    const serviceRequirements: Record<string, { service: number; conservation: number }> = {
      Tenderfoot: { service: 0, conservation: 0 },
      'Second Class': { service: 0, conservation: 0 },
      'First Class': { service: 0, conservation: 0 },
      Star: { service: 6, conservation: 0 },
      Life: { service: 6, conservation: 3 },
      Eagle: { service: 0, conservation: 0 }, // Eagle Service Project covers this
    };

    const requirements = serviceRequirements[targetRank] || { service: 0, conservation: 0 };

    return {
      serviceHours,
      conservationHours,
      serviceRequired: requirements.service,
      conservationRequired: requirements.conservation,
      projects,
    };
  }

  /**
   * Helper to check if a badge name matches an Eagle-required badge
   * Handles version suffixes like "(2016 rqmts)" or "(2019 requirements)"
   */
  private badgeNameMatches(actualName: string, requiredName: string): boolean {
    // Exact match
    if (actualName === requiredName) {
      return true;
    }
    // Check if actual name starts with required name followed by space and parenthesis
    // e.g., "Cooking (2016 rqmts)" matches "Cooking"
    if (actualName.startsWith(requiredName + ' (')) {
      return true;
    }
    return false;
  }

  /**
   * Get Eagle merit badge status (completed, needed, in progress)
   */
  getEagleMeritBadgeStatus(): EagleBadgeStatus {
    const completed: string[] = [];
    const inProgress: string[] = [];
    const needed: string[] = [];

    // Check required badges (no choices)
    for (const badgeName of EAGLE_REQUIRED_BADGES) {
      const scoutAward = this.scout.awards.find(
        (sa) => this.badgeNameMatches(sa.award.name, badgeName) && sa.award.type === 'BADGE'
      );

      if (scoutAward) {
        if (scoutAward.earnedDate) {
          completed.push(badgeName);
        } else {
          inProgress.push(badgeName);
        }
      } else {
        needed.push(badgeName);
      }
    }

    // Check choice groups
    for (const choiceGroup of EAGLE_BADGE_CHOICES) {
      let hasCompleted = false;
      let hasInProgress = false;
      const groupNeeded: string[] = [];

      for (const badgeName of choiceGroup) {
        const scoutAward = this.scout.awards.find(
          (sa) => this.badgeNameMatches(sa.award.name, badgeName) && sa.award.type === 'BADGE'
        );

        if (scoutAward) {
          if (scoutAward.earnedDate) {
            completed.push(badgeName);
            hasCompleted = true;
          } else {
            inProgress.push(badgeName);
            hasInProgress = true;
          }
        } else {
          groupNeeded.push(badgeName);
        }
      }

      // If none completed or in progress, add all as needed
      if (!hasCompleted && !hasInProgress) {
        needed.push(...groupNeeded);
      }
    }

    return {
      completed,
      needed,
      inProgress,
    };
  }

  /**
   * Count Eagle-required merit badges completed
   * Considers choice groups (only one from each group counts)
   */
  private countEagleRequiredBadges(): number {
    let count = 0;

    // Count required badges (no choices)
    for (const badgeName of EAGLE_REQUIRED_BADGES) {
      const scoutAward = this.scout.awards.find(
        (sa) => this.badgeNameMatches(sa.award.name, badgeName) && sa.award.type === 'BADGE' && sa.earnedDate !== null
      );
      if (scoutAward) {
        count++;
      }
    }

    // Count choice groups (only one per group)
    for (const choiceGroup of EAGLE_BADGE_CHOICES) {
      const hasCompleted = choiceGroup.some((badgeName) => {
        const scoutAward = this.scout.awards.find(
          (sa) => this.badgeNameMatches(sa.award.name, badgeName) && sa.award.type === 'BADGE' && sa.earnedDate !== null
        );
        return !!scoutAward;
      });
      if (hasCompleted) {
        count++;
      }
    }

    return count;
  }

  /**
   * Get total merit badges completed
   */
  private getTotalMeritBadges(): number {
    return this.scout.awards.filter((sa) => sa.award.type === 'BADGE' && sa.earnedDate !== null)
      .length;
  }

  /**
   * Get days since earning current rank
   */
  private getDaysSinceCurrentRank(): number {
    const currentRankDate = this.getCurrentRankDate();
    if (!currentRankDate) {
      return 0;
    }

    const today = new Date();
    const diffTime = today.getTime() - currentRankDate.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Get the date when the current rank was earned
   */
  getCurrentRankDate(): Date | null {
    // First check if currentRankDate is set directly on the scout
    if (this.scout.currentRankDate) {
      return new Date(this.scout.currentRankDate);
    }

    // Fallback to determining from completed rank awards
    const currentRank = this.getCurrentRank();
    const currentRankAward = this.scout.awards.find(
      (sa) => sa.award.name === currentRank && sa.award.type === 'RANK'
    );

    if (!currentRankAward || !currentRankAward.earnedDate) {
      return null;
    }

    return new Date(currentRankAward.earnedDate);
  }

  /**
   * Get merit badge progress for all badges
   */
  getMeritBadgeProgress(): MeritBadgeProgress[] {
    const progress: MeritBadgeProgress[] = [];
    const processedBadges = new Set<string>();

    // Process all scout awards (completed and in progress)
    for (const scoutAward of this.scout.awards) {
      if (scoutAward.award.type !== 'BADGE') {
        continue;
      }

      const badgeName = scoutAward.award.name;
      processedBadges.add(badgeName);

      // Get all requirements for this badge
      const badgeRequirements = this.scout.requirements.filter(
        (sr) => sr.requirement.award.name === badgeName
      );

      const requirementsTotal = badgeRequirements.length;
      const requirementsCompleted = badgeRequirements.filter(
        (sr) => sr.completedDate !== null
      ).length;

      // Find longest time requirement among incomplete requirements
      const incompleteReqs = badgeRequirements
        .filter((sr) => sr.completedDate === null)
        .map((sr) => sr.requirement);

      const longestTimeRequirement =
        incompleteReqs.length > 0
          ? incompleteReqs.reduce((longest, current) =>
              current.minDays > longest.minDays ? current : longest
            )
          : null;

      const status = scoutAward.earnedDate ? 'completed' : 'in_progress';

      progress.push({
        badgeName,
        requirementsCompleted,
        requirementsTotal,
        longestTimeRequirement,
        status,
      });
    }

    // Add needed Eagle badges that haven't been started
    const eagleStatus = this.getEagleMeritBadgeStatus();
    for (const badgeName of eagleStatus.needed) {
      if (!processedBadges.has(badgeName)) {
        // Try to find requirements for this badge
        const badgeRequirements = this.scout.requirements.filter(
          (sr) => sr.requirement.award.name === badgeName
        );

        const requirementsTotal = badgeRequirements.length;
        const longestTimeRequirement =
          badgeRequirements.length > 0
            ? badgeRequirements
                .map((sr) => sr.requirement)
                .reduce((longest, current) =>
                  current.minDays > longest.minDays ? current : longest
                )
            : null;

        progress.push({
          badgeName,
          requirementsCompleted: 0,
          requirementsTotal,
          longestTimeRequirement,
          status: 'needed',
        });
      }
    }

    return progress;
  }

  /**
   * Get consolidated merit badge list for display
   * Includes all badges the scout has worked on plus needed Eagle badges
   * Filters out redundant Eagle choice badges (e.g., if they have Lifesaving, don't show Emergency Preparedness as needed)
   */
  getConsolidatedMeritBadgeList(): {
    badges: Array<{
      name: string;
      status: 'completed' | 'in_progress' | 'not_started';
      requirementsCompleted: number;
      requirementsTotal: number;
      isEagleRequired: boolean;
      longestTimeRequirement: Requirement | null;
    }>;
    summary: {
      completed: number;
      inProgress: number;
      eagleCompleted: number;
      eagleRequired: number;
    };
  } {
    const badges: Array<{
      name: string;
      status: 'completed' | 'in_progress' | 'not_started';
      requirementsCompleted: number;
      requirementsTotal: number;
      isEagleRequired: boolean;
      longestTimeRequirement: Requirement | null;
    }> = [];
    const processedBadges = new Set<string>();

    // Helper to check if a badge is Eagle-required
    const isEagleRequired = (badgeName: string): boolean => {
      // Check main required badges
      for (const reqBadge of EAGLE_REQUIRED_BADGES) {
        if (this.badgeNameMatches(badgeName, reqBadge)) {
          return true;
        }
      }
      // Check choice groups
      for (const group of EAGLE_BADGE_CHOICES) {
        for (const reqBadge of group) {
          if (this.badgeNameMatches(badgeName, reqBadge)) {
            return true;
          }
        }
      }
      return false;
    };

    // Process all scout awards (completed and in progress)
    for (const scoutAward of this.scout.awards) {
      if (scoutAward.award.type !== 'BADGE') {
        continue;
      }

      const badgeName = scoutAward.award.name;
      processedBadges.add(badgeName);

      // Get all requirements for this badge
      const badgeRequirements = this.scout.requirements.filter(
        (sr) => sr.requirement.award.name === badgeName
      );

      const requirementsTotal = badgeRequirements.length;
      const requirementsCompleted = badgeRequirements.filter(
        (sr) => sr.completedDate !== null
      ).length;

      // Find longest time requirement among incomplete requirements
      const incompleteReqs = badgeRequirements
        .filter((sr) => sr.completedDate === null)
        .map((sr) => sr.requirement);

      const longestTimeRequirement =
        incompleteReqs.length > 0
          ? incompleteReqs.reduce((longest, current) =>
              current.minDays > longest.minDays ? current : longest
            )
          : null;

      const status = scoutAward.earnedDate ? 'completed' : 'in_progress';

      badges.push({
        name: badgeName,
        status: status as 'completed' | 'in_progress',
        requirementsCompleted,
        requirementsTotal,
        isEagleRequired: isEagleRequired(badgeName),
        longestTimeRequirement,
      });
    }

    // Determine which Eagle choice groups are satisfied
    const satisfiedChoiceGroups = new Set<number>();
    for (let i = 0; i < EAGLE_BADGE_CHOICES.length; i++) {
      const group = EAGLE_BADGE_CHOICES[i];
      const hasCompletedOrInProgress = group.some((reqBadge) =>
        [...processedBadges].some((actualBadge) => this.badgeNameMatches(actualBadge, reqBadge))
      );
      if (hasCompletedOrInProgress) {
        satisfiedChoiceGroups.add(i);
      }
    }

    // Add needed Eagle badges that haven't been started
    // For main required badges (no choices)
    for (const reqBadge of EAGLE_REQUIRED_BADGES) {
      const hasIt = [...processedBadges].some((actualBadge) =>
        this.badgeNameMatches(actualBadge, reqBadge)
      );
      if (!hasIt) {
        badges.push({
          name: reqBadge,
          status: 'not_started',
          requirementsCompleted: 0,
          requirementsTotal: 0,
          isEagleRequired: true,
          longestTimeRequirement: null,
        });
      }
    }

    // For choice groups - only add ONE option from each unsatisfied group
    for (let i = 0; i < EAGLE_BADGE_CHOICES.length; i++) {
      if (!satisfiedChoiceGroups.has(i)) {
        // Add just the first option from the group as "not started"
        const firstOption = EAGLE_BADGE_CHOICES[i][0];
        badges.push({
          name: firstOption,
          status: 'not_started',
          requirementsCompleted: 0,
          requirementsTotal: 0,
          isEagleRequired: true,
          longestTimeRequirement: null,
        });
      }
    }

    // Calculate summary
    const completed = badges.filter((b) => b.status === 'completed').length;
    const inProgress = badges.filter((b) => b.status === 'in_progress').length;
    const eagleCompleted = badges.filter((b) => b.isEagleRequired && b.status === 'completed').length;
    // Eagle required is 14 total (11 fixed + 3 choice groups)
    const eagleRequired = 14;

    // Sort: Eagle-required first, then by status (in_progress, not_started, completed), then alphabetically
    badges.sort((a, b) => {
      // Eagle-required first
      if (a.isEagleRequired && !b.isEagleRequired) return -1;
      if (!a.isEagleRequired && b.isEagleRequired) return 1;

      // Then by status: in_progress > not_started > completed
      const statusOrder = { in_progress: 0, not_started: 1, completed: 2 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }

      // Then alphabetically
      return a.name.localeCompare(b.name);
    });

    return {
      badges,
      summary: {
        completed,
        inProgress,
        eagleCompleted,
        eagleRequired,
      },
    };
  }

  /**
   * Determine if the scout needs attention
   * Returns true if:
   * - Scout has fewer than 52 weeks (364 days) until age 18
   * - Scout has no progress on requirements in 90+ days
   * - Scout has been at same rank for 12+ months
   */
  needsAttention(): boolean {
    const daysTo18 = this.getDaysTo18();

    // Check if approaching age 18 (less than 52 weeks)
    if (daysTo18 < 364) {
      return true;
    }

    // Check for no recent progress (90+ days since last requirement completion)
    const today = new Date();
    const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);

    const recentProgress = this.scout.requirements.some(
      (sr) => sr.completedDate && new Date(sr.completedDate) > ninetyDaysAgo
    );

    if (!recentProgress && this.scout.requirements.length > 0) {
      return true;
    }

    // Check if at same rank for 12+ months
    const currentRank = this.getCurrentRank();
    const currentRankAward = this.scout.awards.find(
      (sa) => sa.award.name === currentRank && sa.award.type === 'RANK'
    );

    if (currentRankAward && currentRankAward.earnedDate) {
      const rankEarnedDate = new Date(currentRankAward.earnedDate);
      const twelveMonthsAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

      if (rankEarnedDate < twelveMonthsAgo) {
        return true;
      }
    }

    return false;
  }

  /**
   * Generate a text summary of the scout's status
   * Suitable for copying into an email
   */
  generateSummary(detailLevel: DetailLevel): string {
    const lines: string[] = [];

    // Header
    lines.push(`Scout Status Summary: ${this.scout.name}`);
    lines.push('='.repeat(50));
    lines.push('');

    // Current Status
    const age = this.getAge();
    const daysTo18 = this.getDaysTo18();
    const currentRank = this.getCurrentRank();

    lines.push(`Current Rank: ${currentRank}`);
    lines.push(`Age: ${age} years (${daysTo18} days until 18)`);

    if (this.scout.patrol) {
      lines.push(`Patrol: ${this.scout.patrol}`);
    }

    lines.push('');

    // Rank Progress
    const rankProgress = this.getRankProgress();
    if (rankProgress.nextRank) {
      lines.push(`Progress to ${rankProgress.nextRank}:`);
      lines.push(
        `  Requirements: ${rankProgress.requirementsCompleted}/${rankProgress.requirementsTotal} (${rankProgress.percentage}%)`
      );

      if (detailLevel !== DetailLevel.Low) {
        lines.push(
          `  Activity Time: ${rankProgress.activityTimeCompleted}/${rankProgress.activityTimeRequired} days`
        );
        lines.push(
          `  Active Since Current Rank: ${rankProgress.daysSinceCurrentRank} days (${rankProgress.daysActiveRequired} required)`
        );
        lines.push(
          `  Merit Badges: ${rankProgress.meritBadgesCompleted}/${rankProgress.meritBadgesRequired} total, ${rankProgress.eagleBadgesCompleted}/${rankProgress.eagleBadgesRequired} Eagle-required`
        );
        lines.push(
          `  Leadership: ${rankProgress.leadershipDaysCompleted}/${rankProgress.leadershipDaysRequired} days`
        );

        const longestReq = this.getLongestTimeRequirement();
        if (longestReq) {
          lines.push(
            `  Longest Time Requirement: ${longestReq.description} (${longestReq.minDays} days)`
          );
        }
      }

      lines.push('');
    }

    // Requirements Needed
    if (detailLevel === DetailLevel.High && rankProgress.nextRank) {
      const incompleteReqs = this.scout.requirements.filter(
        (sr) => sr.requirement.award.name === rankProgress.nextRank && sr.completedDate === null
      );

      if (incompleteReqs.length > 0) {
        lines.push('Requirements Needed:');
        for (const sr of incompleteReqs) {
          lines.push(`  - ${sr.requirement.code}: ${sr.requirement.description}`);
        }
        lines.push('');
      }
    }

    // Merit Badge Status
    const eagleStatus = this.getEagleMeritBadgeStatus();
    lines.push('Eagle Merit Badges:');
    lines.push(`  Completed: ${eagleStatus.completed.length}`);
    lines.push(`  In Progress: ${eagleStatus.inProgress.length}`);
    lines.push(`  Needed: ${eagleStatus.needed.length}`);

    if (detailLevel !== DetailLevel.Low) {
      if (eagleStatus.inProgress.length > 0) {
        lines.push(`  In Progress: ${eagleStatus.inProgress.join(', ')}`);
      }
      if (eagleStatus.needed.length > 0 && detailLevel === DetailLevel.High) {
        lines.push(`  Needed: ${eagleStatus.needed.join(', ')}`);
      }
    }

    lines.push('');

    // Service Hours
    const nextRank = this.getNextRank();
    const serviceStatus = nextRank
      ? this.getServiceHoursStatus(nextRank)
      : this.getServiceHoursStatus(currentRank);

    lines.push('Service Hours:');
    lines.push(
      `  Community Service: ${serviceStatus.serviceHours} hours (${serviceStatus.serviceRequired} required)`
    );
    lines.push(
      `  Conservation: ${serviceStatus.conservationHours} hours (${serviceStatus.conservationRequired} required)`
    );
    lines.push('');

    // Position of Responsibility
    const porStatus = this.getCurrentPor();
    lines.push('Position of Responsibility:');
    if (porStatus.currentPosition) {
      lines.push(`  Current Position: ${porStatus.currentPosition}`);
      lines.push(`  Days Served: ${porStatus.daysCompleted}/${porStatus.daysRequired}`);
      if (detailLevel === DetailLevel.High && porStatus.startDate) {
        lines.push(`  Start Date: ${porStatus.startDate.toLocaleDateString()}`);
      }
    } else {
      lines.push(`  No active position`);
    }
    lines.push('');

    // Footer
    lines.push('='.repeat(50));
    lines.push(`Generated: ${new Date().toLocaleDateString()}`);

    return lines.join('\n');
  }
}
