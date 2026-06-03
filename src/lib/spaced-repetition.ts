import { ProblemStatus, ReviewResult } from "@prisma/client";

export const STAGE_INTERVALS_DAYS: Record<number, number> = {
  0: 1,
  1: 3,
  2: 7,
  3: 14,
  4: 30,
  5: 90,
};

export function calculateNextReview(currentStage: number, result: ReviewResult): {
  newStage: number;
  nextReviewDate: Date;
  statusUpdate?: ProblemStatus;
} {
  let newStage = currentStage;
  let statusUpdate: ProblemStatus | undefined = undefined;

  switch (result) {
    case "FORGOT":
      newStage = 0;
      break;
    case "HARD":
      // stage unchanged
      break;
    case "EASY":
      newStage = Math.min(currentStage + 1, 5);
      break;
    case "MASTERED":
      newStage = 5;
      statusUpdate = "MASTERED";
      break;
  }

  const daysToAdd = STAGE_INTERVALS_DAYS[newStage] ?? 1;
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + daysToAdd);

  return {
    newStage,
    nextReviewDate,
    statusUpdate,
  };
}
