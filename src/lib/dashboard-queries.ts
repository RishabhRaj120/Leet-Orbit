import { prisma } from "@/lib/prisma";
import { ReviewResult } from "@prisma/client";

export interface CommandCenterMetrics {
  totalReviews: number;
  dueTomorrow: number;
  recallAccuracy: string;
  reviewsPerProblem: string;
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

  const [totalProblems, totalReviews, successfulReviews, dueTomorrow] = await Promise.all([
    // Total Problems
    prisma.problem.count(),

    // Total Reviews
    prisma.reviewHistory.count(),

    // Successful Reviews (EASY + MASTERED)
    prisma.reviewHistory.count({
      where: {
        result: {
          in: ["EASY", "MASTERED"],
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

  const recallAccuracy = totalReviews > 0 
    ? Math.round((successfulReviews / totalReviews) * 100) + "%" 
    : "N/A";

  const reviewsPerProblem = totalProblems > 0 
    ? (totalReviews / totalProblems).toFixed(1) 
    : "0.0";

  return {
    totalReviews,
    dueTomorrow,
    recallAccuracy,
    reviewsPerProblem,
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

export interface LearningIntelligenceMetrics {
  totalProblems: number;
  masteryCount: number;
  stagnantCount: number;
  weakestTopics: string[];
}

export async function getLearningIntelligenceMetrics(): Promise<LearningIntelligenceMetrics> {
  const [totalProblems, masteryCount, stagnantCount, activeProblems] = await Promise.all([
    // Total Problems
    prisma.problem.count(),

    // Mastery Progress
    prisma.problem.count({
      where: {
        status: "MASTERED",
      },
    }),

    // Attention Required (Stagnant: stage <= 1 AND reviewCount >= 4)
    prisma.problem.count({
      where: {
        status: "ACTIVE",
        currentStage: { lte: 1 },
        reviewCount: { gte: 4 },
      },
    }),

    // Active problems for topic weakness calculation
    prisma.problem.findMany({
      where: { status: "ACTIVE" },
      select: { topics: true, currentStage: true },
    }),
  ]);

  // Weakest Topics logic
  // Weight topics by inverse stage: Stage 0 gets 2 points, Stage 1 gets 1 point
  const topicScores = new Map<string, number>();
  
  for (const p of activeProblems) {
    const weight = p.currentStage === 0 ? 2 : p.currentStage === 1 ? 1 : 0;
    if (weight > 0 && p.topics) {
      for (const t of p.topics) {
        topicScores.set(t, (topicScores.get(t) || 0) + weight);
      }
    }
  }

  const weakestTopics = Array.from(topicScores.entries())
    .sort((a, b) => b[1] - a[1]) // Sort descending by score
    .map(entry => entry[0])
    .slice(0, 3); // Top 3

  return {
    totalProblems,
    masteryCount,
    stagnantCount,
    weakestTopics,
  };
}
