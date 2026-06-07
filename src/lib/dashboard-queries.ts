import { prisma } from "@/lib/prisma";
import { ReviewResult } from "@prisma/client";

export interface CommandCenterMetrics {
  totalProblems: number;
  totalReviews: number;
  dueToday: number;
  dueTomorrow: number;
}

export async function getCommandCenterMetrics(): Promise<CommandCenterMetrics> {
  const now = new Date();

  // Due Tomorrow: Calendar day boundaries
  const tomorrowStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0, 0, 0, 0
  );
  
  const tomorrowEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    23, 59, 59, 999
  );

  const [totalProblems, totalReviews, dueToday, dueTomorrow] = await Promise.all([
    // Total Problems
    prisma.problem.count(),

    // Total Reviews
    prisma.reviewHistory.count(),

    // Due Today (Matching review engine EXACTLY)
    prisma.problem.count({
      where: {
        status: "ACTIVE",
        nextReviewDate: {
          lte: now,
        },
      },
    }),

    // Due Tomorrow (Calendar Day)
    prisma.problem.count({
      where: {
        status: "ACTIVE",
        nextReviewDate: {
          gte: tomorrowStart,
          lte: tomorrowEnd,
        },
      },
    }),
  ]);

  return {
    totalProblems,
    totalReviews,
    dueToday,
    dueTomorrow,
  };
}

export interface ReviewAccuracyMetrics {
  total: number;
  distribution: Record<ReviewResult, { count: number; percentage: number }>;
}

export async function getReviewAccuracyMetrics(): Promise<ReviewAccuracyMetrics> {
  const group = await prisma.reviewHistory.groupBy({
    by: ["result"],
    _count: { _all: true },
  });

  let total = 0;
  const rawCounts: Record<ReviewResult, number> = {
    FORGOT: 0,
    HARD: 0,
    EASY: 0,
    MASTERED: 0,
  };

  for (const item of group) {
    rawCounts[item.result] = item._count._all;
    total += item._count._all;
  }

  const distribution: Record<ReviewResult, { count: number; percentage: number }> = {
    FORGOT: { count: 0, percentage: 0 },
    HARD: { count: 0, percentage: 0 },
    EASY: { count: 0, percentage: 0 },
    MASTERED: { count: 0, percentage: 0 },
  };

  if (total > 0) {
    let currentPercentageSum = 0;
    const results = Object.keys(rawCounts) as ReviewResult[];
    
    // Use Math.round for all but the last non-zero category to ensure 100% sum
    let lastNonZero: ReviewResult | null = null;
    for (const res of results) {
      if (rawCounts[res] > 0) {
        lastNonZero = res;
      }
    }

    for (const res of results) {
      const count = rawCounts[res];
      if (count === 0) continue;

      if (res === lastNonZero && total > 0) {
        distribution[res] = { count, percentage: 100 - currentPercentageSum };
      } else {
        const percentage = Math.round((count / total) * 100);
        currentPercentageSum += percentage;
        distribution[res] = { count, percentage };
      }
    }
  }

  return { total, distribution };
}

export interface StageBreakdownMetrics {
  stage: number;
  count: number;
}

export async function getStageBreakdownMetrics(): Promise<StageBreakdownMetrics[]> {
  const group = await prisma.problem.groupBy({
    by: ["currentStage"],
    _count: { _all: true },
    orderBy: { currentStage: "asc" },
  });

  if (group.length === 0) {
    return [];
  }

  // Find max stage from the results to zero-fill up to that stage
  const maxStage = group[group.length - 1].currentStage;
  
  // Create a map for quick lookup
  const countMap = new Map<number, number>();
  for (const item of group) {
    countMap.set(item.currentStage, item._count._all);
  }

  const result: StageBreakdownMetrics[] = [];
  // Build continuous array from 0 to maxStage
  for (let i = 0; i <= maxStage; i++) {
    result.push({
      stage: i,
      count: countMap.get(i) || 0,
    });
  }

  return result;
}
