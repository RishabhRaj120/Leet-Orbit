import { prisma } from "@/lib/prisma";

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
