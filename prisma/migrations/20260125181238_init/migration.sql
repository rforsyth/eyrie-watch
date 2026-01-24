-- CreateTable
CREATE TABLE "Import" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "columns" TEXT,
    "successfulRows" INTEGER NOT NULL DEFAULT 0,
    "failedRows" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Scout" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "patrol" TEXT,
    "birthDate" DATETIME,
    "currentRank" TEXT,
    "currentRankDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Award" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Requirement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "awardId" TEXT NOT NULL,
    "awardType" TEXT NOT NULL,
    "awardName" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "minDays" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Requirement_awardId_fkey" FOREIGN KEY ("awardId") REFERENCES "Award" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScoutAward" (
    "scoutId" TEXT NOT NULL,
    "scoutName" TEXT NOT NULL,
    "awardId" TEXT NOT NULL,
    "awardType" TEXT NOT NULL,
    "awardName" TEXT NOT NULL,
    "earnedDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("scoutId", "awardId"),
    CONSTRAINT "ScoutAward_scoutId_fkey" FOREIGN KEY ("scoutId") REFERENCES "Scout" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ScoutAward_awardId_fkey" FOREIGN KEY ("awardId") REFERENCES "Award" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScoutRequirement" (
    "scoutId" TEXT NOT NULL,
    "scoutName" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "awardType" TEXT NOT NULL,
    "awardName" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "completedDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,

    PRIMARY KEY ("scoutId", "requirementId"),
    CONSTRAINT "ScoutRequirement_scoutId_fkey" FOREIGN KEY ("scoutId") REFERENCES "Scout" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ScoutRequirement_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "Requirement" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScoutServiceHour" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "scoutId" TEXT NOT NULL,
    "scoutName" TEXT NOT NULL,
    "activityName" TEXT NOT NULL,
    "activityDate" DATETIME NOT NULL,
    "hourCount" REAL NOT NULL,
    "isConservation" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ScoutServiceHour_scoutId_fkey" FOREIGN KEY ("scoutId") REFERENCES "Scout" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScoutLeadershipPosition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "scoutId" TEXT NOT NULL,
    "scoutName" TEXT NOT NULL,
    "positionName" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "comment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ScoutLeadershipPosition_scoutId_fkey" FOREIGN KEY ("scoutId") REFERENCES "Scout" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Award_name_key" ON "Award"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Requirement_awardId_code_key" ON "Requirement"("awardId", "code");
