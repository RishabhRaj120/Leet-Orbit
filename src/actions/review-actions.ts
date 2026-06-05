"use server";

import { prisma } from "@/lib/prisma";
import { calculateNextReview } from "@/lib/spaced-repetition";
import { ReviewResult } from "@prisma/client";
import { revalidatePath } from "next/cache";

export async function reviewProblem(problemId: string, result: ReviewResult) {
  try {
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
    });

    if (!problem) {
      return { success: false, message: "Problem not found." };
    }

    const { newStage, nextReviewDate, statusUpdate } = calculateNextReview(
      problem.currentStage,
      result
    );

    await prisma.$transaction([
      prisma.problem.update({
        where: { id: problemId },
        data: {
          currentStage: newStage,
          nextReviewDate,
          reviewCount: { increment: 1 },
          lastReviewedAt: new Date(),
          ...(statusUpdate && { status: statusUpdate }),
        },
      }),
      prisma.reviewHistory.create({
        data: {
          problemId,
          result,
          oldStage: problem.currentStage,
          newStage,
          reviewDate: new Date(),
        },
      }),
    ]);

    revalidatePath("/reviews");
    revalidatePath("/dashboard");
    revalidatePath("/problems");
    revalidatePath(`/problems/${problemId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to review problem:", error);
    return { success: false, message: "An error occurred while saving the review." };
  }
}
