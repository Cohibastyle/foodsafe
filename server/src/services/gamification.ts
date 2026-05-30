import type { PrismaClient, User } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export const MAX_HEARTS = 5;
export const HEART_REGEN_MINUTES = 30; // one heart regenerates every 30 minutes

// XP required to reach the *start* of each level. Index 0 => level 1.
// Level n requires LEVEL_THRESHOLDS[n-1] total XP.
const LEVEL_THRESHOLDS = [
  0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200,
  4000, 5000, 6200, 7600, 9200, 11000, 13000, 15500, 18500, 22000,
];

export function levelForXp(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return level;
}

export function levelProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpForLevel: number;
} {
  const level = levelForXp(xp);
  const currentLevelXp = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXp = LEVEL_THRESHOLDS[level] ?? null;
  const xpIntoLevel = xp - currentLevelXp;
  const xpForLevel = nextLevelXp === null ? 0 : nextLevelXp - currentLevelXp;
  return { level, currentLevelXp, nextLevelXp, xpIntoLevel, xpForLevel };
}

/** Compute regenerated hearts based on elapsed time, without persisting. */
export function computeHearts(hearts: number, heartsUpdatedAt: Date, now = new Date()): {
  hearts: number;
  heartsUpdatedAt: Date;
} {
  if (hearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, heartsUpdatedAt: now };
  }
  const elapsedMin = (now.getTime() - heartsUpdatedAt.getTime()) / 60000;
  const regenerated = Math.floor(elapsedMin / HEART_REGEN_MINUTES);
  if (regenerated <= 0) {
    return { hearts, heartsUpdatedAt };
  }
  const newHearts = Math.min(MAX_HEARTS, hearts + regenerated);
  // Advance the timestamp by the consumed regen windows (or reset to now if full).
  const newUpdatedAt =
    newHearts >= MAX_HEARTS
      ? now
      : new Date(heartsUpdatedAt.getTime() + regenerated * HEART_REGEN_MINUTES * 60000);
  return { hearts: newHearts, heartsUpdatedAt: newUpdatedAt };
}

/** Persist regenerated hearts for a user and return the fresh values. */
export async function refreshHearts(user: User, db: PrismaClient = prisma): Promise<User> {
  const { hearts, heartsUpdatedAt } = computeHearts(user.hearts, user.heartsUpdatedAt);
  if (hearts === user.hearts && heartsUpdatedAt.getTime() === user.heartsUpdatedAt.getTime()) {
    return user;
  }
  return db.user.update({
    where: { id: user.id },
    data: { hearts, heartsUpdatedAt },
  });
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayDiff(a: Date, b: Date): number {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000);
}

/** Update a user's streak given today's activity. Returns streak fields to persist. */
export function computeStreak(
  lastActiveDate: Date | null,
  currentStreak: number,
  longestStreak: number,
  now = new Date(),
): { currentStreak: number; longestStreak: number; lastActiveDate: Date } {
  if (!lastActiveDate) {
    return { currentStreak: 1, longestStreak: Math.max(1, longestStreak), lastActiveDate: now };
  }
  const diff = dayDiff(now, lastActiveDate);
  let streak: number;
  if (diff === 0) {
    streak = currentStreak; // already counted today
  } else if (diff === 1) {
    streak = currentStreak + 1;
  } else {
    streak = 1; // missed a day, reset
  }
  return {
    currentStreak: streak,
    longestStreak: Math.max(longestStreak, streak),
    lastActiveDate: now,
  };
}

interface ApplyActivityOptions {
  xpGained?: number;
  heartsLost?: number;
  touchStreak?: boolean;
}

/**
 * Apply XP, hearts changes and streak update atomically. Returns updated user.
 */
export async function applyActivity(
  userId: string,
  { xpGained = 0, heartsLost = 0, touchStreak = true }: ApplyActivityOptions,
  db: PrismaClient = prisma,
): Promise<User> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const regen = computeHearts(user.hearts, user.heartsUpdatedAt);

  const newXp = user.xp + xpGained;
  const newLevel = levelForXp(newXp);
  const newHearts = Math.max(0, Math.min(MAX_HEARTS, regen.hearts - heartsLost));
  // If we just spent a heart from a full bar, start the regen clock now.
  const heartsUpdatedAt =
    heartsLost > 0 && regen.hearts >= MAX_HEARTS ? new Date() : regen.heartsUpdatedAt;

  const streak = touchStreak
    ? computeStreak(user.lastActiveDate, user.currentStreak, user.longestStreak)
    : null;

  return db.user.update({
    where: { id: userId },
    data: {
      xp: newXp,
      level: newLevel,
      hearts: newHearts,
      heartsUpdatedAt,
      ...(streak
        ? {
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastActiveDate: streak.lastActiveDate,
          }
        : {}),
    },
  });
}
