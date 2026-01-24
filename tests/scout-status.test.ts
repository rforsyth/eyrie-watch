import { describe, it, expect, beforeEach } from 'vitest';
import { ScoutStatus, DetailLevel, ScoutWithRelations } from '../electron/services/scout-status';
import { prisma } from './setup';

describe('ScoutStatus', () => {
  let testScout: ScoutWithRelations;

  beforeEach(async () => {
    // Create a test scout with basic data
    const scout = await prisma.scout.create({
      data: {
        name: 'Test Scout',
        patrol: 'Eagle Patrol',
        birthDate: new Date('2010-01-15')
      }
    });

    // Create rank awards
    const scoutRank = await prisma.award.create({
      data: {
        name: 'Scout',
        type: 'RANK'
      }
    });

    const tenderfootRank = await prisma.award.create({
      data: {
        name: 'Tenderfoot',
        type: 'RANK'
      }
    });

    // Create requirements for Tenderfoot
    const req1 = await prisma.requirement.create({
      data: {
        awardId: tenderfootRank.id,
        code: '1a',
        description: 'Repeat from memory the Scout Oath',
        minDays: 0,
        awardType: 'RANK',
        awardName: 'Tenderfoot'
      }
    });

    const req2 = await prisma.requirement.create({
      data: {
        awardId: tenderfootRank.id,
        code: '2a',
        description: 'Demonstrate how to display, raise, lower, and fold the American flag',
        minDays: 30,
        awardType: 'RANK',
        awardName: 'Tenderfoot'
      }
    });

    // Scout has completed Scout rank (recently)
    await prisma.scoutAward.create({
      data: {
        scoutId: scout.id,
        awardId: scoutRank.id,
        scoutName: scout.name,
        awardType: 'RANK',
        awardName: 'Scout',
        earnedDate: new Date('2025-06-01') // Less than 12 months ago
      }
    });

    // Scout has completed one Tenderfoot requirement (recently)
    await prisma.scoutRequirement.create({
      data: {
        scoutId: scout.id,
        requirementId: req1.id,
        scoutName: scout.name,
        awardType: 'RANK',
        awardName: 'Tenderfoot',
        code: '1a',
        completedDate: new Date('2025-12-01') // Recent progress
      }
    });

    // Scout has incomplete requirement
    await prisma.scoutRequirement.create({
      data: {
        scoutId: scout.id,
        requirementId: req2.id,
        scoutName: scout.name,
        awardType: 'RANK',
        awardName: 'Tenderfoot',
        code: '2a',
        completedDate: null
      }
    });

    // Add service hours
    await prisma.scoutServiceHour.create({
      data: {
        scoutId: scout.id,
        scoutName: scout.name,
        activityName: 'Park Cleanup',
        activityDate: new Date('2024-03-01'),
        hourCount: 3,
        isConservation: false
      }
    });

    await prisma.scoutServiceHour.create({
      data: {
        scoutId: scout.id,
        scoutName: scout.name,
        activityName: 'Tree Planting',
        activityDate: new Date('2024-03-15'),
        hourCount: 2,
        isConservation: true
      }
    });

    // Add leadership position
    await prisma.scoutLeadershipPosition.create({
      data: {
        scoutId: scout.id,
        scoutName: scout.name,
        positionName: 'Patrol Leader',
        startDate: new Date('2024-01-01'),
        endDate: null
      }
    });

    // Fetch the complete scout with relations
    testScout = await prisma.scout.findUnique({
      where: { id: scout.id },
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
    }) as ScoutWithRelations;
  });

  describe('getAge', () => {
    it('should calculate age correctly', () => {
      const status = new ScoutStatus(testScout);
      const age = status.getAge();
      
      // Scout born in 2010, should be around 15-16 years old in 2026
      expect(age).toBeGreaterThanOrEqual(15);
      expect(age).toBeLessThanOrEqual(16);
    });
  });

  describe('getDaysTo18', () => {
    it('should calculate days to 18 correctly', () => {
      const status = new ScoutStatus(testScout);
      const daysTo18 = status.getDaysTo18();
      
      // Should be positive and reasonable
      expect(daysTo18).toBeGreaterThan(0);
      expect(daysTo18).toBeLessThan(1000); // Less than ~3 years
    });
  });

  describe('getCurrentRank', () => {
    it('should return the highest completed rank', () => {
      const status = new ScoutStatus(testScout);
      const currentRank = status.getCurrentRank();
      
      expect(currentRank).toBe('Scout');
    });
  });

  describe('getNextRank', () => {
    it('should return the next rank in progression', () => {
      const status = new ScoutStatus(testScout);
      const nextRank = status.getNextRank();
      
      expect(nextRank).toBe('Tenderfoot');
    });
  });

  describe('getRankProgress', () => {
    it('should calculate rank progress correctly', () => {
      const status = new ScoutStatus(testScout);
      const progress = status.getRankProgress();
      
      expect(progress.currentRank).toBe('Scout');
      expect(progress.nextRank).toBe('Tenderfoot');
      expect(progress.requirementsCompleted).toBe(1);
      expect(progress.requirementsTotal).toBe(2);
      expect(progress.percentage).toBe(50);
    });
  });

  describe('getLongestTimeRequirement', () => {
    it('should find the requirement with longest time demand', () => {
      const status = new ScoutStatus(testScout);
      const longest = status.getLongestTimeRequirement();
      
      expect(longest).not.toBeNull();
      expect(longest?.minDays).toBe(30);
      expect(longest?.code).toBe('2a');
    });
  });

  describe('getTotalServiceHours', () => {
    it('should calculate total service hours correctly', () => {
      const status = new ScoutStatus(testScout);
      const serviceHours = status.getTotalServiceHours();
      
      expect(serviceHours).toBe(3);
    });
  });

  describe('getTotalConservationHours', () => {
    it('should calculate total conservation hours correctly', () => {
      const status = new ScoutStatus(testScout);
      const conservationHours = status.getTotalConservationHours();
      
      expect(conservationHours).toBe(2);
    });
  });

  describe('getServiceHoursStatus', () => {
    it('should return service hours status for target rank', () => {
      const status = new ScoutStatus(testScout);
      const serviceStatus = status.getServiceHoursStatus('Star');
      
      expect(serviceStatus.serviceHours).toBe(3);
      expect(serviceStatus.conservationHours).toBe(2);
      expect(serviceStatus.serviceRequired).toBe(6);
      expect(serviceStatus.conservationRequired).toBe(0);
    });
  });

  describe('getCurrentPor', () => {
    it('should return current POR status', () => {
      const status = new ScoutStatus(testScout);
      const porStatus = status.getCurrentPor();
      
      expect(porStatus.currentPosition).toBe('Patrol Leader');
      expect(porStatus.daysCompleted).toBeGreaterThan(0);
      expect(porStatus.startDate).not.toBeNull();
    });
  });

  describe('getEagleMeritBadgeStatus', () => {
    it('should categorize Eagle merit badges', () => {
      const status = new ScoutStatus(testScout);
      const eagleStatus = status.getEagleMeritBadgeStatus();
      
      expect(eagleStatus.completed).toBeInstanceOf(Array);
      expect(eagleStatus.inProgress).toBeInstanceOf(Array);
      expect(eagleStatus.needed).toBeInstanceOf(Array);
      expect(eagleStatus.needed.length).toBeGreaterThan(0);
    });
  });

  describe('getMeritBadgeProgress', () => {
    it('should return merit badge progress', () => {
      const status = new ScoutStatus(testScout);
      const progress = status.getMeritBadgeProgress();
      
      expect(progress).toBeInstanceOf(Array);
    });
  });

  describe('needsAttention', () => {
    it('should return false for scout not needing attention', () => {
      const status = new ScoutStatus(testScout);
      const needsAttention = status.needsAttention();
      
      // Scout is young and has recent progress
      expect(needsAttention).toBe(false);
    });
  });

  describe('generateSummary', () => {
    it('should generate summary with high detail', () => {
      const status = new ScoutStatus(testScout);
      const summary = status.generateSummary(DetailLevel.High);
      
      expect(summary).toContain('Test Scout');
      expect(summary).toContain('Current Rank: Scout');
      expect(summary).toContain('Progress to Tenderfoot');
      expect(summary).toContain('Eagle Merit Badges');
      expect(summary).toContain('Service Hours');
      expect(summary).toContain('Position of Responsibility');
    });

    it('should generate summary with medium detail', () => {
      const status = new ScoutStatus(testScout);
      const summary = status.generateSummary(DetailLevel.Medium);
      
      expect(summary).toContain('Test Scout');
      expect(summary.length).toBeLessThan(status.generateSummary(DetailLevel.High).length);
    });

    it('should generate summary with low detail', () => {
      const status = new ScoutStatus(testScout);
      const summary = status.generateSummary(DetailLevel.Low);
      
      expect(summary).toContain('Test Scout');
      expect(summary.length).toBeLessThan(status.generateSummary(DetailLevel.Medium).length);
    });
  });
});
